<?php

use App\Models\Pocket;
use App\Models\User;
use App\Services\Accounts\AccountDefaults;
use App\Services\Bills\ShortfallPlanner;
use App\Services\Ledger\Ledger;
use App\Services\Ledger\PocketBalance;
use App\Services\Periods\PeriodService;
use Illuminate\Support\Carbon;

afterEach(fn () => Carbon::setTestNow());

function userWithStartDay(?int $day): User
{
    $user = User::factory()->create();
    if ($day !== null) {
        $user->settings()->updateOrCreate([], ['period_start_day' => $day]);
        $user->unsetRelation('settings');
    }

    return $user;
}

it('PeriodService: kunci periode mengikuti tanggal mulai periode', function (?int $startDay, string $at, string $expected) {
    expect(PeriodService::keyFor(userWithStartDay($startDay), Carbon::parse($at)))->toBe($expected);
})->with([
    'default tanggal 1' => [null, '2026-12-15', '2026-12'],
    'sebelum tanggal mulai' => [15, '2026-12-14', '2026-11'],
    'tepat tanggal mulai' => [15, '2026-12-15', '2026-12'],
    'lintas tahun' => [25, '2027-01-10', '2026-12'],
    'tanggal 31 dibatasi 28' => [31, '2026-12-29', '2026-12'],
    'tanggal 0 dibatasi 1' => [0, '2026-12-01', '2026-12'],
    'akhir Maret tanpa overflow' => [28, '2027-03-27', '2027-02'],
]);

it('PocketBalance: saldo = masuk - keluar dan terpisah per akun', function () {
    $a = User::factory()->create();
    $b = User::factory()->create();
    AccountDefaults::ensure($a);
    AccountDefaults::ensure($b);
    $mainA = $a->pockets()->where('kind', 'main')->first();
    $leftoverA = $a->pockets()->where('kind', 'leftover')->first();
    $mainB = $b->pockets()->where('kind', 'main')->first();

    expect(PocketBalance::of($a->id, $mainA->id))->toBe(0.0);

    Ledger::record($a->id, ['reason' => 'uji', 'event' => 'masuk', 'to_pocket_id' => $mainA->id, 'amount' => '100000.50']);
    Ledger::record($a->id, ['reason' => 'uji', 'event' => 'pindah', 'from_pocket_id' => $mainA->id, 'to_pocket_id' => $leftoverA->id, 'amount' => '40000.25']);
    Ledger::record($b->id, ['reason' => 'uji', 'event' => 'masuk', 'to_pocket_id' => $mainB->id, 'amount' => '999']);

    expect(PocketBalance::of($a->id, $mainA->id))->toBe(60000.25)
        ->and(PocketBalance::of($a->id, $leftoverA->id))->toBe(40000.25)
        ->and(PocketBalance::of($b->id, $mainB->id))->toBe(999.0)
        ->and(PocketBalance::of($a->id, $mainB->id))->toBe(0.0);
});

it('Ledger: mengisi periode dan waktu sesuai pengaturan akun dan jam saat ini', function () {
    Carbon::setTestNow(Carbon::parse('2026-12-10 09:30:00', 'Asia/Jakarta'));
    $user = userWithStartDay(15);
    AccountDefaults::ensure($user);
    $main = $user->pockets()->where('kind', 'main')->first();

    $log = Ledger::record($user->id, ['reason' => 'uji', 'event' => 'masuk', 'to_pocket_id' => $main->id, 'amount' => '1000']);

    expect($log->period)->toBe('2026-11')
        ->and($log->user_id)->toBe($user->id)
        ->and($log->occurred_at->toDateTimeString())->toBe(now()->toDateTimeString());
});

it('ShortfallPlanner: urut Tekor, Sisa, Utama lalu pinjaman tabungan', function () {
    $user = User::factory()->create();
    AccountDefaults::ensure($user);
    $main = $user->pockets()->where('kind', 'main')->first();
    $leftover = $user->pockets()->where('kind', 'leftover')->first();
    $shortfall = $user->pockets()->save(new Pocket(['kind' => 'shortfall', 'name' => 'Tekor Uji']));
    $savings = $user->pockets()->save(new Pocket(['kind' => 'savings', 'name' => 'Dana Uji']));
    foreach ([[$shortfall, '30000'], [$leftover, '50000'], [$main, '100000'], [$savings, '500000']] as [$p, $amt]) {
        Ledger::record($user->id, ['reason' => 'uji', 'event' => 'masuk', 'to_pocket_id' => $p->id, 'amount' => $amt]);
    }

    $withMain = ShortfallPlanner::plan($user, 150000, true);
    expect(collect($withMain['plan'])->pluck('pocket_id')->all())->toBe([$shortfall->id, $leftover->id, $main->id])
        ->and(collect($withMain['plan'])->pluck('amount')->all())->toBe(['30000.00', '50000.00', '70000.00'])
        ->and((float) $withMain['uncovered'])->toBe(0.0);

    $noMain = ShortfallPlanner::plan($user, 150000, false);
    expect(collect($noMain['plan'])->pluck('pocket_id')->all())->toBe([$shortfall->id, $leftover->id, $savings->id])
        ->and(collect($noMain['plan'])->last()['amount'])->toBe('70000.00');
});
