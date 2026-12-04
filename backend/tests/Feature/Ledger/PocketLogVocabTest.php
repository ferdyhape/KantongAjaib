<?php

use App\Models\User;
use App\Services\Ledger\PocketLogVocab;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

afterEach(fn () => Carbon::setTestNow());

/** Two identical users; one uses old log values (Indonesian, inserted directly), the other new values. */
function userWithLogs(bool $legacy): array
{
    $user = User::factory()->create();
    test()->actingAs($user);
    [$main, $leftover, $meals] = allotmentReady($user, '1000000.00', 5);
    $savings = collect(test()->getJson('/api/pockets')->json())->firstWhere('kind', 'savings')['id'] ?? $leftover;
    $row = fn (string $oldEvent, string $newEvent, array $flags, array $o) => DB::table('pocket_logs')->insert($o + [
        'user_id' => $user->id, 'event' => $legacy ? $oldEvent : $newEvent, 'reason' => 'uji', 'need_id' => $meals, 'period' => '2027-01',
        'flags' => $flags ? json_encode($legacy ? $flags['old'] : $flags['new']) : null, 'occurred_at' => now(), 'created_at' => now(),
    ]);
    $row('kembalian', 'change', [], ['from_pocket_id' => $main, 'to_pocket_id' => $leftover, 'amount' => '7000.00']);
    $row('tutup_kekurangan', 'shortfall_close', ['old' => ['saran' => 'diterima', 'pinjaman' => true], 'new' => ['suggestion' => 'accepted', 'loan' => true]],
        ['from_pocket_id' => $savings, 'amount' => '3000.00']);
    $row('pengembalian', 'repayment', ['old' => ['pengembalian' => true], 'new' => ['repayment' => true]],
        ['from_pocket_id' => $main, 'to_pocket_id' => $savings, 'amount' => '1000.00']);

    return [$user, $main, $meals];
}

it('memperlakukan log berisi nilai lama dan baru secara setara di log, laporan, dan filter', function () {
    Carbon::setTestNow('2027-01-10 09:00:00');
    [$old, , $oldNeed] = userWithLogs(true);
    $oldLog = collect($this->getJson('/api/log')->json('data'));
    $oldReport = $this->getJson('/api/reports')->assertOk()->json();
    $oldFilter = $this->getJson('/api/log?event=change')->json('data');
    $oldPrev = $this->getJson('/api/period/close')->assertOk()->json();

    [$new, , $newNeed] = userWithLogs(false);
    $newLog = collect($this->getJson('/api/log')->json('data'));
    $newReport = $this->getJson('/api/reports')->assertOk()->json();
    $newFilter = $this->getJson('/api/log?event=change')->json('data');
    $newPrev = $this->getJson('/api/period/close')->assertOk()->json();
    expect($oldPrev['summary'])->toBe($newPrev['summary']);

    $shape = fn ($logs) => $logs->map(fn ($l) => [$l['event'], collect($l['flags'])->sortKeys()->all(), $l['amount']])->all();
    expect($shape($oldLog))->toBe($shape($newLog))
        ->and($oldLog->pluck('event')->all())->not->toContain('kembalian', 'tutup_kekurangan', 'pengembalian')
        ->and($oldLog->firstWhere('event', 'shortfall_close')['flags'])->toEqual(['suggestion' => 'accepted', 'loan' => true])
        ->and($oldFilter)->toHaveCount(1)->and($newFilter)->toHaveCount(1);

    $cell = fn ($r, $need) => collect($r['needs'])->firstWhere('need_id', $need)['cells'][0];
    expect($cell($oldReport, $oldNeed)['change'])->toBe($cell($newReport, $newNeed)['change'])->toBe('7000.00')
        ->and($cell($oldReport, $oldNeed)['shortfall'])->toBe($cell($newReport, $newNeed)['shortfall'])->toBe('3000.00')
        ->and($oldReport['totals'])->toBe($newReport['totals']);
});

it('memetakan kosakata lama ke baru dan mengembalikan semua ejaan untuk filter SQL', function () {
    expect(PocketLogVocab::event('kembalian'))->toBe('change')->and(PocketLogVocab::event('change'))->toBe('change')
        ->and(PocketLogVocab::eventSpellings('shortfall_close'))->toBe(['shortfall_close', 'tutup_kekurangan'])
        ->and(PocketLogVocab::eventSpellings('tutup_kekurangan'))->toBe(['shortfall_close', 'tutup_kekurangan'])
        ->and(PocketLogVocab::flags(['saran' => 'dipilih_sendiri', 'token_tambahan' => 2, 'tanggal_asli' => '2026-11-20']))
        ->toBe(['suggestion' => 'self_selected', 'extra_token' => 2, 'original_date' => '2026-11-20'])
        ->and(PocketLogVocab::hasFlag('{"pinjaman":true}', 'loan'))->toBeTrue()
        ->and(PocketLogVocab::hasFlag(null, 'loan'))->toBeFalse();
});
