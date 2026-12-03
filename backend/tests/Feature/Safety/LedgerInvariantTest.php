<?php

use App\Models\User;
use App\Services\Ledger\PocketBalance;
use Illuminate\Support\Facades\DB;

/**
 * Jaring pengaman rombak (R1/T2, T4): uang tidak boleh berubah satu sen pun, dan log tetap append-only.
 * Uji ini harus hijau sebelum dan sesudah tiap fase rombak.
 */
function ledgerSnapshot(User $user): array
{
    $logs = DB::table('pocket_logs')->where('user_id', $user->id);
    $inflow = (float) (clone $logs)->whereNull('from_pocket_id')->whereNotNull('to_pocket_id')->sum('amount');
    $outflow = (float) (clone $logs)->whereNull('to_pocket_id')->whereNotNull('from_pocket_id')->sum('amount');
    $balances = collect(test()->getJson('/api/pockets')->json())->mapWithKeys(fn ($p) => [$p['id'] => $p['balance']]);

    return [
        'rows' => (clone $logs)->count(),
        'inflow' => $inflow,
        'outflow' => $outflow,
        'balances' => $balances->all(),
        'total' => round($balances->sum(fn ($b) => (float) $b), 2),
    ];
}

it('menjaga invarian ledger setelah serangkaian transaksi', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    [$main, $leftover, $meals, $pocket] = allotmentReady($user);

    $this->postJson('/api/transactions', ['type' => 'token', 'need_id' => $meals, 'tokens' => 1, 'paid' => '17000'])->assertCreated();
    $this->postJson('/api/transactions', ['type' => 'token', 'need_id' => $meals, 'tokens' => 1, 'paid' => '20000'])->assertCreated();
    $this->postJson('/api/transactions', [
        'type' => 'token', 'need_id' => $meals, 'tokens' => 1, 'paid' => '22000',
        'sources' => [['pocket_id' => $main, 'amount' => '2000']],
    ])->assertCreated();

    $snap = ledgerSnapshot($user);

    // Uang di sistem = uang masuk dari luar dikurangi uang keluar ke luar; perpindahan internal saling meniadakan.
    expect($snap['total'])->toBe(round($snap['inflow'] - $snap['outflow'], 2));

    // Setiap saldo di API sama dengan hitungan langsung dari log.
    foreach ($snap['balances'] as $id => $balance) {
        expect((float) $balance)->toBe(PocketBalance::of($user->id, (int) $id));
    }

    // Tidak ada log tanpa asal dan tujuan, dan tidak ada jumlah nol atau negatif.
    expect(DB::table('pocket_logs')->whereNull('from_pocket_id')->whereNull('to_pocket_id')->count())->toBe(0)
        ->and(DB::table('pocket_logs')->where('amount', '<=', 0)->count())->toBe(0);
});

it('menolak mengubah atau menghapus log, dan trigger append-only tetap terpasang', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    allotmentReady($user);
    expect(DB::table('pocket_logs')->count())->toBeGreaterThan(0);

    expect(fn () => DB::table('pocket_logs')->update(['amount' => '1.00']))->toThrow(Exception::class);
    expect(fn () => DB::table('pocket_logs')->delete())->toThrow(Exception::class);

    $names = DB::getDriverName() === 'sqlite'
        ? DB::table('sqlite_master')->where('type', 'trigger')->where('tbl_name', 'pocket_logs')->pluck('name')
        : DB::table('information_schema.triggers')->where('event_object_table', 'pocket_logs')->pluck('trigger_name');
    expect($names->sort()->values()->all())->toBe(['pocket_logs_no_delete', 'pocket_logs_no_update']);
});
