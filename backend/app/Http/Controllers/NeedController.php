<?php

namespace App\Http\Controllers;

use App\Models\Need;
use App\Models\AllotmentItem;
use App\Models\Pocket;
use App\Models\Transaction;
use App\Services\AkunDefaults;
use Illuminate\Http\JsonResponse;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class NeedController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        AkunDefaults::ensure($request->user());

        $needs = $request->user()->needs()->orderBy('sort_order')->orderBy('id')->get();

        return response()->json($needs->map(fn (Need $n) => $this->withUsage($request, $n)));
    }

    public function store(Request $request): JsonResponse
    {
        $user = $request->user();
        $data = $this->validated($request);
        $tekor = (bool) ($data['is_tekor'] ?? false);
        unset($data['is_tekor']);

        $need = DB::transaction(function () use ($user, $data, $tekor) {
            $need = new Need($data);
            $need->is_tekor = $tekor;
            $user->needs()->save($need);
            $user->pockets()->save(new Pocket([
                'kind' => $tekor ? 'tekor' : 'token',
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

    /** Boleh walau masih punya jatah di periode berjalan; berlaku mulai jatah berikutnya (#98). */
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
     * Pengingat frekuensi diambil dari butir jatah periode berjalan (bisa beda tiap bulan, #128).
     * Jendela bergulir sepanjang freq_every satuan sampai hari ini; hanya informasi.
     */
    private function withUsage(Request $request, Need $need): array
    {
        $out = $need->toArray();
        $out += ['freq_times' => null, 'freq_every' => null, 'freq_unit' => null, 'freq_used' => null];

        $today = Carbon::parse($request->query('today', now()->toDateString()))->startOfDay();
        $item = AllotmentItem::where('need_id', $need->id)
            ->whereNotNull('freq_times')
            ->whereHas('allotment', fn ($q) => $q->where('user_id', $need->user_id)->where('period', $today->format('Y-m')))
            ->first();
        if (! $item) {
            return $out;
        }

        $span = ($item->freq_every ?: 1) * ['hari' => 1, 'minggu' => 7, 'bulan' => 30][$item->freq_unit];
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
        $fixed = $request->input('type') === 'tetap';
        $direct = $fixed && $request->input('pay_method') === 'langsung';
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
            'type' => ['required', Rule::in(['tetap', 'fleksibel'])],
            'pay_method' => [$fixed ? 'required' : 'prohibited', Rule::in(['langsung', 'token'])],
            'due_day' => [$fixed ? 'required' : 'prohibited', 'integer', 'between:1,31'],
            'estimate' => [$direct ? 'nullable' : 'prohibited', ...$money],
            'threshold_unit' => ['nullable', 'required_with:threshold_value', Rule::in(['token', 'rupiah'])],
            'threshold_value' => ['nullable', 'required_with:threshold_unit', ...$money],
            'note' => ['nullable', 'string', 'max:255'],
            'color' => ['nullable', 'string', 'max:20'],
            'sort_order' => ['sometimes', 'integer', 'min:0'],
            // Penanda Kantong Tekor ditetapkan saat dibuat dan tidak berubah.
            'is_tekor' => $current === null ? ['sometimes', 'boolean'] : ['prohibited'],
        ]);
    }
}
