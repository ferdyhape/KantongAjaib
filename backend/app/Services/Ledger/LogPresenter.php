<?php

namespace App\Services\Ledger;

use App\Models\PocketLog;
use App\Models\User;

/** Bentuk baris log untuk layar: nama kantong asal/tujuan dan arah relatif terhadap kantong yang dilihat. */
class LogPresenter
{
    public const COLUMNS = ['id', 'event', 'from_pocket_id', 'to_pocket_id', 'amount', 'reason', 'reason_detail', 'reason_key', 'reason_params', 'reference', 'flags', 'occurred_at', 'period', 'transaction_id', 'reverses_id', 'need_id'];

    /** @return array<int, string> */
    public static function names(User $user): array
    {
        return $user->pockets()->pluck('name', 'id')->all();
    }

    /** Log jatah lama menyimpan "Nama · N token × Rp"; nama kantong sudah tampil di Dari/Ke, jadi disingkat saat ditampilkan. */
    private static function detail(PocketLog $log, array $names): ?string
    {
        $detail = $log->reason_detail;
        if ($detail !== null && mb_strtolower(trim($detail)) === mb_strtolower(trim((string) $log->reason))) {
            return null;
        }
        if ($detail === null || PocketLogVocab::event($log->event) !== 'allotment') {
            return $detail;
        }
        foreach ([$log->to_pocket_id, $log->from_pocket_id] as $id) {
            $prefix = ($id ? ($names[$id] ?? '') : '').' · ';
            if ($prefix !== ' · ' && str_starts_with($detail, $prefix)) {
                return substr($detail, strlen($prefix));
            }
        }

        return $detail;
    }

    public static function row(PocketLog $log, array $names, ?int $pocketId = null): array
    {
        $direction = null;
        if ($pocketId !== null) {
            $direction = $log->to_pocket_id === $pocketId ? 'in' : 'out';
        }

        return [
            'id' => $log->id,
            'event' => PocketLogVocab::event($log->event),
            'amount' => $log->amount,
            'reason' => $log->reason,
            'reason_detail' => self::detail($log, $names),
            'reason_key' => $log->reason_key,
            'reason_params' => $log->reason_params,
            'reference' => $log->reference,
            'flags' => PocketLogVocab::flags($log->flags),
            'need_id' => $log->need_id,
            'occurred_at' => $log->occurred_at,
            'period' => $log->period,
            'transaction_id' => $log->transaction_id,
            'reverses_id' => $log->reverses_id,
            'from_pocket_id' => $log->from_pocket_id,
            'to_pocket_id' => $log->to_pocket_id,
            'from_name' => $log->from_pocket_id ? ($names[$log->from_pocket_id] ?? null) : null,
            'to_name' => $log->to_pocket_id ? ($names[$log->to_pocket_id] ?? null) : null,
            'direction' => $direction,
        ];
    }
}
