<?php

namespace App\Services\Periods;

use App\Models\User;
use App\Services\Ledger\PocketLogVocab;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

/**
 * Cross-period report (module 11, #110). Only reads the log and transactions, never changes data.
 * A closed period cannot change because its transactions cannot be cancelled (#109), so the numbers equal the snapshot.
 */
class Report
{
    private const ZERO = ['allotment_tokens' => 0, 'allotment_amount' => 0.0, 'used_tokens' => 0, 'extra_tokens' => 0,
        'change' => 0.0, 'shortfall' => 0.0, 'backdated_count' => 0, 'backdated_amount' => 0.0];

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

        $allotment = DB::table('allotment_items')->join('allotments', 'allotments.id', '=', 'allotment_items.allotment_id')
            ->where('allotments.user_id', $user->id)->where('allotments.status', 'approved')->where('allotment_items.kind', 'token')
            ->whereNotNull('allotment_items.need_id')
            ->get(['allotment_items.need_id', 'allotment_items.tokens', 'allotment_items.amount', 'allotments.period']);
        foreach ($allotment as $r) {
            $cell((int) $r->need_id, $r->period);
            $cells[$r->need_id][$r->period]['allotment_tokens'] += (int) $r->tokens;
            $cells[$r->need_id][$r->period]['allotment_amount'] += (float) $r->amount;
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
                $c['backdated_count']++;
                $c['backdated_amount'] += (float) $t->amount;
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
            $cells[$needId][$p][$ev === 'change' ? 'change' : 'shortfall'] += $amount;
        }

        $needs = DB::table('needs')->where('user_id', $user->id)->get(['id', 'name', 'color'])->keyBy('id');
        $rows = [];
        $totals = array_fill_keys($inRange, ['change' => 0.0, 'shortfall' => 0.0, 'backdated_count' => 0, 'backdated_amount' => 0.0]);
        foreach ($cells as $needId => $byPeriod) {
            $out = [];
            $has = false;
            foreach ($inRange as $p) {
                $c = $byPeriod[$p] ?? self::ZERO;
                $has = $has || $c != self::ZERO;
                $net = round($c['change'] - $c['shortfall'], 2);
                $out[] = [
                    'period' => $p,
                    'allotment_tokens' => $c['allotment_tokens'], 'allotment_amount' => self::m($c['allotment_amount']),
                    'used_tokens' => $c['used_tokens'], 'extra_tokens' => $c['extra_tokens'],
                    'change' => self::m($c['change']), 'shortfall' => self::m($c['shortfall']), 'net' => self::m($net),
                    'verdict' => self::verdict($net),
                    'backdated_count' => $c['backdated_count'], 'backdated_amount' => self::m($c['backdated_amount']),
                ];
                $totals[$p]['change'] += $c['change'];
                $totals[$p]['shortfall'] += $c['shortfall'];
                $totals[$p]['backdated_count'] += $c['backdated_count'];
                $totals[$p]['backdated_amount'] += $c['backdated_amount'];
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
            $net = round($t['change'] - $t['shortfall'], 2);
            $totalRows[] = ['period' => $p, 'change' => self::m($t['change']), 'shortfall' => self::m($t['shortfall']), 'net' => self::m($net),
                'verdict' => self::verdict($net), 'backdated_count' => $t['backdated_count'], 'backdated_amount' => self::m($t['backdated_amount'])];
        }

        return [
            'basis' => $basis,
            'available_periods' => $available,
            'range' => ['from' => $from, 'to' => $to],
            'periods' => $periods,
            'needs' => $rows,
            'totals' => $totalRows,
            'balances' => self::balances($user, $inRange, $delta),
        ];
    }

    /** Closing balance of each period: cumulative log up to that period (#110, per period, not per day). */
    private static function balances(User $user, array $inRange, array $delta): array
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
        $leftover = $user->pockets()->where('kind', 'leftover')->first();
        $savings = $user->pockets()->where('kind', 'savings')->get();

        return array_map(function ($p) use ($balance, $leftover, $savings) {
            $pockets = [];
            $loans = 0.0;
            foreach ($savings as $pk) {
                $bal = $balance($pk->id, $p);
                $owed = max(0.0, -$bal);
                $loans += $owed;
                $pockets[] = ['pocket_id' => $pk->id, 'name' => $pk->name, 'expected' => self::m(max(0.0, $bal)),
                    'loan' => self::m(-$owed), 'available' => self::m($bal)];
            }

            return ['period' => $p, 'leftover' => self::m($leftover ? $balance($leftover->id, $p) : 0.0), 'savings' => $pockets, 'loans_outstanding' => self::m($loans)];
        }, $inRange);
    }

    private static function verdict(float $net): string
    {
        return $net > 0.004 ? 'under_budget' : ($net < -0.004 ? 'over_budget' : 'on_budget');
    }

    private static function m(float $v): string
    {
        return number_format($v, 2, '.', '');
    }
}
