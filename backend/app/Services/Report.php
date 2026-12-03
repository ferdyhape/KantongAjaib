<?php

namespace App\Services;

use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

/**
 * Laporan lintas periode (modul 11, #110). Hanya membaca log dan transaksi, tidak mengubah data.
 * Periode ditutup tidak bisa berubah karena transaksinya tidak bisa dibatalkan (#109), jadi angkanya sama dengan potret.
 */
class Report
{
    private const ZERO = ['jatah_tokens' => 0, 'jatah_amount' => 0.0, 'used_tokens' => 0, 'extra_tokens' => 0,
        'kembalian' => 0.0, 'tekor' => 0.0, 'susulan_count' => 0, 'susulan_amount' => 0.0];

    public static function build(User $user, ?string $from, ?string $to, string $basis, int $last = 6): array
    {
        $current = PeriodService::keyFor($user);
        $closed = DB::table('period_closings')->where('user_id', $user->id)->pluck('period')->all();
        $keys = $user->allotments()->where('status', 'approved')->pluck('period')->all();
        $keys[] = $current;
        $keys = array_values(array_unique($keys));
        sort($keys);

        $available = array_map(fn ($p) => ['period' => $p, 'status' => in_array($p, $closed, true) ? 'closed' : 'open'], $keys);
        $to = $to ?: end($keys);
        $from = $from ?: $keys[max(0, count($keys) - $last)];
        if ($from > $to) {
            [$from, $to] = [$to, $from];
        }
        $periods = array_values(array_filter($available, fn ($p) => $p['period'] >= $from && $p['period'] <= $to));
        $inRange = array_column($periods, 'period');

        $periodOf = fn (?string $recorded, bool $backdated, ?string $on) => ($basis === 'event' && $backdated && $on)
            ? PeriodService::keyFor($user, Carbon::parse($on)) : $recorded;

        $cells = [];
        $cell = function (int $needId, string $period) use (&$cells) {
            $cells[$needId][$period] ??= self::ZERO;

            return $needId;
        };

        $jatah = DB::table('allotment_items')->join('allotments', 'allotments.id', '=', 'allotment_items.allotment_id')
            ->where('allotments.user_id', $user->id)->where('allotments.status', 'approved')->where('allotment_items.kind', 'token')
            ->whereNotNull('allotment_items.need_id')
            ->get(['allotment_items.need_id', 'allotment_items.tokens', 'allotment_items.amount', 'allotments.period']);
        foreach ($jatah as $r) {
            $cell((int) $r->need_id, $r->period);
            $cells[$r->need_id][$r->period]['jatah_tokens'] += (int) $r->tokens;
            $cells[$r->need_id][$r->period]['jatah_amount'] += (float) $r->amount;
        }

        $txs = DB::table('transactions')->where('user_id', $user->id)->where('type', 'token')->whereNotNull('need_id')->whereNull('reversed_at')
            ->get(['need_id', 'tokens', 'extra_tokens', 'amount', 'backdated', 'occurred_on', 'period']);
        foreach ($txs as $t) {
            $p = $periodOf($t->period, (bool) $t->backdated, $t->occurred_on);
            $cell((int) $t->need_id, $p);
            $c = &$cells[$t->need_id][$p];
            $c['used_tokens'] += (int) $t->tokens - (int) $t->extra_tokens;
            $c['extra_tokens'] += (int) $t->extra_tokens;
            if ($t->backdated) {
                $c['susulan_count']++;
                $c['susulan_amount'] += (float) $t->amount;
            }
            unset($c);
        }

        $logs = DB::table('pocket_logs as l')->leftJoin('transactions as t', 't.id', '=', 'l.transaction_id')
            ->where('l.user_id', $user->id)
            ->get(['l.event', 'l.from_pocket_id', 'l.to_pocket_id', 'l.amount', 'l.period', 'l.need_id', 't.id as tx_id', 't.backdated', 't.occurred_on', 't.reversed_at']);

        $delta = [];
        foreach ($logs as $l) {
            $p = $periodOf($l->period, (bool) $l->backdated, $l->occurred_on);
            $amount = (float) $l->amount;
            if ($l->to_pocket_id) {
                $delta[$l->to_pocket_id][$p] = ($delta[$l->to_pocket_id][$p] ?? 0) + $amount;
            }
            if ($l->from_pocket_id) {
                $delta[$l->from_pocket_id][$p] = ($delta[$l->from_pocket_id][$p] ?? 0) - $amount;
            }
            $ev = PocketLogVocab::event($l->event);
            if ($l->reversed_at || ! in_array($ev, ['change', 'shortfall_close'], true)) {
                continue;
            }
            $needId = (int) ($l->need_id ?? 0);
            $cell($needId, $p);
            $cells[$needId][$p][$ev === 'change' ? 'kembalian' : 'tekor'] += $amount;
        }

        $needs = DB::table('needs')->where('user_id', $user->id)->get(['id', 'name', 'color'])->keyBy('id');
        $rows = [];
        $totals = array_fill_keys($inRange, ['kembalian' => 0.0, 'tekor' => 0.0, 'susulan_count' => 0, 'susulan_amount' => 0.0]);
        foreach ($cells as $needId => $byPeriod) {
            $out = [];
            $has = false;
            foreach ($inRange as $p) {
                $c = $byPeriod[$p] ?? self::ZERO;
                $has = $has || $c != self::ZERO;
                $net = round($c['kembalian'] - $c['tekor'], 2);
                $out[] = [
                    'period' => $p,
                    'jatah_tokens' => $c['jatah_tokens'], 'jatah_amount' => self::m($c['jatah_amount']),
                    'used_tokens' => $c['used_tokens'], 'extra_tokens' => $c['extra_tokens'],
                    'kembalian' => self::m($c['kembalian']), 'tekor' => self::m($c['tekor']), 'net' => self::m($net),
                    'verdict' => self::verdict($net),
                    'susulan_count' => $c['susulan_count'], 'susulan_amount' => self::m($c['susulan_amount']),
                ];
                $totals[$p]['kembalian'] += $c['kembalian'];
                $totals[$p]['tekor'] += $c['tekor'];
                $totals[$p]['susulan_count'] += $c['susulan_count'];
                $totals[$p]['susulan_amount'] += $c['susulan_amount'];
            }
            if (! $has) {
                continue;
            }
            $rows[] = [
                'need_id' => $needId ?: null,
                'name' => $needId ? ($needs[$needId]->name ?? 'Kebutuhan') : 'Di luar kebutuhan',
                'color' => $needId ? ($needs[$needId]->color ?? null) : null,
                'cells' => $out,
            ];
        }
        usort($rows, fn ($a, $b) => [$a['need_id'] === null, $a['name']] <=> [$b['need_id'] === null, $b['name']]);

        $totalRows = [];
        foreach ($inRange as $p) {
            $t = $totals[$p];
            $net = round($t['kembalian'] - $t['tekor'], 2);
            $totalRows[] = ['period' => $p, 'kembalian' => self::m($t['kembalian']), 'tekor' => self::m($t['tekor']), 'net' => self::m($net),
                'verdict' => self::verdict($net), 'susulan_count' => $t['susulan_count'], 'susulan_amount' => self::m($t['susulan_amount'])];
        }

        return [
            'basis' => $basis,
            'available_periods' => $available,
            'range' => ['from' => $from, 'to' => $to],
            'periods' => $periods,
            'needs' => $rows,
            'totals' => $totalRows,
            'saldo' => self::saldo($user, $inRange, $delta),
        ];
    }

    /** Saldo akhir tiap periode: kumulatif log sampai periode itu (#110, per periode bukan per hari). */
    private static function saldo(User $user, array $inRange, array $delta): array
    {
        $balance = function (int $pocketId, string $period) use ($delta) {
            $sum = 0.0;
            foreach ($delta[$pocketId] ?? [] as $p => $v) {
                if ($p <= $period) {
                    $sum += $v;
                }
            }

            return round($sum, 2);
        };
        $sisa = $user->pockets()->where('kind', 'leftover')->first();
        $tabungan = $user->pockets()->where('kind', 'savings')->get();

        return array_map(function ($p) use ($balance, $sisa, $tabungan) {
            $pockets = [];
            $loans = 0.0;
            foreach ($tabungan as $pk) {
                $bal = $balance($pk->id, $p);
                $owed = max(0.0, -$bal);
                $loans += $owed;
                $pockets[] = ['pocket_id' => $pk->id, 'name' => $pk->name, 'seharusnya' => self::m(max(0.0, $bal)),
                    'pinjaman' => self::m(-$owed), 'tersedia' => self::m($bal)];
            }

            return ['period' => $p, 'sisa' => self::m($sisa ? $balance($sisa->id, $p) : 0.0), 'tabungan' => $pockets, 'loans_outstanding' => self::m($loans)];
        }, $inRange);
    }

    private static function verdict(float $net): string
    {
        return $net > 0.004 ? 'hemat' : ($net < -0.004 ? 'boros' : 'seimbang');
    }

    private static function m(float $v): string
    {
        return number_format($v, 2, '.', '');
    }
}
