<?php

namespace App\Services\Ledger;

use Illuminate\Support\Facades\DB;

/** Saldo kantong dihitung dari log (#8, #52): masuk dikurangi keluar. */
class PocketBalance
{
    public static function of(int $userId, int $pocketId): float
    {
        $in = DB::table('pocket_logs')->where('user_id', $userId)->where('to_pocket_id', $pocketId)->sum('amount');
        $out = DB::table('pocket_logs')->where('user_id', $userId)->where('from_pocket_id', $pocketId)->sum('amount');

        return round((float) $in - (float) $out, 2);
    }
}
