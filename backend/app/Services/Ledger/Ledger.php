<?php

namespace App\Services\Ledger;

use App\Models\PocketLog;
use App\Models\User;
use App\Services\Periods\PeriodService;

/** The single entry point for writing the money-movement log (append-only). */
class Ledger
{
    public static function record(int $userId, array $attrs): PocketLog
    {
        $user = User::findOrFail($userId);
        $now = now();
        $log = new PocketLog($attrs + ['reference' => null]);
        $log->user_id = $userId;
        $log->period = PeriodService::keyFor($user, $now);
        $log->occurred_at = $now;
        $log->save();

        return $log;
    }
}
