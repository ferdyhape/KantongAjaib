<?php

namespace App\Http\Controllers;

use App\Models\AllotmentItem;
use App\Models\Need;
use App\Models\Pocket;
use App\Models\Transaction;
use App\Services\Accounts\AccountDefaults;
use App\Services\Ledger\PocketBalance;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class NeedController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        AccountDefaults::ensure($request->user());

        $needs = $request->user()->needs()->orderBy('sort_order')->orderBy('id')->get();

        return response()->json($needs->map(fn (Need $n) => $this->withUsage($request, $n)));
    }

    public function store(Request $request): JsonResponse
    {
        $user = $request->user();
        $data = $this->validated($request);
        $shortfall = (bool) ($data['is_shortfall'] ?? false);
        unset($data['is_shortfall']);

        $need = DB::transaction(function () use ($user, $data, $shortfall) {
            $need = new Need($data);
            $need->is_shortfall = $shortfall;
            $user->needs()->save($need);
            $user->pockets()->save(new Pocket([
                'kind' => $shortfall ? 'shortfall' : 'token',
                'name' => $need->name,
                'need_id' => $need->id,
            ]));

            return $need;
        });

        return response()->json($need->refresh(), 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $need = $request->user()->needs()->findOrFail($id);
        $data = $this->validated($request, $need);

        DB::transaction(function () use ($need, $data) {
            $need->update($data);
            $need->pocket()->update(['name' => $need->name]);
        });

        return response()->json($need->refresh());
    }

    /** Allowed even if it still has an allotment in the current period; takes effect from the next allotment (#98). */
    public function archive(Request $request, int $id): JsonResponse
    {
        $need = $request->user()->needs()->findOrFail($id);
        $need->update(['archived_at' => now()]);

        return response()->json($need->refresh());
    }

    public function restore(Request $request, int $id): JsonResponse
    {
        $need = $request->user()->needs()->findOrFail($id);
        $need->update(['archived_at' => null]);

        return response()->json($need->refresh());
    }

    /**
     * The frequency reminder comes from the current period's allotment items (can differ each month, #128).
     * A rolling window of freq_every units up to today; informational only.
     */
    private function withUsage(Request $request, Need $need): array
    {
        $out = $need->toArray();
        $out += ['freq_times' => null, 'freq_every' => null, 'freq_unit' => null, 'freq_used' => null];

        $today = Carbon::parse($request->query('today', now()->toDateString()))->startOfDay();

        // Bahan pintasan: urutan pemakaian (60 hari), pemakaian terakhir, dan sisa token (#161).
        $recent = Transaction::where('user_id', $need->user_id)
            ->where('type', 'token')
            ->where('need_id', $need->id)
            ->whereNull('reversed_at');
        $out['uses_60d'] = (int) (clone $recent)
            ->whereBetween('occurred_on', [$today->copy()->subDays(59)->toDateString(), $today->toDateString()])
            ->count();
        $out['last_used_on'] = (clone $recent)->max('occurred_on');
        $pocket = $need->pocket;
        $value = (float) $need->token_value;
        $out['tokens_left'] = $pocket && ! $need->is_shortfall && $value > 0
            ? max(0, (int) floor(PocketBalance::of($need->user_id, $pocket->id) / $value))
            : null;
        $item = AllotmentItem::where('need_id', $need->id)
            ->whereNotNull('freq_times')
            ->whereHas('allotment', fn ($q) => $q->where('user_id', $need->user_id)->where('period', $today->format('Y-m')))
            ->first();
        if (! $item) {
            return $out;
        }

        $span = ($item->freq_every ?: 1) * ['day' => 1, 'week' => 7, 'month' => 30][$item->freq_unit];
        $out['freq_times'] = $item->freq_times;
        $out['freq_every'] = $item->freq_every ?: 1;
        $out['freq_unit'] = $item->freq_unit;
        $out['freq_used'] = (int) Transaction::where('user_id', $need->user_id)
            ->where('type', 'token')
            ->where('need_id', $need->id)
            ->whereNull('reversed_at')
            ->whereBetween('occurred_on', [$today->copy()->subDays($span - 1)->toDateString(), $today->toDateString()])
            ->sum('tokens');

        return $out;
    }

    private function validated(Request $request, ?Need $current = null): array
    {
        $user = $request->user();
        $fixed = $request->input('type') === 'fixed';
        $direct = $fixed && $request->input('pay_method') === 'direct';
        $money = ['numeric', 'gt:0', 'max:9999999999999.99'];

        return $request->validate([
            'name' => [
                'required', 'string', 'max:120',
                Rule::unique('needs', 'name')->where('user_id', $user->id)->ignore($current?->id),
            ],
            'category_id' => [
                'required',
                Rule::exists('categories', 'id')->where('user_id', $user->id)
                    ->when($current === null, fn ($rule) => $rule->whereNull('archived_at')),
            ],
            'token_value' => ['required', ...$money],
            'type' => ['required', Rule::in(['fixed', 'flexible'])],
            'pay_method' => [$fixed ? 'required' : 'prohibited', Rule::in(['direct', 'token'])],
            'due_day' => [$fixed ? 'required' : 'prohibited', 'integer', 'between:1,31'],
            'estimate' => [$direct ? 'nullable' : 'prohibited', ...$money],
            'threshold_unit' => ['nullable', 'required_with:threshold_value', Rule::in(['token', 'amount'])],
            'threshold_value' => ['nullable', 'required_with:threshold_unit', ...$money],
            'note' => ['nullable', 'string', 'max:255'],
            'color' => ['nullable', 'string', 'max:20'],
            'sort_order' => ['sometimes', 'integer', 'min:0'],
            // The Shortfall Pocket marker is set on creation and never changes.
            'is_shortfall' => $current === null ? ['sometimes', 'boolean'] : ['prohibited'],
        ]);
    }
}
