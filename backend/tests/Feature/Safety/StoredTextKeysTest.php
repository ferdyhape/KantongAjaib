<?php

use App\Models\User;
use App\Services\Accounts\AccountDefaults;
use App\Services\Notifications\NotificationText;
use App\Support\Errors\ApiErrorRenderer;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;

/** R4: error codes, log reason keys, and notification parameters are the contract; text is only a fallback or rendered on the display side. */
function backendErrorCodes(): array
{
    $codes = [];
    foreach (new RecursiveIteratorIterator(new RecursiveDirectoryIterator(base_path('app'))) as $file) {
        if ($file->getExtension() !== 'php') {
            continue;
        }
        preg_match_all("/(?:ValidationError::make\([^,]+,\s*|new ApiException\(\s*\d+,\s*)'([a-z_]+\.[a-z_]+)'/", file_get_contents($file->getPathname()), $m);
        $codes = array_merge($codes, $m[1]);
    }

    return array_values(array_unique($codes));
}

it('setiap kode galat di kode backend terdaftar di katalog Inggris dan sebaliknya', function () {
    $catalog = array_keys(Arr::dot(require base_path('lang/en/errors.php')));
    $used = array_values(array_unique([...backendErrorCodes(), ...ApiErrorRenderer::CODES]));

    expect($used)->not->toBeEmpty()
        ->and(array_values(array_diff($used, $catalog)))->toBe([], 'kode dipakai tapi tidak ada di katalog')
        ->and(array_values(array_diff($catalog, $used)))->toBe([], 'kode di katalog tidak dipakai');
});

it('setiap kode galat ada di tiga tempat: lang/id, katalog frontend id.json, dan en.json', function () {
    $catalog = array_keys(Arr::dot(require base_path('lang/en/errors.php')));
    $idCatalog = array_keys(Arr::dot(require base_path('lang/id/errors.php')));
    expect($idCatalog)->toEqualCanonicalizing($catalog);

    foreach (['id', 'en'] as $locale) {
        $file = base_path("../frontend/src/i18n/locales/{$locale}.json");
        if (! file_exists($file)) {
            $this->markTestSkipped('frontend tidak tersedia');
        }
        $front = Arr::dot(json_decode(file_get_contents($file), true)['errors']);
        expect(array_values(array_diff($catalog, array_keys($front))))->toBe([], "kode belum ada di frontend {$locale}.json");
    }
});

it('galat validasi memuat message Inggris, code, params, dan errors', function () {
    $user = User::factory()->create();
    $user->settings()->create(['locale' => 'en']);
    $this->actingAs($user);
    fundMain($user, '100000.00');
    $meals = makeNeed('Makan', '20000', 'Food');
    $a = $this->postJson('/api/allotments', ['source' => 'blank'])->json('allotment');
    $this->postJson("/api/allotments/{$a['id']}/items", ['need_id' => $meals, 'tokens' => 8])->assertOk();

    $this->postJson("/api/allotments/{$a['id']}/approve")->assertUnprocessable()
        ->assertJsonPath('code', 'allotment.exceeds_main_balance')
        ->assertJsonPath('message', 'Allotment total Rp 160,000 exceeds Main Wallet balance Rp 100,000, over by Rp 60,000.')
        ->assertJsonPath('params.balance', 100000)
        ->assertJsonStructure(['errors' => ['items']]);
});

it('setiap kunci alasan log punya teks bawaan Inggris', function () {
    $reasons = (require base_path('lang/en/log.php'))['reasons'];
    expect($reasons)->toHaveKeys(['opening_balance', 'allotment_added', 'allotment_approved', 'allotment_reduced', 'use_token', 'change', 'shortfall_close', 'bill', 'category', 'savings_deposit', 'move', 'loan_repayment', 'period_close', 'reversal']);
});

it('pembatalan transaksi menyimpan kunci reversal beserta kunci asalnya', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    fundMain($user, '500000.00');
    $id = $this->postJson('/api/transactions', ['type' => 'expense', 'amount' => '10000', 'note' => 'salah'])->assertCreated()->json('id');
    $this->postJson("/api/transactions/{$id}/reverse")->assertOk();

    $row = DB::table('pocket_logs')->where('reason_key', 'reversal')->first();
    $params = json_decode((string) $row?->reason_params, true);
    expect($row)->not->toBeNull()->and($params['original_key'])->toBe('category');
});

it('trigger append-only tetap menolak ubah dan hapus pada baris berkunci maupun lama', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    fundMain($user, '500000.00');
    $this->postJson('/api/transactions', ['type' => 'expense', 'amount' => '10000', 'note' => 'x'])->assertCreated();
    DB::table('pocket_logs')->insert([
        'user_id' => $user->id, 'event' => 'expense', 'amount' => '1.00', 'reason' => 'Legacy lama', 'period' => now()->format('Y-m'),
        'occurred_at' => now(), 'created_at' => now(),
    ]);

    foreach ([DB::table('pocket_logs')->whereNotNull('reason_key')->first(), DB::table('pocket_logs')->where('reason', 'Legacy lama')->first()] as $row) {
        expect(fn () => DB::table('pocket_logs')->where('id', $row->id)->update(['reason' => 'ubah']))->toThrow(Exception::class)
            ->and(fn () => DB::table('pocket_logs')->where('id', $row->id)->delete())->toThrow(Exception::class);
    }
});

it('migrasi R4 idempoten: dijalankan ulang tidak mengubah apa pun dan trigger tetap ada', function () {
    $user = User::factory()->create();
    DB::table('notifications')->insert([
        'user_id' => $user->id, 'type_key' => 'token_depleted', 'dedupe_key' => 'token_depleted:1:2027-01', 'period' => '2027-01',
        'title' => 'Token Makan habis', 'body' => 'Jatah periode ini sudah terpakai semua.', 'created_at' => now(), 'updated_at' => now(),
    ]);
    DB::table('notifications')->insert([
        'user_id' => $user->id, 'type_key' => 'token_depleted', 'dedupe_key' => 'token_depleted:2:2027-01', 'period' => '2027-01',
        'title' => 'Teks yang diedit tangan', 'body' => 'Tidak cocok dengan pola.', 'created_at' => now(), 'updated_at' => now(),
    ]);

    $migration = require database_path('migrations/2026_12_05_100000_add_reason_key_and_notification_params.php');
    $migration->up();
    $first = DB::table('notifications')->orderBy('id')->pluck('params')->all();
    $migration->up();
    $second = DB::table('notifications')->orderBy('id')->pluck('params')->all();

    expect($first)->toBe($second)->and(json_decode($first[0], true))->toBe(['name' => 'Makan'])->and($first[1])->toBeNull()
        ->and(DB::table('sqlite_master')->where('type', 'trigger')->whereIn('name', ['pocket_logs_no_update', 'pocket_logs_no_delete'])->count())->toBe(2);
});

it('notifikasi berparameter dirender dari lang, baris lama memakai teks tersimpan', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    DB::table('notifications')->insert([
        'user_id' => $user->id, 'type_key' => 'bill_due', 'dedupe_key' => 'a', 'title' => 'Bill X is due today', 'body' => 'Estimated Rp1,000.',
        'params' => json_encode(['name' => 'Listrik', 'title_variant' => 'today', 'estimate' => 150000]), 'created_at' => now(), 'updated_at' => now(),
    ]);
    DB::table('notifications')->insert([
        'user_id' => $user->id, 'type_key' => 'bill_due', 'dedupe_key' => 'b', 'title' => 'Judul lama', 'body' => 'Isi lama.', 'created_at' => now(), 'updated_at' => now(),
    ]);

    $rows = collect($this->getJson('/api/notifications')->json('items'));
    expect($rows->pluck('title')->all())->toContain('Listrik jatuh tempo hari ini', 'Judul lama')
        ->and($rows->pluck('body')->all())->toContain('Perkiraan Rp150.000.', 'Isi lama.');
    expect(NotificationText::render('bill_due', ['name' => 'Power', 'days' => 2, 'estimate' => 150000], 'title', 'en'))->toBe('Power is due in 2 days')
        ->and(NotificationText::render('bill_due', ['name' => 'Power', 'estimate' => 150000], 'body', 'en'))->toBe('Estimated Rp150,000.');
});

it('nama bawaan akun baru sama persis dengan nilai Indonesia sebelumnya', function () {
    $user = User::factory()->create();
    AccountDefaults::ensure($user);

    expect($user->categories()->orderBy('id')->pluck('name')->all())
        ->toBe(['Gaji', 'Saldo Awal', 'Nabung', 'Other', 'Makan', 'Transport', 'Sewa', 'Tagihan', 'Beli', 'Hiburan', 'Kesehatan'])
        ->and($user->pockets()->orderBy('id')->pluck('name')->all())->toBe(['Dompet Utama', 'Kantong Sisa']);
});
