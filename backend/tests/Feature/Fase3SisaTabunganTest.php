<?php

use App\Models\User;
use Illuminate\Support\Facades\DB;

function fundUtama(User $user, string $amount = '500000.00'): array
{
    $pockets = collect(test()->getJson('/api/pockets')->json());
    $utama = $pockets->firstWhere('kind', 'utama')['id'];
    $sisa = $pockets->firstWhere('kind', 'sisa')['id'];
    DB::table('pocket_logs')->insert([
        'user_id' => $user->id, 'event' => 'saldo_awal', 'to_pocket_id' => $utama, 'reason' => 'uji',
        'amount' => $amount, 'period' => '2026-12', 'occurred_at' => now(), 'created_at' => now(),
    ]);

    return [$utama, $sisa];
}

function balanceOf(int $id): string
{
    return collect(test()->getJson('/api/pockets')->json())->firstWhere('id', $id)['balance'];
}

it('membuat, mengubah, dan menandai satu pecahan pinjaman bawaan', function () {
    $this->actingAs(User::factory()->create());
    $a = $this->postJson('/api/pockets', ['name' => 'Dana Darurat', 'target' => '10000000', 'is_default_loan' => true])
        ->assertCreated()->assertJson(['kind' => 'tabungan', 'is_default_loan' => true, 'balance' => '0.00'])->json();
    $b = $this->postJson('/api/pockets', ['name' => 'Liburan', 'is_default_loan' => true])->assertCreated()->json();

    $pockets = collect($this->getJson('/api/pockets')->json());
    expect($pockets->firstWhere('id', $a['id'])['is_default_loan'])->toBeFalse();
    expect($pockets->firstWhere('id', $b['id'])['is_default_loan'])->toBeTrue();
    $this->postJson('/api/pockets', ['name' => 'Liburan'])->assertUnprocessable();

    $this->putJson("/api/pockets/{$b['id']}", ['name' => 'Liburan 2027', 'target' => '5000000'])
        ->assertOk()->assertJson(['name' => 'Liburan 2027', 'target' => '5000000.00']);
});

it('memindahkan uang secara atomik sesuai rute yang diizinkan', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    [$utama, $sisa] = fundUtama($user);
    $a = $this->postJson('/api/pockets', ['name' => 'A'])->json('id');
    $b = $this->postJson('/api/pockets', ['name' => 'B'])->json('id');

    $this->postJson('/api/transfers', ['from_pocket_id' => $utama, 'to_pocket_id' => $a, 'amount' => '200000'])->assertCreated();
    $this->postJson('/api/transfers', ['from_pocket_id' => $a, 'to_pocket_id' => $b, 'amount' => '50000'])->assertCreated();
    expect(balanceOf($utama))->toBe('300000.00')->and(balanceOf($a))->toBe('150000.00')->and(balanceOf($b))->toBe('50000.00');

    $this->postJson('/api/transfers', ['from_pocket_id' => $a, 'to_pocket_id' => $utama, 'amount' => '1000'])->assertUnprocessable();
    $this->postJson('/api/transfers', ['from_pocket_id' => $utama, 'to_pocket_id' => $sisa, 'amount' => '1000'])->assertUnprocessable();
    $this->postJson('/api/transfers', ['from_pocket_id' => $a, 'to_pocket_id' => $b, 'amount' => '999999'])->assertUnprocessable();
    expect(balanceOf($a))->toBe('150000.00');
    expect($this->getJson('/api/log?event=pindah')->json('data'))->toHaveCount(2);
});

it('log memuat nama kantong dan arah relatif terhadap kantong yang disaring', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    [$utama] = fundUtama($user);
    $a = $this->postJson('/api/pockets', ['name' => 'Liburan'])->json('id');
    $this->postJson('/api/transfers', ['from_pocket_id' => $utama, 'to_pocket_id' => $a, 'amount' => '200000'])->assertCreated();

    $row = $this->getJson('/api/log?event=pindah')->json('data.0');
    expect($row['from_name'])->toBe('Dompet Utama')->and($row['to_name'])->toBe('Liburan')->and($row['direction'])->toBeNull();

    expect($this->getJson("/api/log?pocket_id={$utama}&event=pindah")->json('data.0.direction'))->toBe('out');
    expect($this->getJson("/api/log?pocket_id={$a}")->json('data.0.direction'))->toBe('in');
    expect($this->getJson("/api/pockets/{$a}/logs")->json('0'))->toMatchArray(['direction' => 'in', 'from_name' => 'Dompet Utama']);

    $id = $row['id'];
    expect($this->getJson("/api/log/{$id}")->assertOk()->json('to_name'))->toBe('Liburan');
    $this->actingAs(User::factory()->create());
    $this->getJson("/api/log/{$id}")->assertNotFound();
});

it('menarik Kantong Sisa untuk Keluar atau Other dan memindahkannya ke Dompet Utama', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    [$utama, $sisa] = fundUtama($user, '0.00');
    DB::table('pocket_logs')->insert([
        'user_id' => $user->id, 'event' => 'kembalian', 'to_pocket_id' => $sisa, 'reason' => 'uji',
        'amount' => '100000.00', 'period' => '2026-12', 'occurred_at' => now(), 'created_at' => now(),
    ]);
    $cats = collect($this->getJson('/api/categories')->json());
    $makan = $cats->firstWhere('name', 'Makan')['id'];
    $other = $cats->firstWhere('name', 'Other')['id'];
    $gaji = $cats->firstWhere('name', 'Gaji')['id'];

    $this->postJson("/api/pockets/{$sisa}/withdraw", ['category_id' => $makan, 'amount' => '30000'])->assertCreated();
    $this->postJson("/api/pockets/{$sisa}/withdraw", ['category_id' => $other, 'amount' => '10000'])->assertUnprocessable();
    $this->postJson("/api/pockets/{$sisa}/withdraw", ['category_id' => $other, 'amount' => '10000', 'note' => 'Hadiah'])->assertCreated();
    $this->postJson("/api/pockets/{$sisa}/withdraw", ['category_id' => $gaji, 'amount' => '1000'])->assertUnprocessable();
    $this->postJson("/api/pockets/{$sisa}/withdraw", ['category_id' => $makan, 'amount' => '999999'])->assertUnprocessable();
    $this->postJson('/api/transfers', ['from_pocket_id' => $sisa, 'to_pocket_id' => $utama, 'amount' => '20000'])->assertCreated();

    expect(balanceOf($sisa))->toBe('40000.00')->and(balanceOf($utama))->toBe('20000.00');
    expect($this->getJson('/api/log?event=keluar')->json('data.0.reason_detail'))->toBe('Hadiah');
});

it('mengarsipkan pecahan hanya bila saldonya nol dan tidak lintas akun', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    [$utama] = fundUtama($user);
    $a = $this->postJson('/api/pockets', ['name' => 'A'])->json('id');
    $this->postJson('/api/transfers', ['from_pocket_id' => $utama, 'to_pocket_id' => $a, 'amount' => '1000'])->assertCreated();

    $this->postJson("/api/pockets/{$a}/archive")->assertUnprocessable();
    $this->postJson('/api/transfers', ['from_pocket_id' => $a, 'to_pocket_id' => $this->postJson('/api/pockets', ['name' => 'B'])->json('id'), 'amount' => '1000'])->assertCreated();
    $this->postJson("/api/pockets/{$a}/archive")->assertOk()->assertJson(['archived' => true]);
    $this->postJson('/api/transfers', ['from_pocket_id' => $utama, 'to_pocket_id' => $a, 'amount' => '10'])->assertNotFound();
    $this->postJson("/api/pockets/{$a}/restore")->assertOk()->assertJson(['archived' => false]);

    $this->actingAs(User::factory()->create());
    $this->putJson("/api/pockets/{$a}", ['name' => 'X'])->assertNotFound();
});
