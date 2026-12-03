<?php

namespace App\Services\Periods;

use App\Models\User;
use Carbon\CarbonInterface;

/** Periode berjalan dari tanggal mulai periode (#71): kuncinya YYYY-MM dari tanggal awalnya. */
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
