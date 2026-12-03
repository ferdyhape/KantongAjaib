<?php

namespace App\Services\Periods;

/**
 * The single mapping of the period_closings.summary snapshot keys. Old snapshots are stored with Indonesian keys and are not
 * rewritten (their numbers must not change); every reader calls modernize(), new snapshots are written with English keys.
 */
class SnapshotVocab
{
    /** legacy => new, top-level keys */
    public const TOP = ['kembalian' => 'change', 'tekor_used' => 'shortfall_used', 'penutupan' => 'closing'];

    /** legacy => new, inside closing (formerly penutupan) */
    public const CLOSING = [
        'sisa_dipindah' => 'leftover_moved', 'pecahan_utama' => 'main_buckets',
        'utama_terbawa' => 'main_carried', 'utama_split' => 'main_split',
    ];

    /** legacy => new, values of pockets[].kind */
    public const KINDS = ['utama' => 'main', 'tekor' => 'shortfall', 'sisa' => 'leftover', 'tabungan' => 'savings'];

    /** Text key of the "unpaid token bill" note; old snapshots store an Indonesian sentence instead (see LEGACY_UNPAID_NOTE). */
    public const UNPAID_NOTE_KEY = 'unpaid_when_closed';

    private const LEGACY_UNPAID_NOTE = 'belum dibayar saat periode ditutup';

    public static function modernize(?array $s): ?array
    {
        if ($s === null) {
            return null;
        }
        $s = self::rename($s, self::TOP);
        if (isset($s['closing']) && is_array($s['closing'])) {
            $s['closing'] = self::rename($s['closing'], self::CLOSING);
        }
        foreach ($s['pockets'] ?? [] as $i => $p) {
            $s['pockets'][$i]['kind'] = self::KINDS[$p['kind'] ?? ''] ?? ($p['kind'] ?? null);
        }
        foreach (['bills', 'unpaid_token_bills'] as $key) {
            foreach ($s[$key] ?? [] as $i => $b) {
                if (($b['pay_method'] ?? null) === 'langsung') {
                    $s[$key][$i]['pay_method'] = 'direct';
                }
            }
        }
        foreach ($s['unpaid_token_bills'] ?? [] as $i => $b) {
            $b = self::rename($b, ['catatan' => 'note']);
            if (! isset($b['note_key']) && ($b['note'] ?? null) === self::LEGACY_UNPAID_NOTE) {
                $b['note_key'] = self::UNPAID_NOTE_KEY;
            }
            $s['unpaid_token_bills'][$i] = $b;
        }

        return $s;
    }

    /** Renames old keys without changing the order and without overwriting an existing new key. */
    private static function rename(array $a, array $map): array
    {
        $out = [];
        foreach ($a as $k => $v) {
            $new = $map[$k] ?? $k;
            if ($new !== $k && array_key_exists($new, $a)) {
                continue;
            }
            $out[$new] = $v;
        }

        return $out;
    }
}
