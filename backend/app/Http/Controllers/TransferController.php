<?php

namespace App\Http\Controllers;

use App\Models\Pocket;
use App\Models\PocketLog;
use App\Services\PocketBalance;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class TransferController extends Controller
{
    /** Asal => tujuan yang diperbolehkan untuk Pindah di Fase 3 (modul 06). */
    private const ROUTES = [
        'utama' => ['tabungan'],
        'tabungan' => ['tabungan'],
        'sisa' => ['utama', 'tabungan'],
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

        $log = DB::transaction(function () use ($user, $from, $to, $data) {
            $this->assertEnough($user->id, $from, (float) $data['amount']);

            return $this->record($user->id, [
                'event' => 'pindah',
                'from_pocket_id' => $from->id,
                'to_pocket_id' => $to->id,
                'amount' => $data['amount'],
                'reason' => $this->reason($from, $to, $data['note'] ?? null),
            ]);
        });

        return response()->json($log, 201);
    }

    /** Tarik dari Kantong Sisa untuk dipakai: kategori Keluar, atau Other dengan teks bebas (modul 06 US2). */
    public function withdraw(Request $request, int $id): JsonResponse
    {
        $user = $request->user();
        $sisa = $user->pockets()->where('kind', 'sisa')->whereNull('archived_at')->findOrFail($id);
        $data = $request->validate([
            'category_id' => ['required', 'integer'],
            'amount' => ['required', 'numeric', 'gt:0', 'max:9999999999999.99'],
            'note' => ['nullable', 'string', 'max:200'],
        ]);

        $category = $user->categories()->whereNull('archived_at')->findOrFail($data['category_id']);
        $isOther = $category->system_key === 'other';
        if ($category->kind !== 'keluar' && ! $isOther) {
            throw ValidationException::withMessages(['category_id' => 'Pilih kategori Keluar atau Other.']);
        }
        $note = trim((string) ($data['note'] ?? ''));
        if ($isOther && $note === '') {
            throw ValidationException::withMessages(['note' => 'Tujuan penarikan wajib diisi untuk Other.']);
        }

        $log = DB::transaction(function () use ($user, $sisa, $category, $data, $note) {
            $this->assertEnough($user->id, $sisa, (float) $data['amount']);

            return $this->record($user->id, [
                'event' => 'keluar',
                'from_pocket_id' => $sisa->id,
                'to_pocket_id' => null,
                'amount' => $data['amount'],
                'reason' => $note === '' ? $category->name : $category->name.': '.$note,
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

    private function reason(Pocket $from, Pocket $to, ?string $note): string
    {
        $base = $to->kind === 'tabungan' && $from->kind === 'utama'
            ? 'Nabung ke '.$to->name
            : 'Pindah '.$from->name.' ke '.$to->name;
        $note = trim((string) $note);

        return $note === '' ? $base : $base.': '.$note;
    }

    private function record(int $userId, array $attrs): PocketLog
    {
        $now = now();
        $log = new PocketLog($attrs + ['reference' => null]);
        $log->user_id = $userId;
        $log->period = $now->format('Y-m');
        $log->occurred_at = $now;
        $log->save();

        return $log;
    }
}
