<?php

namespace App\Services\Periods;

use App\Models\Allotment;
use App\Models\User;
use App\Services\Bills\BillFund;
use App\Services\Ledger\Ledger;
use App\Services\Ledger\PocketBalance;
use App\Services\Ledger\PocketLogVocab;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/** Tutup Bulan manual (modul 08, #109): pratinjau, penutupan atomik, dan potret ringkasan tidak berubah. */
class PeriodClosing
{
    public static function startOf(User $user, string $period): Carbon
    {
        $day = max(1, min(28, (int) ($user->settings?->period_start_day ?? 1)));

        return Carbon::createFromFormat('Y-m-d', $period.'-'.str_pad((string) $day, 2, '0', STR_PAD_LEFT))->startOfDay();
    }

    public static function target(User $user): ?Allotment
    {
        return $user->allotments()->where('status', 'approved')->whereNull('closed_at')->orderBy('period')->first();
    }

    public static function isClosed(User $user, string $period): bool
    {
        return DB::table('period_closings')->where('user_id', $user->id)->where('period', $period)->exists();
    }

    public static function preview(User $user): array
    {
        $a = self::target($user);
        if (! $a) {
            return ['target' => null];
        }

        $start = self::startOf($user, $a->period);
        $next = $start->copy()->addMonthNoOverflow();
        $end = $next->copy()->subDay();
        $unpaid = self::unpaidTokenBills($user, $a->period);
        $mainId = $user->pockets()->where('kind', 'main')->value('id');
        $main = $mainId ? PocketBalance::of($user->id, $mainId) : 0.0;
        $newIncome = self::newPeriodIncome($user, $next);
        $splittable = max(0.0, round($main - $newIncome, 2));

        $leftoverPocket = $user->pockets()->where('kind', 'leftover')->first();
        $leftoverBalance = $leftoverPocket ? PocketBalance::of($user->id, $leftoverPocket->id) : 0.0;
        $threshold = $user->settings?->leftover_threshold;

        $leftover = [];
        foreach ($user->pockets()->whereIn('kind', ['token', 'shortfall'])->get() as $p) {
            $bal = PocketBalance::of($user->id, $p->id);
            if ($bal > 0.005) {
                $leftover[] = ['pocket_id' => $p->id, 'name' => $p->name, 'kind' => $p->kind, 'amount' => self::m($bal)];
            }
        }

        return [
            'target' => [
                'allotment_id' => $a->id, 'period' => $a->period,
                'starts_on' => $start->toDateString(), 'ends_on' => $end->toDateString(),
                'closable' => Carbon::today()->gte($next),
            ],
            'unpaid_token_bills' => $unpaid,
            'leftover' => $leftover,
            'main' => ['balance' => self::m($main), 'new_income' => self::m($newIncome), 'splittable' => self::m($splittable)],
            'split_targets' => $user->pockets()->whereIn('kind', ['leftover', 'savings'])->whereNull('archived_at')->get(['id', 'name', 'kind'])->all(),
            'leftover_suggestion' => $threshold !== null && $leftoverBalance > (float) $threshold + 0.005
                ? ['balance' => self::m($leftoverBalance), 'threshold' => self::m((float) $threshold)] : null,
            'summary' => self::summary($user, $a->period),
        ];
    }

    public static function close(User $user, array $data): array
    {
        return DB::transaction(function () use ($user, $data) {
            $user = User::query()->lockForUpdate()->findOrFail($user->id);
            $a = self::target($user);
            if (! $a) {
                throw ValidationException::withMessages(['period' => 'Tidak ada periode yang perlu ditutup.']);
            }
            $next = self::startOf($user, $a->period)->addMonthNoOverflow();
            if (Carbon::today()->lt($next)) {
                throw ValidationException::withMessages(['period' => 'Periode '.$a->period.' baru berakhir '.$next->copy()->subDay()->format('d-m-Y').'.']);
            }

            $unpaid = self::unpaidTokenBills($user, $a->period);
            if ($unpaid !== [] && ! ($data['accept_unpaid'] ?? false)) {
                throw ValidationException::withMessages(['accept_unpaid' => 'Ada tagihan token yang belum dibayar. Bayar dulu atau setujui lanjutkan konversi.']);
            }

            $summary = self::summary($user, $a->period);
            $summary['unpaid_token_bills'] = array_map(fn ($b) => $b + ['note' => 'belum dibayar saat periode ditutup'], $unpaid);

            $leftoverPocket = $user->pockets()->where('kind', 'leftover')->firstOrFail();
            $main = $user->pockets()->where('kind', 'main')->firstOrFail();
            $label = 'Tutup Bulan '.$a->period;
            $moved = [];

            foreach ($user->pockets()->whereIn('kind', ['token', 'shortfall'])->get() as $p) {
                $bal = PocketBalance::of($user->id, $p->id);
                if ($bal > 0.005) {
                    Ledger::record($user->id, [
                        'event' => 'transfer', 'from_pocket_id' => $p->id, 'to_pocket_id' => $leftoverPocket->id, 'amount' => $bal,
                        'reason' => $label, 'reason_detail' => 'sisa '.$p->name, 'reference' => 'tutup_bulan:'.$a->period,
                        'need_id' => $p->need_id, 'flags' => ['period_close' => true],
                    ]);
                    $moved[] = ['pocket' => $p->name, 'amount' => self::m($bal)];
                }
            }

            $splittable = max(0.0, round(PocketBalance::of($user->id, $main->id) - self::newPeriodIncome($user, $next), 2));
            $splitTotal = 0.0;
            $splitOut = [];
            foreach ($data['main_split'] ?? [] as $s) {
                $amount = round((float) $s['amount'], 2);
                if ($amount <= 0) {
                    continue;
                }
                $target = $user->pockets()->whereIn('kind', ['leftover', 'savings'])->whereNull('archived_at')->find($s['pocket_id']);
                if (! $target) {
                    throw ValidationException::withMessages(['main_split' => 'Kantong tujuan tidak valid.']);
                }
                $splitTotal += $amount;
                if ($splitTotal > $splittable + 0.005) {
                    throw ValidationException::withMessages(['main_split' => 'Pecahan melebihi sisa Dompet Utama Rp '.number_format($splittable, 0, ',', '.').'.']);
                }
                Ledger::record($user->id, [
                    'event' => 'transfer', 'from_pocket_id' => $main->id, 'to_pocket_id' => $target->id, 'amount' => $amount,
                    'reason' => $label, 'reason_detail' => 'sisa Dompet Utama ke '.$target->name, 'reference' => 'tutup_bulan:'.$a->period,
                    'flags' => ['period_close' => true],
                ]);
                $splitOut[] = ['pocket' => $target->name, 'amount' => self::m($amount)];
            }

            $summary['closing'] = [
                'leftover_moved' => $moved, 'main_buckets' => $splitOut,
                'main_carried' => self::m($splittable - $splitTotal),
            ];

            $now = now();
            $a->closed_at = $now;
            $a->save();
            DB::table('period_closings')->insert([
                'user_id' => $user->id, 'period' => $a->period, 'allotment_id' => $a->id,
                'summary' => json_encode($summary), 'closed_at' => $now, 'created_at' => $now, 'updated_at' => $now,
            ]);

            return ['period' => $a->period, 'summary' => $summary];
        });
    }

    public static function unpaidTokenBills(User $user, string $period): array
    {
        return array_values(array_filter(BillFund::bills($user, $period), fn ($b) => $b['pay_method'] === 'token' && ! $b['paid']));
    }

    /** Pemasukan bertanggal periode baru bukan bagian sisa periode lama (#71). */
    private static function newPeriodIncome(User $user, Carbon $nextStart): float
    {
        return round((float) DB::table('transactions')->join('categories', 'categories.id', '=', 'transactions.category_id')
            ->where('transactions.user_id', $user->id)->where('transactions.type', 'income')->whereNull('transactions.reversed_at')
            ->where('categories.excluded_from_income', false)->where('transactions.occurred_on', '>=', $nextStart->toDateString())
            ->sum('transactions.amount'), 2);
    }

    public static function summary(User $user, string $period): array
    {
        $tx = DB::table('transactions')->where('transactions.user_id', $user->id)->where('transactions.period', $period)->whereNull('transactions.reversed_at');
        $income = (float) (clone $tx)->where('transactions.type', 'income')
            ->join('categories', 'categories.id', '=', 'transactions.category_id')->where('categories.excluded_from_income', false)->sum('transactions.amount');
        $spending = DB::table('transactions')->join('categories', 'categories.id', '=', 'transactions.category_id')
            ->where('transactions.user_id', $user->id)->where('transactions.period', $period)->whereNull('transactions.reversed_at')
            ->whereIn('transactions.type', ['token', 'expense'])
            ->groupBy('categories.name')->selectRaw('categories.name as category, sum(transactions.amount) as total')->orderByDesc('total')->get()
            ->map(fn ($r) => ['category' => $r->category, 'total' => self::m((float) $r->total)])->all();
        $spent = array_sum(array_map(fn ($r) => (float) $r['total'], $spending));

        $logs = DB::table('pocket_logs')->where('pocket_logs.user_id', $user->id)->where('pocket_logs.period', $period)
            ->leftJoin('transactions', 'transactions.id', '=', 'pocket_logs.transaction_id')
            ->where(fn ($q) => $q->whereNull('transactions.id')->orWhereNull('transactions.reversed_at'))
            ->select('pocket_logs.*')->get();
        $sum = fn (string $event, ?callable $f = null) => round((float) $logs->filter(fn ($l) => PocketLogVocab::event($l->event) === $event)->filter($f ?? fn () => true)->sum('amount'), 2);
        $flag = fn ($l, string $k) => PocketLogVocab::hasFlag($l->flags, $k);

        $closing = [];
        foreach ($user->pockets()->get() as $p) {
            $open = self::balanceUpTo($user->id, $p->id, $period, false);
            $close = self::balanceUpTo($user->id, $p->id, $period, true);
            $closing[] = ['pocket' => $p->name, 'kind' => $p->kind, 'opening' => self::m($open), 'closing' => self::m($close)];
        }

        $bills = array_map(fn ($b) => ['name' => $b['name'], 'paid' => $b['paid'], 'paid_amount' => $b['paid_amount'], 'pay_method' => $b['pay_method']], BillFund::bills($user, $period));
        $prev = DB::table('period_closings')->where('user_id', $user->id)->where('period', '<', $period)->orderByDesc('period')->first();
        $prevSummary = $prev ? json_decode($prev->summary, true) : null;

        return [
            'period' => $period,
            'income' => self::m($income),
            'spending_total' => self::m($spent),
            'spending_by_category' => $spending,
            'change' => self::m($sum('change')),
            'shortfall_used' => self::m($sum('shortfall_close')),
            'extra_tokens' => (int) (clone $tx)->sum('transactions.extra_tokens'),
            'loans_taken' => self::m($sum('shortfall_close', fn ($l) => $flag($l, 'loan'))),
            'loans_repaid' => self::m($sum('repayment')),
            'loans_outstanding' => self::m((float) collect($user->pockets()->where('kind', 'savings')->get())
                ->sum(fn ($p) => max(0.0, -PocketBalance::of($user->id, $p->id)))),
            'bills' => $bills,
            'pockets' => $closing,
            'comparison' => $prevSummary
                ? ['period' => $prevSummary['period'], 'income' => $prevSummary['income'], 'spending_total' => $prevSummary['spending_total']]
                : null,
        ];
    }

    private static function balanceUpTo(int $userId, int $pocketId, string $period, bool $inclusive): float
    {
        $op = $inclusive ? '<=' : '<';
        $in = DB::table('pocket_logs')->where('user_id', $userId)->where('to_pocket_id', $pocketId)->where('period', $op, $period)->sum('amount');
        $out = DB::table('pocket_logs')->where('user_id', $userId)->where('from_pocket_id', $pocketId)->where('period', $op, $period)->sum('amount');

        return round((float) $in - (float) $out, 2);
    }

    private static function m(float $v): string
    {
        return number_format($v, 2, '.', '');
    }
}
