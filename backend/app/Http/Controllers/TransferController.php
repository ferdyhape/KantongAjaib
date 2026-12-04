<?php

namespace App\Http\Controllers;

use App\Models\Pocket;
use App\Services\Bills\BillFund;
use App\Services\Ledger\Ledger;
use App\Services\Ledger\LogReason;
use App\Services\Ledger\PocketBalance;
use App\Support\Errors\ValidationError;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TransferController extends Controller
{
    /** Allowed source => destination pairs for Move in Phase 3 (module 06). */
    private const ROUTES = [
        'main' => ['savings'],
        'savings' => ['savings'],
        'leftover' => ['main', 'savings'],
    ];

    public function store(Request $request): JsonResponse
    {
        $user = $request->user();
        $data = $request->validate([
            'from_pocket_id' => ['required', 'integer'],
            'to_pocket_id' => ['required', 'integer', 'different:from_pocket_id'],
            'amount' => ['required', 'numeric', 'gt:0', 'max:9999999999999.99'],
            'note' => ['nullable', 'string', 'max:200'],
        ]);

        $from = $user->pockets()->whereNull('archived_at')->findOrFail($data['from_pocket_id']);
        $to = $user->pockets()->whereNull('archived_at')->findOrFail($data['to_pocket_id']);

        if (! in_array($to->kind, self::ROUTES[$from->kind] ?? [], true)) {
            throw ValidationError::make('to_pocket_id', 'transfer.route_not_allowed');
        }

        $log = DB::transaction(function () use ($user, $request, $from, $to, $data) {
            $this->assertEnough($user->id, $from, (float) $data['amount']);
            $flags = BillFund::guard($user, $request, $from->kind === 'main' ? (float) $data['amount'] : 0.0);

            return Ledger::record($user->id, [
                'event' => 'transfer',
                'from_pocket_id' => $from->id,
                'to_pocket_id' => $to->id,
                'amount' => $data['amount'],
                ...$this->reason($from, $to, $data['note'] ?? null),
                'flags' => $flags ?: null,
            ]);
        });

        return response()->json($log, 201);
    }

    /** Withdraw from the Leftover Pocket to spend: Expense category, or Other with free text (module 06 US2). */
    public function withdraw(Request $request, int $id): JsonResponse
    {
        $user = $request->user();
        $leftover = $user->pockets()->where('kind', 'leftover')->whereNull('archived_at')->findOrFail($id);
        $data = $request->validate([
            'category_id' => ['required', 'integer'],
            'amount' => ['required', 'numeric', 'gt:0', 'max:9999999999999.99'],
            'note' => ['nullable', 'string', 'max:200'],
        ]);

        $category = $user->categories()->whereNull('archived_at')->findOrFail($data['category_id']);
        $isOther = $category->system_key === 'other';
        if ($category->kind !== 'expense' && ! $isOther) {
            throw ValidationError::make('category_id', 'transfer.category_must_be_expense_or_other');
        }
        $note = trim((string) ($data['note'] ?? ''));
        if ($isOther && $note === '') {
            throw ValidationError::make('note', 'transfer.other_purpose_required');
        }

        $log = DB::transaction(function () use ($user, $leftover, $category, $data, $note) {
            $this->assertEnough($user->id, $leftover, (float) $data['amount']);

            return Ledger::record($user->id, [
                'event' => 'expense',
                'from_pocket_id' => $leftover->id,
                'to_pocket_id' => null,
                'amount' => $data['amount'],
                ...LogReason::make('category', ['name' => $category->name], $note === '' ? null : $note),
                'reference' => $category->name,
            ]);
        });

        return response()->json($log, 201);
    }

    private function assertEnough(int $userId, Pocket $from, float $amount): void
    {
        if (PocketBalance::of($userId, $from->id) + 0.00001 < $amount) {
            throw ValidationError::make('amount', 'pocket.insufficient_balance', ['pocket' => $from->name]);
        }
    }

    private function reason(Pocket $from, Pocket $to, ?string $note): array
    {
        $note = trim((string) $note);
        $note = $note === '' ? null : $note;

        return $to->kind === 'savings' && $from->kind === 'main'
            ? LogReason::make('savings_deposit', ['pocket' => $to->name], $note)
            : LogReason::make('move', ['from' => $from->name, 'to' => $to->name], $note);
    }
}
