<?php

namespace App\Http\Controllers;

use App\Services\Ledger\Ledger;
use App\Services\Ledger\LogReason;
use App\Services\Ledger\PocketBalance;
use App\Support\Errors\ValidationError;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/** A loan from the Savings Pocket = a negative balance; repaid manually (module 05 US4-US5). */
class LoanController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $loans = $user->pockets()->where('kind', 'savings')->whereNull('archived_at')->get()
            ->map(fn ($p) => ['pocket_id' => $p->id, 'name' => $p->name, 'owed' => max(0.0, -PocketBalance::of($user->id, $p->id))])
            ->filter(fn ($l) => $l['owed'] > 0)
            ->map(fn ($l) => ['owed' => number_format($l['owed'], 2, '.', '')] + $l)
            ->values();

        return response()->json([
            'loans' => $loans,
            'total_owed' => number_format($loans->sum(fn ($l) => (float) $l['owed']), 2, '.', ''),
        ]);
    }

    public function repay(Request $request): JsonResponse
    {
        $user = $request->user();
        $data = $request->validate([
            'pocket_id' => ['required', 'integer'],
            'amount' => ['required', 'numeric', 'gt:0', 'max:9999999999999.99'],
            'note' => ['nullable', 'string', 'max:200'],
        ]);

        $log = DB::transaction(function () use ($user, $data) {
            $pocket = $user->pockets()->where('kind', 'savings')->whereNull('archived_at')->findOrFail($data['pocket_id']);
            $main = $user->pockets()->where('kind', 'main')->firstOrFail();
            $owed = max(0.0, -PocketBalance::of($user->id, $pocket->id));
            $amount = round((float) $data['amount'], 2);

            if ($owed <= 0) {
                throw ValidationError::make('pocket_id', 'loan.not_borrowed', ['pocket' => $pocket->name]);
            }
            if ($amount > $owed + 0.005) {
                throw ValidationError::make('amount', 'loan.exceeds_owed', ['owed' => $owed]);
            }
            if (PocketBalance::of($user->id, $main->id) + 0.005 < $amount) {
                throw ValidationError::make('amount', 'loan.main_balance_insufficient');
            }

            $note = trim((string) ($data['note'] ?? ''));

            return Ledger::record($user->id, [
                'event' => 'repayment',
                'from_pocket_id' => $main->id,
                'to_pocket_id' => $pocket->id,
                'amount' => $amount,
                ...LogReason::make('loan_repayment', ['pocket' => $pocket->name], $note === '' ? null : $note),
                'reference' => 'pinjaman',
                'flags' => ['repayment' => true],
            ]);
        });

        return response()->json($log, 201);
    }
}
