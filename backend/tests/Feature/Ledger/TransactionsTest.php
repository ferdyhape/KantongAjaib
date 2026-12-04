<?php

use App\Models\User;
use Illuminate\Support\Facades\DB;

it('mencatat pemakaian token dengan kembalian ke Kantong Sisa', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    [$main, $leftover, $meals, $pocket] = allotmentReady($user);

    $tx = $this->postJson('/api/transactions', ['type' => 'token', 'need_id' => $meals, 'tokens' => 1, 'paid' => '17000'])->assertCreated()->json();
    expect($tx['change'])->toBe('3000.00')->and($tx['shortfall'])->toBe('0.00');
    expect(balanceOf($pocket))->toBe('80000.00')->and(balanceOf($leftover))->toBe('3000.00');

    $this->postJson('/api/transactions', ['type' => 'token', 'need_id' => $meals, 'tokens' => 1, 'paid' => '20000'])->assertCreated();
    expect(balanceOf($pocket))->toBe('60000.00')->and(balanceOf($leftover))->toBe('3000.00');
});

it('menutup tekor dari saran urut, memecah antar kantong, dan menolak total yang tidak pas', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    [$main, $leftover, $meals, $pocket] = allotmentReady($user);
    $shortfallNeed = $this->postJson('/api/needs', [
        'name' => 'Tekor', 'category_id' => collect($this->getJson('/api/categories')->json())->firstWhere('name', 'Makan')['id'],
        'token_value' => '1000', 'type' => 'flexible', 'is_shortfall' => true,
    ])->assertCreated()->json('id');
    $shortfall = needPocket($shortfallNeed);
    addBalance($user, $shortfall, '5000.00');
    addBalance($user, $leftover, '3000.00');

    $payload = ['type' => 'token', 'need_id' => $meals, 'tokens' => 1, 'paid' => '26000'];
    $preview = $this->postJson('/api/transactions/preview', $payload)->assertOk()->json();
    expect($preview['shortfall'])->toBe('6000.00')
        ->and(collect($preview['plan'])->map(fn ($r) => [$r['kind'], $r['amount']])->all())->toBe([['shortfall', '5000.00'], ['leftover', '1000.00']]);

    $this->postJson('/api/transactions', $payload)->assertUnprocessable()->assertJsonValidationErrors('sources');
    $this->postJson('/api/transactions', $payload + ['sources' => [['pocket_id' => $shortfall, 'amount' => '5000']]])->assertUnprocessable();
    $this->postJson('/api/transactions', $payload + ['sources' => [['pocket_id' => $leftover, 'amount' => '9000'], ['pocket_id' => $shortfall, 'amount' => '-3000']]])->assertUnprocessable();

    $this->postJson('/api/transactions', $payload + ['sources' => [['pocket_id' => $shortfall, 'amount' => '5000'], ['pocket_id' => $leftover, 'amount' => '1000']]])->assertCreated();
    expect(balanceOf($shortfall))->toBe('0.00')->and(balanceOf($leftover))->toBe('2000.00')->and(balanceOf($pocket))->toBe('80000.00');
    $log = collect($this->getJson('/api/log')->json('data'))->firstWhere('event', 'shortfall_close');
    expect($log['flags']['suggestion'])->toBe('accepted')->and($log['flags']['covered'] ?? null)->toBe(true);

    $manual = ['type' => 'token', 'need_id' => $meals, 'tokens' => 1, 'paid' => '22000', 'sources' => [['pocket_id' => $main, 'amount' => '2000']]];
    $this->postJson('/api/transactions', $manual)->assertCreated();
    $own = collect($this->getJson('/api/log')->json('data'))->firstWhere('event', 'shortfall_close');
    expect($own['flags']['suggestion'])->toBe('self_selected'); // the initial suggestion was the Remainder pocket, not the Main Wallet
});

it('mencatat token tambahan di luar jatah dan menandainya di log', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    [$main, $leftover, $meals, $pocket] = allotmentReady($user, '1000000.00', 1);

    $tx = $this->postJson('/api/transactions', [
        'type' => 'token', 'need_id' => $meals, 'tokens' => 3, 'paid' => '60000',
        'sources' => [['pocket_id' => $main, 'amount' => '40000']],
    ])->assertCreated()->json();
    expect($tx['extra_tokens'])->toBe(2)->and($tx['change'])->toBe('0.00');
    expect(balanceOf($pocket))->toBe('0.00')->and(balanceOf($main))->toBe('940000.00');
    $log = collect($this->getJson('/api/log')->json('data'))->firstWhere('event', 'shortfall_close');
    expect($log['flags']['not_from_allotment'])->toBeTrue()->and($log['flags']['extra_token'])->toBe(2);
});

it('meminjam dari tabungan sampai minus lalu mengembalikannya manual', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    [$main, $leftover, $meals, $pocket] = allotmentReady($user, '100000.00', 5);
    $saving = $this->postJson('/api/pockets', ['name' => 'Dana Darurat', 'is_default_loan' => true])->json('id');
    // The Main Wallet is now empty, the Makan allotment is 100.000, no shortfall/remainder.

    $payload = ['type' => 'expense', 'amount' => '30000', 'note' => 'servis motor'];
    $preview = $this->postJson('/api/transactions/preview', $payload)->assertOk()->json();
    expect($preview['borrows'])->toBeTrue()->and($preview['loan_total'])->toBe('30000.00')->and($preview['plan'][0]['pocket_id'])->toBe($saving);

    $this->postJson('/api/transactions', $payload + ['sources' => [['pocket_id' => $saving, 'amount' => '30000']]])->assertCreated();
    expect(balanceOf($saving))->toBe('-30000.00');
    $loans = $this->getJson('/api/loans')->assertOk()->json();
    expect($loans['total_owed'])->toBe('30000.00')->and($loans['loans'][0]['pocket_id'])->toBe($saving);
    $log = collect($this->getJson('/api/log')->json('data'))->firstWhere('event', 'shortfall_close');
    expect($log['flags']['loan'])->toBeTrue()->and($log['flags']['negative'])->toBeTrue();

    $this->postJson('/api/loans/repay', ['pocket_id' => $saving, 'amount' => '10000'])->assertUnprocessable(); // Dompet Utama kosong
    addBalance($user, $main, '50000.00');
    $this->postJson('/api/loans/repay', ['pocket_id' => $saving, 'amount' => '40000'])->assertUnprocessable(); // melebihi pinjaman
    $this->postJson('/api/loans/repay', ['pocket_id' => $saving, 'amount' => '10000'])->assertCreated();
    expect(balanceOf($saving))->toBe('-20000.00')->and($this->getJson('/api/loans')->json('total_owed'))->toBe('20000.00');
    $this->postJson('/api/loans/repay', ['pocket_id' => $saving, 'amount' => '20000'])->assertCreated();
    expect($this->getJson('/api/loans')->json('loans'))->toBe([]);
});

it('mencatat Other masuk, keluar, pindah, susulan, dan memvalidasi kategori', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    [$main, $leftover] = fundMain($user, '100000.00');
    $saving = $this->postJson('/api/pockets', ['name' => 'Liburan'])->json('id');

    $this->postJson('/api/transactions', ['type' => 'expense', 'amount' => '10000'])->assertUnprocessable()->assertJsonValidationErrors('note');
    $this->postJson('/api/transactions', ['type' => 'expense', 'amount' => '10000', 'note' => 'parkir', 'occurred_on' => '2999-01-01'])->assertUnprocessable();

    $this->postJson('/api/transactions', ['type' => 'expense', 'amount' => '10000', 'note' => 'parkir', 'occurred_on' => '2026-11-20'])->assertCreated()->assertJsonPath('backdated', true);
    expect(balanceOf($main))->toBe('90000.00');
    $log = collect($this->getJson('/api/log')->json('data'))->firstWhere('event', 'expense');
    expect($log['flags']['backdated'])->toBeTrue()->and($log['flags']['original_date'])->toBe('2026-11-20');

    $this->postJson('/api/transactions', ['type' => 'income', 'amount' => '5000', 'note' => 'hadiah'])->assertCreated();
    $this->postJson('/api/transactions', ['type' => 'transfer', 'amount' => '20000', 'note' => 'atur ulang', 'from_pocket_id' => $main, 'to_pocket_id' => $saving])->assertCreated();
    $this->postJson('/api/transactions', ['type' => 'transfer', 'amount' => '999999', 'note' => 'x', 'from_pocket_id' => $main, 'to_pocket_id' => $saving])->assertUnprocessable();
    expect(balanceOf($main))->toBe('75000.00')->and(balanceOf($saving))->toBe('20000.00');

    $meals = collect($this->getJson('/api/categories')->json())->firstWhere('name', 'Makan')['id'];
    $this->postJson('/api/transactions', ['type' => 'income', 'amount' => '1000', 'category_id' => $meals])->assertUnprocessable(); // kategori Keluar untuk Masuk
    $this->postJson('/api/transactions', ['type' => 'expense', 'amount' => '1000', 'category_id' => $meals])->assertCreated();
    expect($this->getJson('/api/transactions/notes')->json())->toContain('parkir', 'hadiah');
});

it('membatalkan transaksi lewat entri pembalik dan menolak pembatalan ganda atau saldo kurang', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    [$main, $leftover, $meals, $pocket] = allotmentReady($user);

    $id = $this->postJson('/api/transactions', ['type' => 'token', 'need_id' => $meals, 'tokens' => 1, 'paid' => '17000'])->json('id');
    $this->postJson("/api/transactions/{$id}/reverse")->assertOk()->assertJsonPath('reversed_at', fn ($v) => $v !== null);
    expect(balanceOf($pocket))->toBe('100000.00')->and(balanceOf($leftover))->toBe('0.00');
    $this->postJson("/api/transactions/{$id}/reverse")->assertUnprocessable();
    expect(DB::table('pocket_logs')->where('event', 'reversal')->count())->toBe(2);

    $second = $this->postJson('/api/transactions', ['type' => 'token', 'need_id' => $meals, 'tokens' => 1, 'paid' => '17000'])->json('id');
    $this->postJson('/api/transfers', ['from_pocket_id' => $leftover, 'to_pocket_id' => $this->postJson('/api/pockets', ['name' => 'Tab'])->json('id'), 'amount' => '3000'])->assertCreated();
    $this->postJson("/api/transactions/{$second}/reverse")->assertUnprocessable(); // the change has already been spent
});

it('menyertakan bahan pintasan Catat: nominal tersering dan kategori terakhir per jenis', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    fundMain($user, '500000.00');
    $cats = collect($this->getJson('/api/categories')->json());
    $meals = $cats->firstWhere('name', 'Makan')['id'];

    expect($this->getJson('/api/transactions/hints')->json('expense'))->toBe(['amounts' => [], 'category_id' => null]);

    foreach ([10000, 10000, 25000] as $a) {
        $this->postJson('/api/transactions', ['type' => 'expense', 'amount' => (string) $a, 'category_id' => $meals])->assertCreated();
    }
    $void = $this->postJson('/api/transactions', ['type' => 'expense', 'amount' => '99000', 'note' => 'salah'])->json('id');
    $this->postJson("/api/transactions/{$void}/reverse")->assertOk();

    $hints = $this->getJson('/api/transactions/hints')->json();
    expect($hints['expense']['amounts'])->toBe([10000, 25000])->and($hints['expense']['category_id'])->toBe($meals)
        ->and($hints['income']['amounts'])->toBe([]);
});

it('baris log jatah baru membawa kunci dan parameter; baris lama tetap disingkat tanpa nama kantong', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    allotmentReady($user);

    $row = collect($this->getJson('/api/log?event=allotment')->json('data'))->first();
    expect($row['reason_key'])->toBe('allotment_approved')->and($row['reason_params']['tokens'])->toBeInt()->and($row['reason_detail'])->toBeNull();

    $main = $user->pockets()->where('kind', 'main')->first();
    DB::table('pocket_logs')->insert([
        'user_id' => $user->id, 'event' => 'allotment', 'to_pocket_id' => $main->id, 'amount' => '1000.00', 'reason' => 'Jatah disetujui',
        'reason_detail' => $main->name.' · 3 token × Rp 1.000', 'period' => now()->format('Y-m'), 'occurred_at' => now(), 'created_at' => now(),
    ]);
    $legacy = collect($this->getJson('/api/log?event=allotment')->json('data'))->firstWhere('reason', 'Jatah disetujui');
    expect($legacy['reason_detail'])->toBe('3 token × Rp 1.000')->and($legacy['reason_key'])->toBeNull();
});

it('menyaring log per jenis kantong', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    [$main] = fundMain($user, '100000.00');
    $saving = $this->postJson('/api/pockets', ['name' => 'Liburan'])->json('id');
    $this->postJson('/api/transactions', ['type' => 'transfer', 'amount' => '20000', 'note' => 'atur', 'from_pocket_id' => $main, 'to_pocket_id' => $saving])->assertCreated();

    expect($this->getJson('/api/log?kind=shortfall')->assertOk()->json('data'))->toBe([]);
    $events = collect($this->getJson('/api/log?kind=main')->json('data'))->pluck('event');
    expect($events)->toContain('transfer');
    $this->getJson('/api/log?kind=ngawur')->assertUnprocessable();
});

it('menyertakan bahan pintasan kebutuhan: urutan pemakaian, terakhir dipakai, sisa token', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    [, , $meals] = allotmentReady($user);
    $find = fn () => collect($this->getJson('/api/needs?today='.now()->toDateString())->json())->firstWhere('id', $meals);

    expect($find()['uses_60d'])->toBe(0)->and($find()['last_used_on'])->toBeNull()->and($find()['tokens_left'])->toBe(5);

    $id = $this->postJson('/api/transactions', ['type' => 'token', 'need_id' => $meals, 'tokens' => 2, 'paid' => '40000'])->assertCreated()->json('id');
    expect($find()['uses_60d'])->toBe(1)->and($find()['last_used_on'])->toBe(now()->toDateString())->and($find()['tokens_left'])->toBe(3);

    $this->postJson("/api/transactions/{$id}/reverse")->assertOk();
    expect($find()['uses_60d'])->toBe(0)->and($find()['tokens_left'])->toBe(5);
});

it('menandai pemakaian token sesuai frekuensi pengingat di butir jatah (opsional)', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    [, , $meals] = allotmentReady($user);
    $today = now()->toDateString();
    $allotment = $user->allotments()->where('period', now()->format('Y-m'))->first();
    $item = $allotment->items()->where('need_id', $meals)->first();

    $find = fn () => collect($this->getJson("/api/needs?today={$today}")->json())->firstWhere('id', $meals);
    expect($find()['freq_used'])->toBeNull();

    $this->putJson("/api/allotments/{$allotment->id}/items/{$item->id}", ['tokens' => $item->tokens, 'freq_times' => 1, 'freq_every' => 1, 'freq_unit' => 'day'])->assertOk();
    expect($find()['freq_used'])->toBe(0)->and($find()['freq_unit'])->toBe('day');
    $this->postJson('/api/transactions', ['type' => 'token', 'need_id' => $meals, 'tokens' => 1, 'paid' => '20000', 'occurred_on' => $today])->assertCreated();
    expect($find()['freq_used'])->toBe(1);

    $this->putJson("/api/allotments/{$allotment->id}/items/{$item->id}", ['tokens' => $item->tokens, 'freq_times' => 3])->assertUnprocessable();
    $this->putJson("/api/allotments/{$allotment->id}/items/{$item->id}", ['tokens' => $item->tokens, 'freq_times' => null, 'freq_unit' => null])->assertOk();
    expect($find()['freq_used'])->toBeNull();
});
