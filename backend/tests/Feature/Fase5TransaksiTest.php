<?php

use App\Models\User;
use Illuminate\Support\Facades\DB;

/** Siapkan akun: Dompet Utama terisi, satu kebutuhan Makan 20.000 dengan jatah $tokens token yang sudah disetujui. */
function jatahSiap(User $user, string $utama = '1000000.00', int $tokens = 5): array
{
    [$u, $sisa] = fundUtama($user, $utama);
    $makan = makeNeed('Makan harian', '20000');
    if ($tokens > 0) {
        $a = test()->postJson('/api/allotments', ['source' => 'nol'])->json('allotment');
        test()->postJson("/api/allotments/{$a['id']}/items", ['need_id' => $makan, 'tokens' => $tokens])->assertOk();
        test()->postJson("/api/allotments/{$a['id']}/approve")->assertOk();
    }

    return [$u, $sisa, $makan, needPocket($makan)];
}

function addBalance(User $user, int $pocketId, string $amount): void
{
    DB::table('pocket_logs')->insert([
        'user_id' => $user->id, 'event' => 'saldo_awal', 'to_pocket_id' => $pocketId, 'reason' => 'uji',
        'amount' => $amount, 'period' => '2026-12', 'occurred_at' => now(), 'created_at' => now(),
    ]);
}

it('mencatat pemakaian token dengan kembalian ke Kantong Sisa', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    [$utama, $sisa, $makan, $pocket] = jatahSiap($user);

    $tx = $this->postJson('/api/transactions', ['type' => 'token', 'need_id' => $makan, 'tokens' => 1, 'paid' => '17000'])->assertCreated()->json();
    expect($tx['change'])->toBe('3000.00')->and($tx['shortfall'])->toBe('0.00');
    expect(balanceOf($pocket))->toBe('80000.00')->and(balanceOf($sisa))->toBe('3000.00');

    $this->postJson('/api/transactions', ['type' => 'token', 'need_id' => $makan, 'tokens' => 1, 'paid' => '20000'])->assertCreated();
    expect(balanceOf($pocket))->toBe('60000.00')->and(balanceOf($sisa))->toBe('3000.00');
});

it('menutup tekor dari saran urut, memecah antar kantong, dan menolak total yang tidak pas', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    [$utama, $sisa, $makan, $pocket] = jatahSiap($user);
    $tekorNeed = $this->postJson('/api/needs', [
        'name' => 'Tekor', 'category_id' => collect($this->getJson('/api/categories')->json())->firstWhere('name', 'Makan')['id'],
        'token_value' => '1000', 'type' => 'fleksibel', 'is_tekor' => true,
    ])->assertCreated()->json('id');
    $tekor = needPocket($tekorNeed);
    addBalance($user, $tekor, '5000.00');
    addBalance($user, $sisa, '3000.00');

    $payload = ['type' => 'token', 'need_id' => $makan, 'tokens' => 1, 'paid' => '26000'];
    $preview = $this->postJson('/api/transactions/preview', $payload)->assertOk()->json();
    expect($preview['shortfall'])->toBe('6000.00')
        ->and(collect($preview['plan'])->map(fn ($r) => [$r['kind'], $r['amount']])->all())->toBe([['tekor', '5000.00'], ['sisa', '1000.00']]);

    $this->postJson('/api/transactions', $payload)->assertUnprocessable()->assertJsonValidationErrors('sources');
    $this->postJson('/api/transactions', $payload + ['sources' => [['pocket_id' => $tekor, 'amount' => '5000']]])->assertUnprocessable();
    $this->postJson('/api/transactions', $payload + ['sources' => [['pocket_id' => $sisa, 'amount' => '9000'], ['pocket_id' => $tekor, 'amount' => '-3000']]])->assertUnprocessable();

    $this->postJson('/api/transactions', $payload + ['sources' => [['pocket_id' => $tekor, 'amount' => '5000'], ['pocket_id' => $sisa, 'amount' => '1000']]])->assertCreated();
    expect(balanceOf($tekor))->toBe('0.00')->and(balanceOf($sisa))->toBe('2000.00')->and(balanceOf($pocket))->toBe('80000.00');
    $log = collect($this->getJson('/api/log')->json('data'))->firstWhere('event', 'tutup_kekurangan');
    expect($log['flags']['saran'])->toBe('diterima')->and($log['flags']['talangan'] ?? null)->toBe(true);

    $manual = ['type' => 'token', 'need_id' => $makan, 'tokens' => 1, 'paid' => '22000', 'sources' => [['pocket_id' => $utama, 'amount' => '2000']]];
    $this->postJson('/api/transactions', $manual)->assertCreated();
    $own = collect($this->getJson('/api/log')->json('data'))->firstWhere('event', 'tutup_kekurangan');
    expect($own['flags']['saran'])->toBe('dipilih_sendiri'); // saran awalnya Kantong Sisa, bukan Dompet Utama
});

it('mencatat token tambahan di luar jatah dan menandainya di log', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    [$utama, $sisa, $makan, $pocket] = jatahSiap($user, '1000000.00', 1);

    $tx = $this->postJson('/api/transactions', [
        'type' => 'token', 'need_id' => $makan, 'tokens' => 3, 'paid' => '60000',
        'sources' => [['pocket_id' => $utama, 'amount' => '40000']],
    ])->assertCreated()->json();
    expect($tx['extra_tokens'])->toBe(2)->and($tx['change'])->toBe('0.00');
    expect(balanceOf($pocket))->toBe('0.00')->and(balanceOf($utama))->toBe('940000.00');
    $log = collect($this->getJson('/api/log')->json('data'))->firstWhere('event', 'tutup_kekurangan');
    expect($log['flags']['bukan_dari_jatah'])->toBeTrue()->and($log['flags']['token_tambahan'])->toBe(2);
});

it('meminjam dari tabungan sampai minus lalu mengembalikannya manual', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    [$utama, $sisa, $makan, $pocket] = jatahSiap($user, '100000.00', 5);
    $saving = $this->postJson('/api/pockets', ['name' => 'Dana Darurat', 'is_default_loan' => true])->json('id');
    // Dompet Utama kini kosong, jatah Makan 100.000, tidak ada tekor/sisa.

    $payload = ['type' => 'keluar', 'amount' => '30000', 'note' => 'servis motor'];
    $preview = $this->postJson('/api/transactions/preview', $payload)->assertOk()->json();
    expect($preview['borrows'])->toBeTrue()->and($preview['loan_total'])->toBe('30000.00')->and($preview['plan'][0]['pocket_id'])->toBe($saving);

    $this->postJson('/api/transactions', $payload + ['sources' => [['pocket_id' => $saving, 'amount' => '30000']]])->assertCreated();
    expect(balanceOf($saving))->toBe('-30000.00');
    $loans = $this->getJson('/api/loans')->assertOk()->json();
    expect($loans['total_owed'])->toBe('30000.00')->and($loans['loans'][0]['pocket_id'])->toBe($saving);
    $log = collect($this->getJson('/api/log')->json('data'))->firstWhere('event', 'tutup_kekurangan');
    expect($log['flags']['pinjaman'])->toBeTrue()->and($log['flags']['minus'])->toBeTrue();

    $this->postJson('/api/loans/repay', ['pocket_id' => $saving, 'amount' => '10000'])->assertUnprocessable(); // Dompet Utama kosong
    addBalance($user, $utama, '50000.00');
    $this->postJson('/api/loans/repay', ['pocket_id' => $saving, 'amount' => '40000'])->assertUnprocessable(); // melebihi pinjaman
    $this->postJson('/api/loans/repay', ['pocket_id' => $saving, 'amount' => '10000'])->assertCreated();
    expect(balanceOf($saving))->toBe('-20000.00')->and($this->getJson('/api/loans')->json('total_owed'))->toBe('20000.00');
    $this->postJson('/api/loans/repay', ['pocket_id' => $saving, 'amount' => '20000'])->assertCreated();
    expect($this->getJson('/api/loans')->json('loans'))->toBe([]);
});

it('mencatat Other masuk, keluar, pindah, susulan, dan memvalidasi kategori', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    [$utama, $sisa] = fundUtama($user, '100000.00');
    $saving = $this->postJson('/api/pockets', ['name' => 'Liburan'])->json('id');

    $this->postJson('/api/transactions', ['type' => 'keluar', 'amount' => '10000'])->assertUnprocessable()->assertJsonValidationErrors('note');
    $this->postJson('/api/transactions', ['type' => 'keluar', 'amount' => '10000', 'note' => 'parkir', 'occurred_on' => '2999-01-01'])->assertUnprocessable();

    $this->postJson('/api/transactions', ['type' => 'keluar', 'amount' => '10000', 'note' => 'parkir', 'occurred_on' => '2026-11-20'])->assertCreated()->assertJsonPath('backdated', true);
    expect(balanceOf($utama))->toBe('90000.00');
    $log = collect($this->getJson('/api/log')->json('data'))->firstWhere('event', 'keluar');
    expect($log['flags']['susulan'])->toBeTrue()->and($log['flags']['tanggal_asli'])->toBe('2026-11-20');

    $this->postJson('/api/transactions', ['type' => 'masuk', 'amount' => '5000', 'note' => 'hadiah'])->assertCreated();
    $this->postJson('/api/transactions', ['type' => 'pindah', 'amount' => '20000', 'note' => 'atur ulang', 'from_pocket_id' => $utama, 'to_pocket_id' => $saving])->assertCreated();
    $this->postJson('/api/transactions', ['type' => 'pindah', 'amount' => '999999', 'note' => 'x', 'from_pocket_id' => $utama, 'to_pocket_id' => $saving])->assertUnprocessable();
    expect(balanceOf($utama))->toBe('75000.00')->and(balanceOf($saving))->toBe('20000.00');

    $makan = collect($this->getJson('/api/categories')->json())->firstWhere('name', 'Makan')['id'];
    $this->postJson('/api/transactions', ['type' => 'masuk', 'amount' => '1000', 'category_id' => $makan])->assertUnprocessable(); // kategori Keluar untuk Masuk
    $this->postJson('/api/transactions', ['type' => 'keluar', 'amount' => '1000', 'category_id' => $makan])->assertCreated();
    expect($this->getJson('/api/transactions/notes')->json())->toContain('parkir', 'hadiah');
});

it('membatalkan transaksi lewat entri pembalik dan menolak pembatalan ganda atau saldo kurang', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    [$utama, $sisa, $makan, $pocket] = jatahSiap($user);

    $id = $this->postJson('/api/transactions', ['type' => 'token', 'need_id' => $makan, 'tokens' => 1, 'paid' => '17000'])->json('id');
    $this->postJson("/api/transactions/{$id}/reverse")->assertOk()->assertJsonPath('reversed_at', fn ($v) => $v !== null);
    expect(balanceOf($pocket))->toBe('100000.00')->and(balanceOf($sisa))->toBe('0.00');
    $this->postJson("/api/transactions/{$id}/reverse")->assertUnprocessable();
    expect(DB::table('pocket_logs')->where('event', 'pembalik')->count())->toBe(2);

    $second = $this->postJson('/api/transactions', ['type' => 'token', 'need_id' => $makan, 'tokens' => 1, 'paid' => '17000'])->json('id');
    $this->postJson('/api/transfers', ['from_pocket_id' => $sisa, 'to_pocket_id' => $this->postJson('/api/pockets', ['name' => 'Tab'])->json('id'), 'amount' => '3000'])->assertCreated();
    $this->postJson("/api/transactions/{$second}/reverse")->assertUnprocessable(); // kembalian sudah dipakai
});

it('menyertakan bahan pintasan Catat: nominal tersering dan kategori terakhir per jenis', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    fundUtama($user, '500000.00');
    $cats = collect($this->getJson('/api/categories')->json());
    $makan = $cats->firstWhere('name', 'Makan')['id'];

    expect($this->getJson('/api/transactions/hints')->json('keluar'))->toBe(['amounts' => [], 'category_id' => null]);

    foreach ([10000, 10000, 25000] as $a) {
        $this->postJson('/api/transactions', ['type' => 'keluar', 'amount' => (string) $a, 'category_id' => $makan])->assertCreated();
    }
    $void = $this->postJson('/api/transactions', ['type' => 'keluar', 'amount' => '99000', 'note' => 'salah'])->json('id');
    $this->postJson("/api/transactions/{$void}/reverse")->assertOk();

    $hints = $this->getJson('/api/transactions/hints')->json();
    expect($hints['keluar']['amounts'])->toBe([10000, 25000])->and($hints['keluar']['category_id'])->toBe($makan)
        ->and($hints['masuk']['amounts'])->toBe([]);
});

it('menyingkat keterangan log jatah tanpa mengulang nama kantong', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    jatahSiap($user);

    $detail = collect($this->getJson('/api/log?event=jatah')->json('data'))->pluck('reason_detail')->filter()->first();
    expect($detail)->toMatch('/^\d+ token × Rp/');
});

it('menyaring log per jenis kantong', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    [$utama] = fundUtama($user, '100000.00');
    $saving = $this->postJson('/api/pockets', ['name' => 'Liburan'])->json('id');
    $this->postJson('/api/transactions', ['type' => 'pindah', 'amount' => '20000', 'note' => 'atur', 'from_pocket_id' => $utama, 'to_pocket_id' => $saving])->assertCreated();

    expect($this->getJson('/api/log?kind=tekor')->assertOk()->json('data'))->toBe([]);
    $events = collect($this->getJson('/api/log?kind=utama')->json('data'))->pluck('event');
    expect($events)->toContain('pindah');
    $this->getJson('/api/log?kind=ngawur')->assertUnprocessable();
});

it('menyertakan bahan pintasan kebutuhan: urutan pemakaian, terakhir dipakai, sisa token', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    [, , $makan] = jatahSiap($user);
    $find = fn () => collect($this->getJson('/api/needs?today='.now()->toDateString())->json())->firstWhere('id', $makan);

    expect($find()['uses_60d'])->toBe(0)->and($find()['last_used_on'])->toBeNull()->and($find()['tokens_left'])->toBe(5);

    $id = $this->postJson('/api/transactions', ['type' => 'token', 'need_id' => $makan, 'tokens' => 2, 'paid' => '40000'])->assertCreated()->json('id');
    expect($find()['uses_60d'])->toBe(1)->and($find()['last_used_on'])->toBe(now()->toDateString())->and($find()['tokens_left'])->toBe(3);

    $this->postJson("/api/transactions/{$id}/reverse")->assertOk();
    expect($find()['uses_60d'])->toBe(0)->and($find()['tokens_left'])->toBe(5);
});

it('menandai pemakaian token sesuai frekuensi pengingat di butir jatah (opsional)', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    [, , $makan] = jatahSiap($user);
    $today = now()->toDateString();
    $allotment = $user->allotments()->where('period', now()->format('Y-m'))->first();
    $item = $allotment->items()->where('need_id', $makan)->first();

    $find = fn () => collect($this->getJson("/api/needs?today={$today}")->json())->firstWhere('id', $makan);
    expect($find()['freq_used'])->toBeNull();

    $this->putJson("/api/allotments/{$allotment->id}/items/{$item->id}", ['tokens' => $item->tokens, 'freq_times' => 1, 'freq_every' => 1, 'freq_unit' => 'hari'])->assertOk();
    expect($find()['freq_used'])->toBe(0)->and($find()['freq_unit'])->toBe('hari');
    $this->postJson('/api/transactions', ['type' => 'token', 'need_id' => $makan, 'tokens' => 1, 'paid' => '20000', 'occurred_on' => $today])->assertCreated();
    expect($find()['freq_used'])->toBe(1);

    $this->putJson("/api/allotments/{$allotment->id}/items/{$item->id}", ['tokens' => $item->tokens, 'freq_times' => 3])->assertUnprocessable();
    $this->putJson("/api/allotments/{$allotment->id}/items/{$item->id}", ['tokens' => $item->tokens, 'freq_times' => null, 'freq_unit' => null])->assertOk();
    expect($find()['freq_used'])->toBeNull();
});