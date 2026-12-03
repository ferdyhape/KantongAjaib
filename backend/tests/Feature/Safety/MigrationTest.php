<?php

use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schema;

/**
 * R1/T3: migrasi bisa naik, turun, dan naik lagi dengan skema yang sama.
 * Dasar untuk migrasi data R3 (nama dan nilai berbahasa Inggris).
 */
function schemaSnapshot(): array
{
    $snap = [];
    foreach (Schema::getTables() as $t) {
        $name = $t['name'];
        if ($name === 'migrations') {
            continue;
        }
        $snap[$name] = collect(Schema::getColumns($name))->map(fn ($c) => $c['name'].':'.$c['type_name'])->sort()->values()->all();
    }
    ksort($snap);

    return $snap;
}

it('menjalankan migrasi turun lalu naik lagi dengan skema identik', function () {
    $before = schemaSnapshot();
    expect($before)->toHaveKeys(['users', 'pockets', 'pocket_logs', 'transactions', 'period_closings']);

    Artisan::call('migrate:rollback', ['--force' => true]);
    Artisan::call('migrate:reset', ['--force' => true]);
    expect(array_keys(schemaSnapshot()))->not->toContain('pockets', 'pocket_logs', 'transactions');

    Artisan::call('migrate', ['--force' => true]);
    expect(schemaSnapshot())->toBe($before);
});

it('memasang kembali trigger append-only setelah migrasi ulang', function () {
    Artisan::call('migrate:reset', ['--force' => true]);
    Artisan::call('migrate', ['--force' => true]);

    $triggers = \DB::select("select name from sqlite_master where type = 'trigger' and tbl_name = 'pocket_logs'");
    expect(collect($triggers)->pluck('name')->all())->toContain('pocket_logs_no_update', 'pocket_logs_no_delete');
})->skip(fn () => \DB::getDriverName() !== 'sqlite', 'Trigger MySQL diuji di job CI MySQL.');
