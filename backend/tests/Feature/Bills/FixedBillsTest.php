<?php

use App\Models\User;
use App\Services\Bills\BillFund;

it('menempatkan tanggal jatuh tempo di dalam periode dan menggeser tanggal 31 ke akhir bulan', function () {
    $user = User::factory()->create();
    $user->settings()->create(['period_start_day' => 25]);

    expect(BillFund::dueDate($user, '2027-01', 5)->toDateString())->toBe('2027-02-05')
        ->and(BillFund::dueDate($user, '2027-01', 28)->toDateString())->toBe('2027-01-28')
        ->and(BillFund::dueDate($user, '2027-01', 31)->toDateString())->toBe('2027-01-31')
        ->and(BillFund::dueDate($user, '2027-02', 29)->toDateString())->toBe('2027-02-28');
});

it('menghitung dana tagihan dari perkiraan biaya tetap langsung yang belum dibayar', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    fundMain($user, '5000000.00');
    $rent = makeBill('Kos', '5', '1500000');
    makeBill('Listrik', '20', null);
    makeBill('Internet', '10', '300000', 'token');

    $res = $this->getJson('/api/bills')->assertOk()->json();
    expect($res['bills'])->toHaveCount(3)->and($res['fund'])->toBe('1500000.00');

    $this->postJson('/api/transactions', ['type' => 'expense', 'need_id' => $rent, 'amount' => '1450000'])->assertCreated();
    $after = $this->getJson('/api/bills')->json();
    expect($after['fund'])->toBe('0.00')
        ->and(collect($after['bills'])->firstWhere('need_id', $rent)['paid'])->toBeTrue()
        ->and(collect($after['bills'])->firstWhere('need_id', $rent)['paid_amount'])->toBe('1450000.00');
});

it('menandai tagihan lewat token sebagai dibayar setelah token dipakai dan membatalkannya kembali', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    fundMain($user, '2000000.00');
    $net = makeBill('Internet', '10', '300000', 'token');
    $a = $this->postJson('/api/allotments', ['source' => 'blank'])->json('allotment');
    $this->postJson("/api/allotments/{$a['id']}/items", ['need_id' => $net, 'tokens' => 1])->assertOk();
    $this->postJson("/api/allotments/{$a['id']}/approve")->assertOk();

    $tx = $this->postJson('/api/transactions', ['type' => 'token', 'need_id' => $net, 'tokens' => 1, 'paid' => '300000'])->assertCreated()->json();
    expect($this->getJson('/api/bills')->json('bills.0.paid'))->toBeTrue();
    $this->postJson("/api/transactions/{$tx['id']}/reverse")->assertOk();
    expect($this->getJson('/api/bills')->json('bills.0.paid'))->toBeFalse();
});

it('mengubah jatuh tempo untuk satu periode tanpa mengubah data master', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    $rent = makeBill('Kos', '5', '1500000');
    $date = now()->addDays(2)->toDateString();

    $row = $this->putJson("/api/bills/{$rent}/due", ['due_on' => $date])->assertOk()->json('bills.0');
    expect($row['due_on'])->toBe($date)->and($row['overridden'])->toBeTrue();
    expect($this->getJson('/api/needs')->json('0.due_day'))->toBe(5);

    $row = $this->putJson("/api/bills/{$rent}/due", ['due_on' => null])->assertOk()->json('bills.0');
    expect($row['overridden'])->toBeFalse();
});

it('memunculkan reminder sebelum saldo Utama di bawah dana tagihan, sekali per hari, dan menandai log', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    [$main] = fundMain($user, '2000000.00');
    $rent = makeBill('Kos', '5', '1500000');
    $saving = $this->postJson('/api/pockets', ['name' => 'Dana Darurat'])->json('id');
    $move = ['from_pocket_id' => $main, 'to_pocket_id' => $saving, 'amount' => '600000'];

    $res = $this->postJson('/api/transfers', $move)->assertStatus(409)->json();
    expect($res['reminder']['fund'])->toBe('1500000.00')->and($res['reminder']['after'])->toBe('1400000.00')
        ->and($res['reminder']['bills'][0]['name'])->toBe('Kos');
    expect(balanceOf($saving))->toBe('0.00');

    $this->postJson('/api/transfers', $move + ['confirm_bill_reminder' => true])->assertCreated();
    expect(balanceOf($saving))->toBe('600000.00');

    $second = $this->postJson('/api/transfers', ['amount' => '100000'] + $move)->assertCreated()->json();
    expect($second['flags']['bill_reminder'])->toBeTrue();

    $this->postJson('/api/transactions', ['type' => 'expense', 'need_id' => $rent, 'amount' => '1200000'])->assertCreated();
});

it('tidak mengingatkan bila saldo setelah tindakan masih cukup untuk dana tagihan', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    [$main] = fundMain($user, '3000000.00');
    makeBill('Kos', '5', '1500000');
    $saving = $this->postJson('/api/pockets', ['name' => 'Dana Darurat'])->json('id');

    $this->postJson('/api/transfers', ['from_pocket_id' => $main, 'to_pocket_id' => $saving, 'amount' => '1500000'])->assertCreated();
});

it('mengingatkan saat Other Keluar dan saat persetujuan jatah menembus dana tagihan', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    fundMain($user, '1550000.00');
    makeBill('Kos', '5', '1500000');
    $meals = makeNeed('Makan harian', '20000');

    $a = $this->postJson('/api/allotments', ['source' => 'blank'])->json('allotment');
    $this->postJson("/api/allotments/{$a['id']}/items", ['need_id' => $meals, 'tokens' => 5])->assertOk();
    $this->postJson("/api/allotments/{$a['id']}/approve")->assertStatus(409);

    $other = ['type' => 'expense', 'amount' => '600000', 'note' => 'Hadiah'];
    $this->postJson('/api/transactions', $other)->assertStatus(409);
    $this->postJson('/api/transactions', $other + ['confirm_bill_reminder' => true])->assertCreated();
});
