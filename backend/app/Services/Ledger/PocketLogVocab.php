<?php

namespace App\Services\Ledger;

/**
 * Satu-satunya pemetaan kosakata pocket_logs (event dan kunci flags). Baris lama (Indonesia) tidak boleh diubah
 * karena tabel append-only (D2=A); penulis memakai nilai Inggris, pembaca menormalkan lewat kelas ini.
 */
class PocketLogVocab
{
    public const OPENING_BALANCE = 'opening_balance';

    public const TRANSFER = 'transfer';

    public const ALLOTMENT = 'allotment';

    public const USE_TOKEN = 'use_token';

    public const CHANGE = 'change';

    public const INCOME = 'income';

    public const EXPENSE = 'expense';

    public const SHORTFALL_CLOSE = 'shortfall_close';

    public const REPAYMENT = 'repayment';

    public const REVERSAL = 'reversal';

    /** legacy => baru */
    public const EVENTS = [
        'saldo_awal' => self::OPENING_BALANCE,
        'pindah' => self::TRANSFER,
        'jatah' => self::ALLOTMENT,
        'pakai_token' => self::USE_TOKEN,
        'kembalian' => self::CHANGE,
        'masuk' => self::INCOME,
        'keluar' => self::EXPENSE,
        'tutup_kekurangan' => self::SHORTFALL_CLOSE,
        'pengembalian' => self::REPAYMENT,
        'pembalik' => self::REVERSAL,
    ];

    /** legacy => baru */
    public const FLAGS = [
        'saran' => 'suggestion',
        'talangan' => 'covered',
        'bukan_dari_jatah' => 'not_from_allotment',
        'token_tambahan' => 'extra_token',
        'pinjaman' => 'loan',
        'minus' => 'negative',
        'susulan' => 'backdated',
        'tanggal_asli' => 'original_date',
        'reminder_tagihan' => 'bill_reminder',
        'pengembalian' => 'repayment',
        'pembalik' => 'reversal',
        'tutup_bulan' => 'period_close',
    ];

    /** legacy => baru, untuk nilai flags.suggestion */
    public const SUGGESTION_VALUES = ['diterima' => 'accepted', 'dipilih_sendiri' => 'self_selected'];

    public static function event(?string $event): ?string
    {
        return $event === null ? null : (self::EVENTS[$event] ?? $event);
    }

    /** Semua ejaan (baru + lama) satu event, untuk whereIn. @return array<int, string> */
    public static function eventSpellings(string $event): array
    {
        $new = self::event($event);

        return array_values(array_unique([$new, ...array_keys(self::EVENTS, $new, true)]));
    }

    /** @param  array<int, string>  $events  @return array<int, string> */
    public static function eventsIn(array $events): array
    {
        return array_values(array_unique(array_merge(...array_map(fn ($e) => self::eventSpellings($e), $events))));
    }

    /** Normalkan kunci (dan nilai saran) flags; null tetap null. */
    public static function flags(?array $flags): ?array
    {
        if ($flags === null) {
            return null;
        }
        $out = [];
        foreach ($flags as $key => $value) {
            $new = self::FLAGS[$key] ?? $key;
            if ($new === 'suggestion' && is_string($value)) {
                $value = self::SUGGESTION_VALUES[$value] ?? $value;
            }
            $out[$new] = $value;
        }

        return $out;
    }

    /** Baca flags mentah (JSON string/array dari DB) dan kembalikan yang sudah dinormalkan. */
    public static function decodeFlags(mixed $raw): array
    {
        $arr = is_string($raw) ? json_decode($raw, true) : $raw;

        return self::flags(is_array($arr) ? $arr : null) ?? [];
    }

    public static function hasFlag(mixed $raw, string $key): bool
    {
        return ! empty(self::decodeFlags($raw)[$key]);
    }
}
