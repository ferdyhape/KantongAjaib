<?php

namespace App\Http\Controllers;

use App\Models\Pocket;
use App\Models\PocketLog;
use App\Services\BillFund;
use App\Services\Ledger;
use App\Services\PocketBalance;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class TransferController extends Controller
{
    /** Asal => tujuan yang diperbolehkan untuk Pindah di Fase 3 (modul 06). */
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
            throw ValidationException::withMessages(['to_pocket_id' => 'Perpindahan ini tidak diperbolehkan.']);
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

    /** Tarik dari Kantong Sisa untuk dipakai: kategori Keluar, atau Other dengan teks bebas (modul 06 US2). */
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
            throw ValidationException::withMessages(['category_id' => 'Pilih kategori Keluar atau Other.']);
        }
        $note = trim((string) ($data['note'] ?? ''));
        if ($isOther && $note === '') {
            throw ValidationException::withMessages(['note' => 'Tujuan penarikan wajib diisi untuk Other.']);
        }

        $log = DB::transaction(function () use ($user, $leftover, $category, $data, $note) {
            $this->assertEnough($user->id, $leftover, (float) $data['amount']);

            return Ledger::record($user->id, [
                'event' => 'expense',
                'from_pocket_id' => $leftover->id,
                'to_pocket_id' => null,
                'amount' => $data['amount'],
                'reason' => $category->name,
                'reason_detail' => $note === '' ? null : $note,
                'reference' => $category->name,
            ]);
        });

        return response()->json($log, 201);
    }

    private function assertEnough(int $userId, Pocket $from, float $amount): void
    {
        if (PocketBalance::of($userId, $from->id) + 0.00001 < $amount) {
            throw ValidationException::withMessages(['amount' => 'Saldo '.$from->name.' tidak cukup.']);
        }
    }

    private function reason(Pocket $from, Pocket $to, ?string $note): array
    {
        $base = $to->kind === 'savings' && $from->kind === 'main'
            ? 'Nabung ke '.$to->name
            : 'Pindah '.$from->name.' ke '.$to->name;
        $note = trim((string) $note);

        return ['reason' => $base, 'reason_detail' => $note === '' ? null : $note];
    }
}
