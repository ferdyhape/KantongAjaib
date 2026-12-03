<?php

use App\Models\User;
use Illuminate\Support\Carbon;

/**
 * Golden snapshot API (R1/T1): respons seluruh endpoint GET untuk satu skenario kanonik.
 * Setelah rombak, fixture dibandingkan lewat tabel pemetaan lama→baru, bukan dihapus.
 * Perbarui sengaja dengan: UPDATE_GOLDEN=1 php artisan test --filter=GoldenApiTest
 */
const GOLDEN_FILE = __DIR__.'/../../Fixtures/golden/canonical.json';

it('mempertahankan bentuk dan nilai respons API pada skenario kanonik', function () {
    Carbon::setTestNow(Carbon::parse('2026-12-15 10:00:00', 'Asia/Jakarta'));
    $user = User::factory()->create(['name' => 'Golden', 'email' => 'golden@example.test']);
    $this->actingAs($user);
    [$utama, $sisa, $makan] = jatahSiap($user);

    $this->postJson('/api/transactions', ['type' => 'token', 'need_id' => $makan, 'tokens' => 1, 'paid' => '17000'])->assertCreated();
    $this->postJson('/api/transactions', ['type' => 'token', 'need_id' => $makan, 'tokens' => 1, 'paid' => '20000'])->assertCreated();
    $this->postJson('/api/transactions', [
        'type' => 'token', 'need_id' => $makan, 'tokens' => 1, 'paid' => '22000',
        'sources' => [['pocket_id' => $utama, 'amount' => '2000']],
    ])->assertCreated();
    tagihan('Listrik', '20', '150000');

    $endpoints = [
        '/api/me', '/api/settings', '/api/categories', '/api/pockets', '/api/needs',
        '/api/allotments/current', '/api/transactions', '/api/transactions/hints', '/api/transactions/notes',
        '/api/bills', '/api/loans', '/api/log', '/api/notifications', '/api/notification-prefs',
        '/api/period/close', '/api/period/closings', '/api/reports',
    ];
    $actual = [];
    foreach ($endpoints as $url) {
        $res = $this->getJson($url);
        $actual[$url] = ['status' => $res->status(), 'body' => $res->json()];
    }
    $json = json_encode($actual, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)."\n";

    if (! file_exists(GOLDEN_FILE) || getenv('UPDATE_GOLDEN')) {
        @mkdir(dirname(GOLDEN_FILE), 0777, true);
        file_put_contents(GOLDEN_FILE, $json);
    }
    expect($json)->toBe(file_get_contents(GOLDEN_FILE));

    Carbon::setTestNow();
});
