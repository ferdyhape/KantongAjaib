<?php

namespace App\Services\Notifications;

use App\Models\Notification;
use App\Models\User;
use App\Services\Bills\BillFund;
use App\Services\Ledger\PocketBalance;
use App\Services\Ledger\PocketLogVocab;
use App\Services\Periods\PeriodService;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

/** Computes notification triggers on the server; informational only, never changes financial data (PRD 09). */
class NotificationEngine
{
    /** Pengaturan efektif satu jenis: [mode, penting, jam, persen]. Urutan: jenis > grup > bawaan. */
    public static function config(User $user): array
    {
        $groups = DB::table('notification_groups')->get()->keyBy('key');
        $types = DB::table('notification_types')->orderBy('sort_order')->get();
        $prefs = DB::table('notification_prefs')->where('user_id', $user->id)->get()->groupBy('scope')->map(fn ($g) => $g->keyBy('key'));
        $defaultHour = $user->settings?->default_send_hour;

        $out = [];
        foreach ($types as $t) {
            $tp = $prefs['type'][$t->key] ?? null;
            $gp = $prefs['group'][$t->group_key] ?? null;
            $out[$t->key] = [
                'type' => $t,
                'mode' => $tp?->mode ?? $gp?->mode ?? $t->default_mode ?? $groups[$t->group_key]->default_mode,
                'important' => $tp?->important !== null ? (bool) $tp->important : (bool) $t->default_important,
                'hour' => $tp?->send_hour ?? $defaultHour ?? 8,
                'percent' => $tp?->percent ?? $t->default_percent,
            ];
        }

        return $out;
    }

    public static function today(User $user, ?Carbon $now = null): Carbon
    {
        $now ??= now();
        $tz = $user->settings?->timezone;

        return $tz ? $now->copy()->setTimezone($tz)->startOfDay() : $now->copy()->startOfDay();
    }

    /** Creates a new notification (idempotent through the dedup key). Returns the number created. */
    public static function evaluate(User $user, ?Carbon $now = null): int
    {
        $now ??= now();
        $today = self::today($user, $now);
        $cfg = self::config($user);
        $period = PeriodService::keyFor($user, $today);
        $created = 0;

        $emit = function (string $type, string $key, array $params, ?string $link = null, ?float $amount = null) use ($user, $cfg, $period, &$created) {
            $c = $cfg[$type];
            if ($c['mode'] === 'off') {
                return;
            }
            $n = Notification::where(['user_id' => $user->id, 'dedupe_key' => $type.':'.$key])->first();
            if ($n) {
                return;
            }
            $n = new Notification(['type_key' => $type, 'dedupe_key' => $type.':'.$key, 'period' => $period, 'params' => $params,
                'title' => NotificationText::render($type, $params, 'title', 'en'), 'body' => NotificationText::render($type, $params, 'body', 'en'),
                'link' => $link, 'amount' => $amount, 'mode' => $c['mode'] === 'email' ? 'email' : 'app', 'important' => $c['important']]);
            $n->user_id = $user->id;
            $n->save();
            $created++;
        };

        $periodStart = self::periodStart($user, $period);
        $periodEnd = $periodStart->copy()->addMonthNoOverflow()->subDay();

        // Loans: at the start of the period and every 7 days while anything is unpaid.
        $owed = 0.0;
        foreach ($user->pockets()->where('kind', 'savings')->whereNull('archived_at')->get() as $p) {
            $b = PocketBalance::of($user->id, $p->id);
            if ($b < 0) {
                $owed += -$b;
            }
        }
        if ($owed > 0) {
            $week = intdiv(max(0, (int) $periodStart->diffInDays($today, false)), 7);
            $emit('loan_outstanding', "$period:w$week", ['owed' => $owed], '/savings?repay=1', $owed);
        }

        // Token and Shortfall Pocket, per need.
        $allotted = DB::table('allotment_items')->join('allotments', 'allotments.id', '=', 'allotment_items.allotment_id')
            ->where('allotments.user_id', $user->id)->where('allotments.period', $period)->where('allotments.status', 'approved')
            ->whereNotNull('allotment_items.need_id')->groupBy('allotment_items.need_id')
            ->selectRaw('allotment_items.need_id as need_id, sum(allotment_items.amount) as amount')->pluck('amount', 'need_id');
        foreach ($user->needs()->whereNull('archived_at')->get() as $need) {
            $pocket = $need->pocket;
            $total = (float) ($allotted[$need->id] ?? 0);
            if (! $pocket || $total <= 0) {
                continue;
            }
            $bal = PocketBalance::of($user->id, $pocket->id);
            $shortfall = (bool) $need->is_shortfall;
            $link = "/needs/{$need->id}";
            $none = $shortfall ? 'shortfall_pocket_depleted' : 'token_depleted';
            $few = $shortfall ? 'shortfall_pocket_low' : 'token_low';
            if ($bal <= 0.005) {
                $emit($none, "{$need->id}:$period", ['name' => $need->name], $link);

                continue;
            }
            $tv = (float) $need->token_value;
            $low = match ($need->threshold_unit) {
                'token' => $tv > 0 && $bal / $tv <= (float) $need->threshold_value,
                'amount' => $bal <= (float) $need->threshold_value,
                default => $bal / $total * 100 <= (float) ($cfg[$few]['percent'] ?? 20),
            };
            if ($low) {
                $emit($few, "{$need->id}:$period", ['name' => $need->name, 'balance' => $bal], $link, $bal);
            }
        }

        // Leftover Pocket piling up, Leftover covering the Shortfall, low Main Wallet balance.
        $leftover = $user->pockets()->where('kind', 'leftover')->first();
        $threshold = (float) ($user->settings?->leftover_threshold ?? 0);
        if ($leftover && $threshold > 0 && ($sb = PocketBalance::of($user->id, $leftover->id)) > $threshold) {
            $emit('leftover_accumulating', $period, ['balance' => $sb, 'threshold' => $threshold], '/pockets/leftover', $sb);
        }
        if ($leftover) {
            $logs = DB::table('pocket_logs')->where('user_id', $user->id)->whereIn('event', PocketLogVocab::eventSpellings('shortfall_close'))
                ->where('from_pocket_id', $leftover->id)->where('occurred_at', '>=', $now->copy()->subDays(3))->get();
            foreach ($logs as $l) {
                $emit('leftover_covering_shortfall', (string) $l->id, ['amount' => (float) $l->amount] + ($l->reference ? ['reference' => $l->reference] : ['body_variant' => 'no_reference']), $l->transaction_id ? "/history/{$l->transaction_id}" : '/pockets/leftover', (float) $l->amount);
            }
        }
        $estimate = (float) ($user->settings?->salary_estimate ?? 0);
        $main = $user->pockets()->where('kind', 'main')->first();
        if ($main && $estimate > 0) {
            $ub = PocketBalance::of($user->id, $main->id);
            if ($ub < $estimate * ((float) ($cfg['main_balance_low']['percent'] ?? 10)) / 100) {
                $emit('main_balance_low', $period, ['balance' => $ub], '/pockets/main', $ub);
            }
        }

        // Fixed costs: D-3 through D-0, then D+1 if unpaid.
        foreach (BillFund::bills($user, $period) as $b) {
            if ($b['paid']) {
                continue;
            }
            $days = (int) $today->diffInDays(Carbon::parse($b['due_on']), false);
            $band = $days >= 1 && $days <= 3 ? 'h3' : ($days === 0 ? 'h0' : ($days === -1 ? 'h+1' : null));
            if ($band) {
                $title = $days > 0 ? [] : ['title_variant' => $days === 0 ? 'today' : 'overdue'];
                $est = $b['estimate'] !== null ? (float) $b['estimate'] : null;
                $params = ['name' => $b['name'], 'days' => $days] + $title + ($est ? ['estimate' => $est] : ['body_variant' => 'unpaid']);
                $emit('bill_due', "{$b['need_id']}:$period:$band", $params, '/bills?pay='.$b['need_id'], $est);
            }
        }

        // Jadwal.
        $closed = fn (string $p) => DB::table('period_closings')->where('user_id', $user->id)->where('period', $p)->exists();
        if ($today->gte($periodEnd) && ! $closed($period)) {
            $emit('period_close_due', $period, ['period' => $period], '/period-close');
        }
        $prev = $periodStart->copy()->subMonthNoOverflow()->format('Y-m');
        $hasAllot = DB::table('allotments')->where('user_id', $user->id)->where('period', $period)->where('status', 'approved')->exists();
        if (! $hasAllot && $closed($prev)) {
            $emit('allotment_missing', $period, ['period' => $period], '/allotment');
        }
        $salaryDay = $user->settings?->salary_day;
        if ($salaryDay && $today->day === min((int) $salaryDay, $today->daysInMonth)) {
            $emit('salary_reminder', $today->toDateString(), [], '/?record=1', $estimate ?: null);
        }

        return $created;
    }

    public static function periodStart(User $user, string $period): Carbon
    {
        $d = max(1, min(28, (int) ($user->settings?->period_start_day ?? 1)));

        return Carbon::createFromFormat('Y-m-d', $period.'-'.str_pad((string) $d, 2, '0', STR_PAD_LEFT))->startOfDay();
    }
}
