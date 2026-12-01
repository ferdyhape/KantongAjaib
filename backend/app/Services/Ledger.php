<?php

namespace App\Services;

use App\Models\PocketLog;

/** Satu pintu untuk menulis log perpindahan uang (append-only). */
class Ledger
{
    public static function record(int $userId, array $attrs): PocketLog
    {
        $user = \App\Models\User::findOrFail($userId);
        $now = now();
        $log = new PocketLog($attrs + ['reference' => null]);
        $log->user_id = $userId;
        $log->period = PeriodService::keyFor($user, $now);
        $log->occurred_at = $now;
        $log->save();

        return $log;
    }
}
