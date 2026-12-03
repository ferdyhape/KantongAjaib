<?php

use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * R1/T3: migrasi bisa naik, turun, dan naik lagi dengan skema yang sama.
 * Dasar untuk migrasi data R3 (nama dan nilai berbahasa Inggris).
 */
function schemaSnapshot(): array
{
    $snap = [];
    foreach (Schema::getTables(DB::getDriverName() === 'mysql' ? DB::getDatabaseName() : null) as $t) {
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

    $triggers = DB::getDriverName() === 'sqlite'
        ? DB::select("select name from sqlite_master where type = 'trigger' and tbl_name = 'pocket_logs'")
        : DB::select('select trigger_name as name from information_schema.triggers where event_object_schema = ? and event_object_table = ?', [DB::getDatabaseName(), 'pocket_logs']);
    expect(collect($triggers)->pluck('name')->map(fn ($n) => strtolower($n))->all())->toContain('pocket_logs_no_update', 'pocket_logs_no_delete');
});