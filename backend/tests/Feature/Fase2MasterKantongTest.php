<?php

use App\Models\Pocket;
use App\Models\User;
use Illuminate\Support\Facades\DB;

function needPayload(array $over = []): array
{
    return array_merge([
        'name' => 'Listrik', 'category_id' => null, 'token_value' => '50000',
        'type' => 'tetap', 'pay_method' => 'token', 'due_day' => 20,
    ], $over);
}

it('menolak akses tanpa login', function () {
    $this->getJson('/api/needs')->assertUnauthorized();
    $this->getJson('/api/pockets')->assertUnauthorized();
});

it('menyemai kategori dan dua kantong bawaan sekali saja', function () {
    $this->actingAs(User::factory()->create());

    $cats = $this->getJson('/api/categories')->assertOk()->json();
    expect($cats)->toHaveCount(11);
    $this->getJson('/api/categories');
    $pockets = $this->getJson('/api/pockets')->assertOk()->json();
    expect(collect($pockets)->pluck('kind')->all())->toBe(['utama', 'sisa']);
    expect($this->getJson('/api/categories')->json())->toHaveCount(11);
});

it('membuat kebutuhan beserta kantongnya dan memvalidasi aturan tetap/fleksibel', function () {
    $this->actingAs(User::factory()->create());
    $cat = collect($this->getJson('/api/categories')->json())->firstWhere('name', 'Tagihan')['id'];

    $this->postJson('/api/needs', needPayload(['category_id' => $cat]))->assertCreated();
    expect(Pocket::where('kind', 'token')->count())->toBe(1);

    $this->postJson('/api/needs', needPayload(['category_id' => $cat, 'name' => 'Makan', 'type' => 'fleksibel']))
        ->assertUnprocessable();
    $this->postJson('/api/needs', needPayload(['category_id' => $cat, 'name' => 'X', 'pay_method' => 'token', 'estimate' => '1000']))
        ->assertUnprocessable();
    $this->postJson('/api/needs', needPayload(['category_id' => $cat]))->assertUnprocessable();
    $this->postJson('/api/needs', ['name' => 'Jajan', 'category_id' => $cat, 'token_value' => '10000', 'type' => 'fleksibel', 'is_tekor' => true])
        ->assertCreated();
    expect(Pocket::where('kind', 'tekor')->count())->toBe(1);
});

it('mengarsipkan kebutuhan dan kategori aturan tidak boleh diarsipkan', function () {
    $this->actingAs(User::factory()->create());
    $cats = collect($this->getJson('/api/categories')->json());
    $need = $this->postJson('/api/needs', needPayload(['category_id' => $cats->firstWhere('name', 'Tagihan')['id']]))->json();

    $this->postJson("/api/needs/{$need['id']}/archive")->assertOk()->assertJson(['archived' => true]);
    $this->postJson("/api/needs/{$need['id']}/restore")->assertOk()->assertJson(['archived' => false]);
    $this->postJson('/api/categories/'.$cats->firstWhere('name', 'Gaji')['id'].'/archive')->assertUnprocessable();
    $this->postJson('/api/categories/'.$cats->firstWhere('name', 'Makan')['id'].'/archive')->assertOk();
});

it('memisahkan data antar akun', function () {
    $a = User::factory()->create();
    $this->actingAs($a);
    $cat = collect($this->getJson('/api/categories')->json())->first()['id'];
    $need = $this->postJson('/api/needs', needPayload(['category_id' => $cat]))->json();

    $this->actingAs(User::factory()->create());
    $this->putJson("/api/needs/{$need['id']}", needPayload(['category_id' => $cat]))->assertNotFound();
    expect($this->getJson('/api/needs')->json())->toBeEmpty();
});

it('menghitung saldo dari log dan log tidak bisa diubah atau dihapus', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    $pockets = collect($this->getJson('/api/pockets')->json());
    $utama = $pockets->firstWhere('kind', 'utama')['id'];
    $sisa = $pockets->firstWhere('kind', 'sisa')['id'];

    DB::table('pocket_logs')->insert([
        ['user_id' => $user->id, 'event' => 'saldo_awal', 'from_pocket_id' => null, 'to_pocket_id' => $utama, 'reason' => 'uji', 'amount' => '100000.00', 'period' => '2026-12', 'occurred_at' => now(), 'created_at' => now()],
        ['user_id' => $user->id, 'event' => 'pindah', 'from_pocket_id' => $utama, 'to_pocket_id' => $sisa, 'reason' => 'uji', 'amount' => '30000.00', 'period' => '2026-12', 'occurred_at' => now(), 'created_at' => now()],
    ]);

    $after = collect($this->getJson('/api/pockets')->json());
    expect($after->firstWhere('kind', 'utama')['balance'])->toBe('70000.00');
    expect($after->firstWhere('kind', 'sisa')['balance'])->toBe('30000.00');
    expect($this->getJson('/api/log?event=pindah')->json('data'))->toHaveCount(1);

    expect(fn () => DB::table('pocket_logs')->update(['reason' => 'uji', 'amount' => '1.00']))->toThrow(Exception::class);
    expect(fn () => DB::table('pocket_logs')->delete())->toThrow(Exception::class);
});
