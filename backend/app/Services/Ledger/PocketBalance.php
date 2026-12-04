<?php

namespace App\Services\Ledger;

use Illuminate\Support\Facades\DB;

/** Pocket balance is computed from the log (#8, #52): money in minus money out. */
class PocketBalance
{
    public static function of(int $userId, int $pocketId): float
    {
        $in = DB::table('pocket_logs')->where('user_id', $userId)->where('to_pocket_id', $pocketId)->sum('amount');
        $out = DB::table('pocket_logs')->where('user_id', $userId)->where('from_pocket_id', $pocketId)->sum('amount');

        return round((float) $in - (float) $out, 2);
    }
}
