<?php

namespace App\Http\Controllers;

use App\Models\Pocket;
use App\Services\AkunDefaults;
use App\Services\PocketBalance;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class PocketController extends Controller
{
    /** Mutasi satu kantong, terbaru dulu (#125). */
    public function logs(Request $request, int $id): JsonResponse
    {
        $user = $request->user();
        $pocket = $user->pockets()->findOrFail($id);
        $rows = $user->pocketLogs()->where(fn ($q) => $q->where('from_pocket_id', $pocket->id)->orWhere('to_pocket_id', $pocket->id))
            ->orderByDesc('id')->limit(50)->get(['id', 'event', 'from_pocket_id', 'to_pocket_id', 'amount', 'reason', 'occurred_at', 'transaction_id', 'reverses_id'])
            ->map(fn ($l) => [...$l->toArray(), 'direction' => $l->to_pocket_id === $pocket->id ? 'in' : 'out']);

        return response()->json($rows);
    }

    /** Saldo selalu dihitung dari log (#8, #52): masuk ke kantong dikurangi keluar dari kantong. */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        AkunDefaults::ensure($user);

        $in = DB::table('pocket_logs')->where('user_id', $user->id)
            ->selectRaw('to_pocket_id as pocket_id, SUM(amount) as total')->whereNotNull('to_pocket_id')->groupBy('to_pocket_id')
            ->pluck('total', 'pocket_id');
        $out = DB::table('pocket_logs')->where('user_id', $user->id)
            ->selectRaw('from_pocket_id as pocket_id, SUM(amount) as total')->whereNotNull('from_pocket_id')->groupBy('from_pocket_id')
            ->pluck('total', 'pocket_id');

        $pockets = $user->pockets()->orderBy('id')->get()->map(function ($pocket) use ($in, $out) {
            $balance = (float) ($in[$pocket->id] ?? 0) - (float) ($out[$pocket->id] ?? 0);

            return $pocket->setAttribute('balance', number_format($balance, 2, '.', ''));
        });

        return response()->json($pockets);
    }

    /** Pecahan tabungan: nama bebas (#13), target opsional (#41). */
    public function store(Request $request): JsonResponse
    {
        $user = $request->user();
        $data = $this->validated($request);
        $default = (bool) ($data['is_default_loan'] ?? false);
        unset($data['is_default_loan']);

        $pocket = DB::transaction(function () use ($user, $data, $default) {
            $pocket = new Pocket($data + ['kind' => 'tabungan']);
            $user->pockets()->save($pocket);
            if ($default) {
                $this->markDefaultLoan($user->id, $pocket);
            }

            return $pocket;
        });

        return response()->json($this->withBalance($pocket->refresh(), $user->id), 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $user = $request->user();
        $pocket = $user->pockets()->where('kind', 'tabungan')->findOrFail($id);
        $data = $this->validated($request, $pocket);
        $default = $data['is_default_loan'] ?? null;
        unset($data['is_default_loan']);

        DB::transaction(function () use ($user, $pocket, $data, $default) {
            $pocket->update($data + ['target' => null]);
            if ($default === true) {
                $this->markDefaultLoan($user->id, $pocket);
            } elseif ($default === false) {
                $pocket->update(['is_default_loan' => false]);
            }
        });

        return response()->json($this->withBalance($pocket->refresh(), $user->id));
    }

    /** Pecahan tidak dihapus, hanya diarsipkan, dan hanya bila saldonya nol (#52). */
    public function archive(Request $request, int $id): JsonResponse
    {
        $user = $request->user();
        $pocket = $user->pockets()->where('kind', 'tabungan')->findOrFail($id);
        if (abs(PocketBalance::of($user->id, $pocket->id)) > 0.004) {
            throw ValidationException::withMessages(['archive' => 'Pecahan hanya bisa diarsipkan bila saldonya nol.']);
        }
        $pocket->update(['archived_at' => now(), 'is_default_loan' => false]);

        return response()->json($this->withBalance($pocket->refresh(), $user->id));
    }

    public function restore(Request $request, int $id): JsonResponse
    {
        $user = $request->user();
        $pocket = $user->pockets()->where('kind', 'tabungan')->findOrFail($id);
        $pocket->update(['archived_at' => null]);

        return response()->json($this->withBalance($pocket->refresh(), $user->id));
    }

    private function markDefaultLoan(int $userId, Pocket $pocket): void
    {
        Pocket::where('user_id', $userId)->where('id', '!=', $pocket->id)->update(['is_default_loan' => false]);
        $pocket->update(['is_default_loan' => true]);
    }

    private function withBalance(Pocket $pocket, int $userId): Pocket
    {
        return $pocket->setAttribute('balance', number_format(PocketBalance::of($userId, $pocket->id), 2, '.', ''));
    }

    private function validated(Request $request, ?Pocket $current = null): array
    {
        return $request->validate([
            'name' => [
                'required', 'string', 'max:120',
                Rule::unique('pockets', 'name')->where('user_id', $request->user()->id)->ignore($current?->id),
            ],
            'target' => ['nullable', 'numeric', 'gt:0', 'max:9999999999999.99'],
            'is_default_loan' => ['sometimes', 'boolean'],
        ]);
    }
}
