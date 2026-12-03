<?php

use App\Models\PocketLog;
use App\Models\User;
use App\Services\Ledger\PocketLogVocab;
use Illuminate\Support\Carbon;

/**
 * R1/T8: kontrak enum lintas lapisan. Daftar kanonik ada di berkas ini (satu sumber);
 * dicocokkan ke union TS di frontend/src/api/api.ts, literal di kode backend, dan data hasil skenario.
 * Saat rombak R3, ubah daftar di sini bersama kode: uji gagal bila ada lapisan yang tertinggal.
 */
const ENUM_CONTRACT = [
    'pocket_kind' => ['main', 'token', 'shortfall', 'leftover', 'savings'],
    'need_type' => ['fixed', 'flexible'],
    'pay_method' => ['direct', 'token'],
    'freq_unit' => ['day', 'week', 'month'],
    'allotment_source' => ['blank', 'copy', 'template'],
    'transaction_type' => ['token', 'income', 'expense', 'transfer'],
    'log_event' => ['allotment', 'transfer', 'expense', 'income', 'use_token', 'change', 'reversal', 'repayment', 'shortfall_close'],
    // Tidak ditulis kode app saat ini (hanya seeder/data), tetapi punya label di katalog i18n (log.events).
    'log_event_legacy' => ['opening_balance'],
    'verdict' => ['under_budget', 'over_budget', 'on_budget'],
    'notif_mode' => ['off', 'app', 'email'],
];

function apiTs(): string
{
    return file_get_contents(base_path('../frontend/src/api/api.ts'));
}

function appSource(): string
{
    $src = '';
    foreach (new RecursiveIteratorIterator(new RecursiveDirectoryIterator(app_path(), FilesystemIterator::SKIP_DOTS)) as $f) {
        if ($f->getExtension() === 'php') {
            $src .= file_get_contents($f->getPathname());
        }
    }

    return $src;
}

it('memuat setiap nilai enum frontend sebagai literal union di api.ts', function () {
    $ts = apiTs();
    foreach (['pocket_kind', 'need_type', 'pay_method', 'freq_unit', 'allotment_source', 'transaction_type', 'verdict', 'notif_mode'] as $enum) {
        foreach (ENUM_CONTRACT[$enum] as $value) {
            expect($ts)->toContain("'{$value}'");
        }
    }
});

it('memakai di backend hanya nilai yang ada di kontrak (event log dan jenis kantong)', function () {
    $src = appSource();

    preg_match_all("/'event'\s*=>\s*'([a-z_]+)'/", $src, $m);
    expect(array_diff(array_unique($m[1]), ENUM_CONTRACT['log_event']))->toBe([]);

    preg_match_all("/'event'\s*=>\s*\\\$[a-zA-Z]+\s*\?\s*'([a-z_]+)'\s*:\s*'([a-z_]+)'/", $src, $m2);
    expect(array_diff(array_merge($m2[1], $m2[2]), ENUM_CONTRACT['log_event']))->toBe([]);

    preg_match_all("/'kind'\s*=>\s*'([a-z_]+)'/", $src, $k);
    expect(array_diff(array_unique($k[1]), ENUM_CONTRACT['pocket_kind']))->toBe([]);

    foreach (ENUM_CONTRACT['log_event'] as $event) {
        expect($src)->toContain("'{$event}'");
    }
});

it('memberi label di LogList.tsx untuk setiap event log, termasuk event warisan', function () {
    $tsx = file_get_contents(base_path('../frontend/src/features/log/LogList.tsx'));
    $events = json_decode(file_get_contents(base_path('../frontend/src/i18n/locales/id.json')), true)['log']['events'];
    foreach (array_merge(ENUM_CONTRACT['log_event'], ENUM_CONTRACT['log_event_legacy']) as $event) {
        expect($events)->toHaveKey($event);
    }
    foreach (array_keys(PocketLogVocab::EVENTS) as $old) {
        expect($tsx)->toContain($old); // pemetaan baca untuk baris log lama
    }
});

it('menyimpan hanya nilai kontrak pada data hasil skenario', function () {
    Carbon::setTestNow(Carbon::parse('2026-12-15 10:00:00', 'Asia/Jakarta'));
    $user = User::factory()->create();
    $this->actingAs($user);
    [$main, , $meals] = allotmentReady($user);
    $this->postJson('/api/transactions', ['type' => 'token', 'need_id' => $meals, 'tokens' => 1, 'paid' => '20000'])->assertCreated();
    makeBill('Listrik', '20', '150000');

    expect(PocketLog::pluck('event')->unique()->diff(array_merge(ENUM_CONTRACT['log_event'], ENUM_CONTRACT['log_event_legacy']))->all())->toBe([])
        ->and(collect($this->getJson('/api/pockets')->json())->pluck('kind')->unique()->diff(ENUM_CONTRACT['pocket_kind'])->all())->toBe([])
        ->and(collect($this->getJson('/api/needs')->json())->pluck('type')->unique()->diff(ENUM_CONTRACT['need_type'])->all())->toBe([])
        ->and(collect($this->getJson('/api/transactions')->json('data') ?? $this->getJson('/api/transactions')->json())->pluck('type')->unique()->diff(ENUM_CONTRACT['transaction_type'])->all())->toBe([]);
    Carbon::setTestNow();
});
