<?php

use App\Models\User;
use Illuminate\Support\Carbon;

afterEach(fn () => Carbon::setTestNow());

it('menolak Tutup Bulan sebelum periode berakhir', function () {
    Carbon::setTestNow('2027-01-10 09:00:00');
    $user = User::factory()->create();
    $this->actingAs($user);
    allotmentReady($user);

    $p = $this->getJson('/api/period/close')->assertOk()->json();
    expect($p['target']['period'])->toBe('2027-01')->and($p['target']['closable'])->toBeFalse();
    $this->postJson('/api/period/close', [])->assertStatus(422)->assertJsonValidationErrors('period');
});

it('menutup periode: sisa token ke Sisa, pecahan Utama, potret tersimpan, dan periode terkunci', function () {
    Carbon::setTestNow('2027-01-10 09:00:00');
    $user = User::factory()->create();
    $this->actingAs($user);
    [$main, $leftover, $meals, $pocket] = allotmentReady($user, '1000000.00', 5);
    $this->postJson('/api/transactions', ['type' => 'token', 'need_id' => $meals, 'tokens' => 1, 'paid' => '15000'])->assertCreated();
    $txId = $this->getJson('/api/transactions')->json('0.id') ?? $this->getJson('/api/transactions')->json('data.0.id');

    Carbon::setTestNow('2027-02-02 09:00:00');
    $p = $this->getJson('/api/period/close')->assertOk()->json();
    expect($p['target']['closable'])->toBeTrue()
        ->and($p['leftover'])->toHaveCount(1)
        ->and($p['summary']['change'])->toBe('5000.00');

    $before = (float) balanceOf($main);
    $this->postJson('/api/period/close', ['main_split' => [['pocket_id' => $leftover, 'amount' => '999999999']]])->assertStatus(422);
    $this->postJson('/api/period/close', ['main_split' => [['pocket_id' => $leftover, 'amount' => '100000']]])->assertCreated();

    expect((float) balanceOf($pocket))->toBe(0.0)
        ->and((float) balanceOf($main))->toBe($before - 100000.0)
        ->and((float) balanceOf($leftover))->toBeGreaterThan(80000.0);

    $list = $this->getJson('/api/period/closings')->assertOk()->json();
    expect($list)->toHaveCount(1);
    $detail = $this->getJson('/api/period/closings/'.$list[0]['id'])->assertOk()->json();
    expect($detail['summary']['closing']['main_buckets'])->toHaveCount(1)
        ->and($detail['summary']['comparison'])->toBeNull();
    $this->get('/api/period/closings/'.$list[0]['id'].'/csv')->assertOk();
    $this->getJson('/api/period/close')->assertJson(['target' => null]);

    if ($txId) {
        $this->postJson("/api/transactions/{$txId}/reverse")->assertStatus(422);
    }
});

it('meminta persetujuan bila ada tagihan token belum dibayar dan menandainya di potret', function () {
    Carbon::setTestNow('2027-01-10 09:00:00');
    $user = User::factory()->create();
    $this->actingAs($user);
    allotmentReady($user);
    $cat = collect($this->getJson('/api/categories')->json())->firstWhere('name', 'Makan')['id'];
    $this->postJson('/api/needs', ['name' => 'Internet', 'category_id' => $cat, 'token_value' => '300000', 'type' => 'fixed', 'pay_method' => 'token', 'due_day' => 10])->assertCreated();

    Carbon::setTestNow('2027-02-02 09:00:00');
    $this->postJson('/api/period/close', [])->assertStatus(422)->assertJsonValidationErrors('accept_unpaid');
    $res = $this->postJson('/api/period/close', ['accept_unpaid' => true])->assertCreated()->json();
    expect($res['summary']['unpaid_token_bills'][0]['note_key'])->toBe('unpaid_when_closed');
});
