<?php

namespace App\Services\Bills;

use App\Models\Need;
use App\Models\User;
use App\Services\Ledger\PocketBalance;
use App\Services\Periods\PeriodService;
use Carbon\Carbon;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/** Tagihan biaya tetap periode berjalan, dana tagihan, dan reminder sebelum saldo Utama menembusnya (modul 07). */
class BillFund
{
    /** Tanggal kalender jatuh tempo di dalam periode; tanggal 29–31 jatuh di hari terakhir bulan pendek (#79). */
    public static function dueDate(User $user, string $period, int $dueDay): Carbon
    {
        $startDay = max(1, min(28, (int) ($user->settings?->period_start_day ?? 1)));
        $start = Carbon::createFromFormat('Y-m-d', $period.'-'.str_pad((string) $startDay, 2, '0', STR_PAD_LEFT))->startOfDay();
        $due = $start->copy()->day(min($dueDay, $start->daysInMonth));
        if ($due->lt($start)) {
            $next = $start->copy()->startOfMonth()->addMonthNoOverflow();
            $due = $next->day(min($dueDay, $next->daysInMonth));
        }

        return $due;
    }

    /** Tagihan semua biaya tetap aktif; "dibayar" bila ada transaksi aktif untuk kebutuhan itu di periode ini. */
    public static function bills(User $user, ?string $period = null): array
    {
        $period ??= PeriodService::keyFor($user);
        $needs = $user->needs()->where('type', 'fixed')->whereNull('archived_at')->orderBy('due_day')->orderBy('id')->get();
        $overrides = DB::table('bill_due_overrides')->where('user_id', $user->id)->where('period', $period)->pluck('due_on', 'need_id');
        $paid = DB::table('transactions')->where('user_id', $user->id)->where('period', $period)
            ->whereNull('reversed_at')->whereIn('need_id', $needs->pluck('id'))
            ->whereIn('type', ['expense', 'token'])->orderBy('id')->get()->groupBy('need_id');
        $today = Carbon::today();

        return $needs->map(function (Need $n) use ($user, $period, $overrides, $paid, $today) {
            $override = $overrides[$n->id] ?? null;
            $due = $override ? Carbon::parse($override) : self::dueDate($user, $period, (int) $n->due_day);
            $tx = $paid[$n->id][0] ?? null;

            return [
                'need_id' => $n->id,
                'name' => $n->name,
                'pay_method' => $n->pay_method,
                'due_day' => (int) $n->due_day,
                'due_on' => $due->toDateString(),
                'overridden' => $override !== null,
                'estimate' => $n->estimate !== null ? (string) $n->estimate : null,
                'token_value' => (string) $n->token_value,
                'paid' => $tx !== null,
                'paid_on' => $tx?->occurred_on,
                'paid_amount' => $tx !== null ? number_format((float) $tx->paid, 2, '.', '') : null,
                'days_left' => (int) $today->diffInDays($due, false),
            ];
        })->all();
    }

    /** Dana tagihan: perkiraan semua biaya tetap langsung yang belum dibayar; tanpa perkiraan tidak dihitung (#69). */
    public static function fund(User $user, ?array $bills = null): array
    {
        $bills ??= self::bills($user);
        $open = array_values(array_filter($bills, fn ($b) => $b['pay_method'] === 'direct' && ! $b['paid'] && $b['estimate'] !== null));

        return ['total' => round(array_sum(array_map(fn ($b) => (float) $b['estimate'], $open)), 2), 'bills' => $open];
    }

    /**
     * Dipanggil sebelum tindakan yang mengurangi Dompet Utama sebesar $reduction.
     * Mengembalikan penanda log; melempar 409 berisi reminder bila perlu konfirmasi pemilik (#69, #70).
     */
    public static function guard(User $user, Request $request, float $reduction): array
    {
        if ($reduction <= 0.005) {
            return [];
        }
        $fund = self::fund($user);
        $mainId = $user->pockets()->where('kind', 'main')->value('id');
        $balance = $mainId ? PocketBalance::of($user->id, $mainId) : 0.0;
        $after = round($balance - $reduction, 2);
        if ($fund['total'] <= 0 || $after >= $fund['total'] - 0.005) {
            return [];
        }

        $period = PeriodService::keyFor($user);
        $today = Carbon::today()->toDateString();
        $ids = array_column($fund['bills'], 'need_id');
        $reminded = DB::table('bill_reminders')->where('user_id', $user->id)->where('period', $period)
            ->where('reminded_on', $today)->whereIn('need_id', $ids)->pluck('need_id')->all();
        $fresh = array_values(array_diff($ids, $reminded));

        if ($fresh !== [] && ! $request->boolean('confirm_bill_reminder')) {
            throw new HttpResponseException(response()->json([
                'message' => 'Saldo Dompet Utama akan turun di bawah dana tagihan.',
                'reminder' => [
                    'fund' => number_format($fund['total'], 2, '.', ''),
                    'balance' => number_format($balance, 2, '.', ''),
                    'after' => number_format($after, 2, '.', ''),
                    'bills' => $fund['bills'],
                ],
            ], 409));
        }

        foreach ($fresh as $needId) {
            DB::table('bill_reminders')->insertOrIgnore([
                'user_id' => $user->id, 'need_id' => $needId, 'period' => $period, 'reminded_on' => $today,
                'created_at' => now(), 'updated_at' => now(),
            ]);
        }

        return ['bill_reminder' => true];
    }
}
