<?php

namespace App\Services\Bills;

use App\Models\Pocket;
use App\Models\User;
use App\Services\Ledger\PocketBalance;

/** Suggested order for covering a shortfall (module 05): Shortfall Pocket, Leftover Pocket, Main Wallet, then a savings loan. */
class ShortfallPlanner
{
    /** @return array{plan: array<int, array>, uncovered: float, options: array<int, array>} */
    public static function plan(User $user, float $shortfall, bool $includeMain): array
    {
        $pockets = $user->pockets()->whereNull('archived_at')->get();
        $balances = [];
        foreach ($pockets as $p) {
            $balances[$p->id] = PocketBalance::of($user->id, $p->id);
        }

        $kinds = $includeMain ? ['shortfall', 'leftover', 'main'] : ['shortfall', 'leftover'];
        $row = fn (Pocket $p, float $amount) => [
            'pocket_id' => $p->id,
            'name' => $p->name,
            'kind' => $p->kind,
            'amount' => number_format($amount, 2, '.', ''),
            'available' => number_format($balances[$p->id], 2, '.', ''),
        ];

        $remaining = round($shortfall, 2);
        $plan = [];
        foreach ($kinds as $kind) {
            foreach ($pockets->where('kind', $kind) as $p) {
                $take = min($remaining, max(0.0, $balances[$p->id]));
                if ($take > 0) {
                    $plan[] = $row($p, $take);
                    $remaining = round($remaining - $take, 2);
                }
            }
        }

        if ($remaining > 0) {
            $savings = $pockets->where('kind', 'savings');
            $loan = $savings->firstWhere('is_default_loan', true)
                ?? $savings->sortByDesc(fn (Pocket $p) => $balances[$p->id])->first();
            if ($loan) {
                $plan[] = $row($loan, $remaining);
                $remaining = 0.0;
            }
        }

        $options = $pockets->filter(fn (Pocket $p) => in_array($p->kind, $includeMain ? ['shortfall', 'leftover', 'main', 'savings'] : ['shortfall', 'leftover', 'savings'], true))
            ->map(fn (Pocket $p) => $row($p, 0))->values()->all();

        return ['plan' => $plan, 'uncovered' => $remaining, 'options' => $options];
    }
}
