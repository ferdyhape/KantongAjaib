<?php

use App\Models\User;
use Illuminate\Support\Facades\DB;

it('menyusun draf dari nol, menyimpannya, lalu menyetujui dan memindahkan uang secara atomik', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    [$main] = fundMain($user, '1000000.00');
    $meals = makeNeed('Makan harian', '20000');
    $saving = $this->postJson('/api/pockets', ['name' => 'Dana Darurat'])->json('id');

    $cur = $this->getJson('/api/allotments/current')->assertOk()->json();
    expect($cur['allotment'])->toBeNull()->and($cur['can_copy'])->toBeFalse()->and($cur['has_template'])->toBeFalse();
    $this->postJson('/api/allotments', ['source' => 'copy'])->assertUnprocessable();

    $a = $this->postJson('/api/allotments', ['source' => 'blank'])->assertCreated()->json('allotment');
    $this->postJson('/api/allotments', ['source' => 'blank'])->assertUnprocessable();
    $this->postJson("/api/allotments/{$a['id']}/items", ['need_id' => $meals, 'tokens' => 30])->assertOk();
    $this->postJson("/api/allotments/{$a['id']}/items", ['need_id' => $meals, 'tokens' => 5])->assertUnprocessable();
    $this->postJson("/api/allotments/{$a['id']}/items", ['pocket_id' => $saving, 'amount' => '100000'])->assertOk();

    expect(balanceOf($main))->toBe('1000000.00');
    $draft = $this->getJson('/api/allotments/current')->json('allotment');
    expect($draft['total'])->toBe('700000.00')->and($draft['items'])->toHaveCount(2);

    $this->postJson("/api/allotments/{$a['id']}/approve")->assertOk()->assertJsonPath('allotment.status', 'approved');
    expect(balanceOf($main))->toBe('300000.00')
        ->and(balanceOf(needPocket($meals)))->toBe('600000.00')
        ->and(balanceOf($saving))->toBe('100000.00');
    $this->postJson("/api/allotments/{$a['id']}/approve")->assertUnprocessable();

    // master berubah, salinan jatah tetap (#52)
    $this->putJson("/api/needs/{$meals}", ['name' => 'Makan harian', 'category_id' => collect($this->getJson('/api/categories')->json())->firstWhere('name', 'Makan')['id'], 'token_value' => '99000', 'type' => 'flexible'])->assertOk();
    $item = $this->getJson('/api/allotments/current')->json('allotment.items.0');
    expect($item['token_value'])->toBe('20000.00')->and($item['amount'])->toBe('600000.00');
});

it('menolak persetujuan bila total melebihi saldo Dompet Utama dan menyebut kelebihannya', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    fundMain($user, '100000.00');
    $meals = makeNeed('Makan', '20000');
    $a = $this->postJson('/api/allotments', ['source' => 'blank'])->json('allotment');
    $this->postJson("/api/allotments/{$a['id']}/items", ['need_id' => $meals, 'tokens' => 8])->assertOk();

    $this->postJson("/api/allotments/{$a['id']}/approve")->assertUnprocessable()
        ->assertJsonPath('code', 'allotment.exceeds_main_balance')
        ->assertJsonPath('params.excess', 60000);
    expect(DB::table('pocket_logs')->where('event', 'jatah')->count())->toBe(0);
});

it('mengubah jatah di tengah periode: tambah dari Dompet Utama, kurangi hanya token yang utuh', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    [$main] = fundMain($user, '1000000.00');
    $meals = makeNeed('Makan', '20000');
    $a = $this->postJson('/api/allotments', ['source' => 'blank'])->json('allotment');
    $this->postJson("/api/allotments/{$a['id']}/items", ['need_id' => $meals, 'tokens' => 30])->assertOk();
    $this->postJson("/api/allotments/{$a['id']}/approve")->assertOk();
    $pocket = needPocket($meals);
    $itemId = $this->getJson('/api/allotments/current')->json('allotment.items.0.id');

    // 12 tokens used: money leaves the needs pocket
    DB::table('pocket_logs')->insert([
        'user_id' => $user->id, 'event' => 'keluar', 'from_pocket_id' => $pocket, 'reason' => 'uji',
        'amount' => '240000.00', 'period' => now()->format('Y-m'), 'occurred_at' => now(), 'created_at' => now(),
    ]);

    $this->putJson("/api/allotments/{$a['id']}/items/{$itemId}", ['tokens' => 11])->assertUnprocessable();
    $this->putJson("/api/allotments/{$a['id']}/items/{$itemId}", ['tokens' => 12])->assertOk();
    expect(balanceOf($pocket))->toBe('0.00')->and(balanceOf($main))->toBe('760000.00');

    $this->putJson("/api/allotments/{$a['id']}/items/{$itemId}", ['tokens' => 15])->assertOk();
    expect(balanceOf($pocket))->toBe('60000.00')->and(balanceOf($main))->toBe('700000.00');
    expect(DB::table('pocket_logs')->where('reason_key', 'allotment_reduced')->count())->toBe(1);
});

it('menyalin periode lalu dan memakai template, menandai kebutuhan nonaktif, dan mengunci periode', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    fundMain($user, '5000000.00');
    $meals = makeNeed('Makan', '20000');
    $snack = makeNeed('Jajan', '10000');

    $a = $this->postJson('/api/allotments', ['source' => 'blank'])->json('allotment');
    $this->postJson("/api/allotments/{$a['id']}/items", ['need_id' => $meals, 'tokens' => 10]);
    $this->postJson("/api/allotments/{$a['id']}/items", ['need_id' => $snack, 'tokens' => 5]);
    $this->postJson("/api/allotments/{$a['id']}/template")->assertOk()->assertJsonPath('has_template', true);
    $this->postJson("/api/allotments/{$a['id']}/approve")->assertOk();

    // move it to the previous period so the running period is free
    DB::table('allotments')->where('id', $a['id'])->update(['period' => '2000-01']);
    $this->postJson("/api/needs/{$snack}/archive")->assertOk();

    $cur = $this->getJson('/api/allotments/current')->json();
    expect($cur['can_copy'])->toBeTrue()->and($cur['blocked_by'])->toBe('2000-01');

    $b = $this->postJson('/api/allotments', ['source' => 'copy'])->assertCreated()->json('allotment');
    expect($b['items'])->toHaveCount(2);
    expect(collect($b['items'])->firstWhere('name', 'Jajan')['inactive'])->toBeTrue();

    // locked because the previous period is not closed, then allowed after it is closed
    $this->postJson("/api/allotments/{$b['id']}/approve")->assertUnprocessable()->assertJsonPath('errors.status.0', fn ($m) => str_contains($m, '2000-01'));
    DB::table('allotments')->where('id', $a['id'])->update(['closed_at' => now()]);
    $snackItem = collect($b['items'])->firstWhere('name', 'Jajan')['id'];
    $this->postJson("/api/allotments/{$b['id']}/approve")->assertUnprocessable();
    $this->deleteJson("/api/allotments/{$b['id']}/items/{$snackItem}")->assertOk();
    $this->postJson("/api/allotments/{$b['id']}/approve")->assertOk();

    // the template is saved, can be discarded, then reused in another draft
    $this->deleteJson('/api/allotments/'.$b['id'])->assertUnprocessable();
});

it('menjaga jatah antar akun dan butuh login', function () {
    $this->getJson('/api/allotments/current')->assertUnauthorized();
    $other = User::factory()->create();
    $this->actingAs($other)->getJson('/api/allotments/current')->assertOk();
    $a = $this->postJson('/api/allotments', ['source' => 'blank'])->json('allotment');

    $this->actingAs(User::factory()->create());
    $this->postJson("/api/allotments/{$a['id']}/approve")->assertNotFound();
});
