<?php

use App\Models\User;
use Illuminate\Support\Carbon;

afterEach(fn () => Carbon::setTestNow());

it('menghitung laporan per kebutuhan, selisih, dan saldo tanpa mengubah data', function () {
    Carbon::setTestNow('2027-01-10 09:00:00');
    $user = User::factory()->create();
    $this->actingAs($user);
    [$main, $leftover, $meals] = allotmentReady($user, '1000000.00', 5);
    $this->postJson('/api/transactions', ['type' => 'token', 'need_id' => $meals, 'tokens' => 1, 'paid' => '15000'])->assertCreated();
    $logs = $this->getJson('/api/log')->json();

    $r = $this->getJson('/api/reports')->assertOk()->json();
    $cell = collect($r['needs'])->firstWhere('need_id', $meals)['cells'][0];

    expect($r['periods'])->toHaveCount(1)->and($r['periods'][0]['status'])->toBe('open')
        ->and($cell['allotment_tokens'])->toBe(5)->and($cell['used_tokens'])->toBe(1)
        ->and($cell['change'])->toBe('5000.00')->and($cell['shortfall'])->toBe('0.00')
        ->and($cell['verdict'])->toBe('under_budget')
        ->and($r['totals'][0]['net'])->toBe('5000.00')
        ->and($r['balances'][0]['leftover'])->toBe('5000.00');
    expect($this->getJson('/api/log')->json())->toEqual($logs);
});

it('menaruh catatan susulan di periode pencatatan atau tanggal kejadian sesuai pilihan', function () {
    Carbon::setTestNow('2027-01-10 09:00:00');
    $user = User::factory()->create();
    $this->actingAs($user);
    [, , $meals] = allotmentReady($user, '1000000.00', 5);

    Carbon::setTestNow('2027-02-02 09:00:00');
    $this->postJson('/api/transactions', ['type' => 'token', 'need_id' => $meals, 'tokens' => 1, 'paid' => '15000', 'occurred_on' => '2027-01-28'])->assertCreated();

    $rec = $this->getJson('/api/reports')->assertOk()->json();
    expect(array_column($rec['periods'], 'period'))->toBe(['2027-01', '2027-02']);
    $cells = collect($rec['needs'])->firstWhere('need_id', $meals)['cells'];
    expect($cells[0]['used_tokens'])->toBe(0)
        ->and($cells[1]['used_tokens'])->toBe(1)->and($cells[1]['backdated_count'])->toBe(1);

    $ev = $this->getJson('/api/reports?basis=event')->assertOk()->json();
    $cells = collect($ev['needs'])->firstWhere('need_id', $meals)['cells'];
    expect($cells[0]['used_tokens'])->toBe(1)->and($cells[0]['backdated_count'])->toBe(1)
        ->and($cells[1]['used_tokens'])->toBe(0);

    $one = $this->getJson('/api/reports?from=2027-02&to=2027-02')->assertOk()->json();
    expect($one['periods'])->toHaveCount(1)->and($one['available_periods'])->toHaveCount(2);
    $this->getJson('/api/reports?basis=salah')->assertStatus(422);
});

it('melayani transaksi berpaginasi hanya bila page diberikan', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $this->getJson('/api/transactions?page=1')->assertOk()->assertJsonStructure(['data', 'current_page', 'last_page']);
    $this->getJson('/api/transactions')->assertOk()->assertJsonMissingPath('current_page');
});

it('menyaring riwayat berpaginasi menurut jenis, bulan, dan kata kunci', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    $make = fn (array $a) => $user->transactions()->create($a + ['amount' => 1000, 'paid' => 1000, 'period' => '2026-11']);
    $make(['type' => 'expense', 'title' => 'Beli kopi', 'occurred_on' => '2026-11-03']);
    $make(['type' => 'income', 'title' => 'Gaji', 'occurred_on' => '2026-10-25']);

    $this->getJson('/api/transactions?page=1&type=income')->assertOk()->assertJsonCount(1, 'data');
    $this->getJson('/api/transactions?page=1&month=2026-11')->assertOk()->assertJsonCount(1, 'data');
    $this->getJson('/api/transactions?page=1&q=kopi')->assertOk()->assertJsonCount(1, 'data');
    $this->getJson('/api/transactions?page=1&month=bukan')->assertStatus(422);
});
