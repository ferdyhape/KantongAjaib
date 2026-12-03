<?php

use App\Models\User;
use Illuminate\Support\Carbon;

/**
 * Golden snapshot API (R1/T1, T5): GET endpoint responses for the canonical scenario.
 * After the overhaul, fixtures are compared through the old-to-new mapping table, not deleted.
 * Update deliberately with: UPDATE_GOLDEN=1 php artisan test --filter=GoldenApiTest
 */
afterEach(fn () => Carbon::setTestNow());

it('mempertahankan bentuk dan nilai respons API pada skenario kanonik', function () {
    Carbon::setTestNow(Carbon::parse('2026-12-15 10:00:00', 'Asia/Jakarta'));
    $user = User::factory()->create(['name' => 'Golden', 'email' => 'golden@example.test']);
    $this->actingAs($user);
    [$main, $leftover, $meals] = allotmentReady($user);

    $this->postJson('/api/transactions', ['type' => 'token', 'need_id' => $meals, 'tokens' => 1, 'paid' => '17000'])->assertCreated();
    $this->postJson('/api/transactions', ['type' => 'token', 'need_id' => $meals, 'tokens' => 1, 'paid' => '20000'])->assertCreated();
    $this->postJson('/api/transactions', [
        'type' => 'token', 'need_id' => $meals, 'tokens' => 1, 'paid' => '22000',
        'sources' => [['pocket_id' => $main, 'amount' => '2000']],
    ])->assertCreated();
    makeBill('Listrik', '20', '150000');

    assertGolden('canonical', fetchEndpoints([
        '/api/me', '/api/settings', '/api/categories', '/api/pockets', '/api/needs',
        '/api/allotments/current', '/api/transactions', '/api/transactions/hints', '/api/transactions/notes',
        '/api/bills', '/api/loans', '/api/log', '/api/notifications', '/api/notification-prefs',
        '/api/period/close', '/api/period/closings', '/api/reports',
    ]));
});

it('mempertahankan potret periode, CSV, dan laporan setelah Tutup Bulan', function () {
    Carbon::setTestNow(Carbon::parse('2027-01-10 09:00:00', 'Asia/Jakarta'));
    $user = User::factory()->create(['name' => 'Golden', 'email' => 'golden@example.test']);
    $this->actingAs($user);
    [$main, $leftover, $meals] = allotmentReady($user, '1000000.00', 5);
    $this->postJson('/api/transactions', ['type' => 'token', 'need_id' => $meals, 'tokens' => 1, 'paid' => '15000'])->assertCreated();

    Carbon::setTestNow(Carbon::parse('2027-02-02 09:00:00', 'Asia/Jakarta'));
    $this->postJson('/api/period/close', ['main_split' => [['pocket_id' => $leftover, 'amount' => '100000']]])->assertCreated();
    $id = $this->getJson('/api/period/closings')->json('0.id');

    assertGolden('period-closing', fetchEndpoints([
        '/api/period/closings', "/api/period/closings/{$id}", "/api/period/closings/{$id}/csv",
        '/api/pockets', '/api/log', '/api/reports', '/api/notifications',
    ]));
});
