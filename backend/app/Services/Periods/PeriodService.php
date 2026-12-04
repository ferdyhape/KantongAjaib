<?php

namespace App\Services\Periods;

use App\Models\User;
use Carbon\CarbonInterface;

/** The current period from the period start date (#71): its key is YYYY-MM of its start date. */
class PeriodService
{
    public static function keyFor(User $user, ?CarbonInterface $at = null): string
    {
        $at = $at ?? now();
        $start = (int) ($user->settings?->period_start_day ?? 1);
        $start = max(1, min(28, $start));

        return ($at->day >= $start ? $at->copy() : $at->copy()->subMonthNoOverflow())->format('Y-m');
    }
}
