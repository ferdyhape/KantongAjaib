<?php

namespace App\Http\Controllers;

use App\Services\AkunDefaults;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PocketController extends Controller
{
    /** Saldo selalu dihitung dari log (#8, #52): masuk ke kantong dikurangi keluar dari kantong. */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        AkunDefaults::ensure($user);

        $in = DB::table('pocket_logs')->where('user_id', $user->id)
            ->selectRaw('to_pocket_id as pocket_id, SUM(amount) as total')->whereNotNull('to_pocket_id')->groupBy('to_pocket_id')
            ->pluck('total', 'pocket_id');
        $out = DB::table('pocket_logs')->where('user_id', $user->id)
            ->selectRaw('from_pocket_id as pocket_id, SUM(amount) as total')->whereNotNull('from_pocket_id')->groupBy('from_pocket_id')
            ->pluck('total', 'pocket_id');

        $pockets = $user->pockets()->orderBy('id')->get()->map(function ($pocket) use ($in, $out) {
            $balance = (float) ($in[$pocket->id] ?? 0) - (float) ($out[$pocket->id] ?? 0);

            return $pocket->setAttribute('balance', number_format($balance, 2, '.', ''));
        });

        return response()->json($pockets);
    }
}
