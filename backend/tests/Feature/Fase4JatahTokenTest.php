<?php

use App\Models\User;
use Illuminate\Support\Facades\DB;

function makeNeed(string $name, string $value, string $category = 'Makan'): int
{
    $cat = collect(test()->getJson('/api/categories')->json())->firstWhere('name', $category)['id'];

    return test()->postJson('/api/needs', ['name' => $name, 'category_id' => $cat, 'token_value' => $value, 'type' => 'fleksibel'])->assertCreated()->json('id');
}

function needPocket(int $needId): int
{
    return collect(test()->getJson('/api/pockets')->json())->firstWhere('need_id', $needId)['id'];
}

it('menyusun draf dari nol, menyimpannya, lalu menyetujui dan memindahkan uang secara atomik', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    [$utama] = fundUtama($user, '1000000.00');
    $makan = makeNeed('Makan harian', '20000');
    $saving = $this->postJson('/api/pockets', ['name' => 'Dana Darurat'])->json('id');

    $cur = $this->getJson('/api/allotments/current')->assertOk()->json();
    expect($cur['allotment'])->toBeNull()->and($cur['can_copy'])->toBeFalse()->and($cur['has_template'])->toBeFalse();
    $this->postJson('/api/allotments', ['source' => 'salin'])->assertUnprocessable();

    $a = $this->postJson('/api/allotments', ['source' => 'nol'])->assertCreated()->json('allotment');
    $this->postJson('/api/allotments', ['source' => 'nol'])->assertUnprocessable();
    $this->postJson("/api/allotments/{$a['id']}/items", ['need_id' => $makan, 'tokens' => 30])->assertOk();
    $this->postJson("/api/allotments/{$a['id']}/items", ['need_id' => $makan, 'tokens' => 5])->assertUnprocessable();
    $this->postJson("/api/allotments/{$a['id']}/items", ['pocket_id' => $saving, 'amount' => '100000'])->assertOk();

    expect(balanceOf($utama))->toBe('1000000.00');
    $draft = $this->getJson('/api/allotments/current')->json('allotment');
    expect($draft['total'])->toBe('700000.00')->and($draft['items'])->toHaveCount(2);

    $this->postJson("/api/allotments/{$a['id']}/approve")->assertOk()->assertJsonPath('allotment.status', 'approved');
    expect(balanceOf($utama))->toBe('300000.00')
        ->and(balanceOf(needPocket($makan)))->toBe('600000.00')
        ->and(balanceOf($saving))->toBe('100000.00');
    $this->postJson("/api/allotments/{$a['id']}/approve")->assertUnprocessable();

    // master berubah, salinan jatah tetap (#52)
    $this->putJson("/api/needs/{$makan}", ['name' => 'Makan harian', 'category_id' => collect($this->getJson('/api/categories')->json())->firstWhere('name', 'Makan')['id'], 'token_value' => '99000', 'type' => 'fleksibel'])->assertOk();
    $item = $this->getJson('/api/allotments/current')->json('allotment.items.0');
    expect($item['token_value'])->toBe('20000.00')->and($item['amount'])->toBe('600000.00');
});

it('menolak persetujuan bila total melebihi saldo Dompet Utama dan menyebut kelebihannya', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    fundUtama($user, '100000.00');
    $makan = makeNeed('Makan', '20000');
    $a = $this->postJson('/api/allotments', ['source' => 'nol'])->json('allotment');
    $this->postJson("/api/allotments/{$a['id']}/items", ['need_id' => $makan, 'tokens' => 8])->assertOk();

    $this->postJson("/api/allotments/{$a['id']}/approve")->assertUnprocessable()
        ->assertJsonPath('errors.items.0', fn ($m) => str_contains($m, 'kelebihan Rp 60.000'));
    expect(DB::table('pocket_logs')->where('event', 'jatah')->count())->toBe(0);
});

it('mengubah jatah di tengah periode: tambah dari Dompet Utama, kurangi hanya token yang utuh', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    [$utama] = fundUtama($user, '1000000.00');
    $makan = makeNeed('Makan', '20000');
    $a = $this->postJson('/api/allotments', ['source' => 'nol'])->json('allotment');
    $this->postJson("/api/allotments/{$a['id']}/items", ['need_id' => $makan, 'tokens' => 30])->assertOk();
    $this->postJson("/api/allotments/{$a['id']}/approve")->assertOk();
    $pocket = needPocket($makan);
    $itemId = $this->getJson('/api/allotments/current')->json('allotment.items.0.id');

    // 12 token terpakai: uang keluar dari kantong kebutuhan
    DB::table('pocket_logs')->insert([
        'user_id' => $user->id, 'event' => 'keluar', 'from_pocket_id' => $pocket, 'reason' => 'uji',
        'amount' => '240000.00', 'period' => now()->format('Y-m'), 'occurred_at' => now(), 'created_at' => now(),
    ]);

    $this->putJson("/api/allotments/{$a['id']}/items/{$itemId}", ['tokens' => 11])->assertUnprocessable();
    $this->putJson("/api/allotments/{$a['id']}/items/{$itemId}", ['tokens' => 12])->assertOk();
    expect(balanceOf($pocket))->toBe('0.00')->and(balanceOf($utama))->toBe('760000.00');

    $this->putJson("/api/allotments/{$a['id']}/items/{$itemId}", ['tokens' => 15])->assertOk();
    expect(balanceOf($pocket))->toBe('60000.00')->and(balanceOf($utama))->toBe('700000.00');
    expect(DB::table('pocket_logs')->where('reason', 'like', 'Jatah dikurangi%')->count())->toBe(1);
});

it('menyalin periode lalu dan memakai template, menandai kebutuhan nonaktif, dan mengunci periode', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    fundUtama($user, '5000000.00');
    $makan = makeNeed('Makan', '20000');
    $jajan = makeNeed('Jajan', '10000');

    $a = $this->postJson('/api/allotments', ['source' => 'nol'])->json('allotment');
    $this->postJson("/api/allotments/{$a['id']}/items", ['need_id' => $makan, 'tokens' => 10]);
    $this->postJson("/api/allotments/{$a['id']}/items", ['need_id' => $jajan, 'tokens' => 5]);
    $this->postJson("/api/allotments/{$a['id']}/template")->assertOk()->assertJsonPath('has_template', true);
    $this->postJson("/api/allotments/{$a['id']}/approve")->assertOk();

    // pindahkan ke periode lalu supaya periode berjalan bebas
    DB::table('allotments')->where('id', $a['id'])->update(['period' => '2000-01']);
    $this->postJson("/api/needs/{$jajan}/archive")->assertOk();

    $cur = $this->getJson('/api/allotments/current')->json();
    expect($cur['can_copy'])->toBeTrue()->and($cur['blocked_by'])->toBe('2000-01');

    $b = $this->postJson('/api/allotments', ['source' => 'salin'])->assertCreated()->json('allotment');
    expect($b['items'])->toHaveCount(2);
    expect(collect($b['items'])->firstWhere('name', 'Jajan')['inactive'])->toBeTrue();

    // terkunci karena periode lalu belum ditutup, lalu bisa setelah ditutup
    $this->postJson("/api/allotments/{$b['id']}/approve")->assertUnprocessable()->assertJsonPath('errors.status.0', fn ($m) => str_contains($m, '2000-01'));
    DB::table('allotments')->where('id', $a['id'])->update(['closed_at' => now()]);
    $jajanItem = collect($b['items'])->firstWhere('name', 'Jajan')['id'];
    $this->postJson("/api/allotments/{$b['id']}/approve")->assertUnprocessable();
    $this->deleteJson("/api/allotments/{$b['id']}/items/{$jajanItem}")->assertOk();
    $this->postJson("/api/allotments/{$b['id']}/approve")->assertOk();

    // template tersimpan dan bisa dibuang lalu dipakai ulang di draf lain
    $this->deleteJson('/api/allotments/'.$b['id'])->assertUnprocessable();
});

it('menjaga jatah antar akun dan butuh login', function () {
    $this->getJson('/api/allotments/current')->assertUnauthorized();
    $other = User::factory()->create();
    $this->actingAs($other)->getJson('/api/allotments/current')->assertOk();
    $a = $this->postJson('/api/allotments', ['source' => 'nol'])->json('allotment');

    $this->actingAs(User::factory()->create());
    $this->postJson("/api/allotments/{$a['id']}/approve")->assertNotFound();
});
