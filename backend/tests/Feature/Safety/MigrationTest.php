<?php

use App\Models\User;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * R1/T3: migrations can go up, down, and up again with the same schema.
 * Foundation for the R3 data migrations (English names and values).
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
it('menerjemahkan nilai enum lama ke Inggris dan kembali tanpa menyentuh pocket_logs', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    [$main, $leftover, $meals] = allotmentReady($user);
    makeBill('Sewa', '5', '10000');
    $this->postJson('/api/needs', ['name' => 'Jajan', 'category_id' => collect($this->getJson('/api/categories')->json())->firstWhere('name', 'Makan')['id'],
        'token_value' => '10000', 'type' => 'flexible', 'is_shortfall' => true, 'threshold_unit' => 'amount', 'threshold_value' => '5000'])->assertCreated();
    $saving = $this->postJson('/api/pockets', ['name' => 'Dana'])->assertCreated()->json('id');
    $this->postJson('/api/transactions', ['type' => 'income', 'amount' => '5000', 'note' => 'hadiah'])->assertCreated();
    $this->postJson('/api/transactions', ['type' => 'expense', 'amount' => '1000', 'note' => 'parkir'])->assertCreated();
    $this->postJson('/api/transactions', ['type' => 'transfer', 'amount' => '2000', 'note' => 'atur', 'from_pocket_id' => $main, 'to_pocket_id' => $saving])->assertCreated();
    $this->putJson('/api/notification-prefs', ['groups' => ['fixed_costs' => ['mode' => 'off']]])->assertOk();

    $columns = [
        'pockets' => 'kind', 'categories' => 'kind', 'transactions' => 'type', 'needs' => 'type',
        'allotments' => 'source', 'allotment_items' => 'kind', 'notification_prefs' => 'mode',
    ];
    $values = function () use ($columns) {
        $out = [];
        foreach ($columns as $table => $col) {
            $out[$table.'.'.$col] = DB::table($table)->orderBy($col)->pluck($col)->all();
        }
        $out['categories.system_key'] = DB::table('categories')->orderBy('system_key')->pluck('system_key')->all();
        $out['needs.pay_method'] = DB::table('needs')->orderBy('pay_method')->pluck('pay_method')->all();
        $out['needs.threshold_unit'] = DB::table('needs')->orderBy('threshold_unit')->pluck('threshold_unit')->all();

        return $out;
    };
    $logs = fn () => DB::table('pocket_logs')->orderBy('id')->get()->map(fn ($r) => (array) $r)->all();
    $triggers = fn () => collect(DB::getDriverName() === 'sqlite'
        ? DB::select("select name from sqlite_master where type = 'trigger' and tbl_name = 'pocket_logs'")
        : DB::select('select trigger_name as name from information_schema.triggers where event_object_schema = ? and event_object_table = ?', [DB::getDatabaseName(), 'pocket_logs']))
        ->pluck('name')->map(fn ($n) => strtolower($n))->sort()->values()->all();

    $english = $values();
    $logsBefore = $logs();
    $triggersBefore = $triggers();
    expect($english['pockets.kind'])->toContain('main', 'leftover', 'savings', 'shortfall', 'token')
        ->and($english['transactions.type'])->toContain('income', 'expense', 'transfer')
        ->and($english['categories.system_key'])->toContain('salary', 'opening_balance', 'savings_deposit', 'other')
        ->and($english['needs.pay_method'])->toContain('direct')
        ->and($english['needs.threshold_unit'])->toContain('amount')
        ->and($english['allotments.source'])->toBe(['blank'])
        ->and($english['allotment_items.kind'])->toContain('token')
        ->and($english['notification_prefs.mode'])->toBe(['off']);

    $migration = require base_path('database/migrations/2026_12_04_100000_translate_enum_values_to_english.php');

    $migration->down();
    $legacy = $values();
    expect($legacy['pockets.kind'])->toContain('utama', 'sisa', 'tabungan', 'tekor', 'token')
        ->and($legacy['categories.kind'])->toContain('masuk', 'keluar', 'pindah')
        ->and($legacy['categories.system_key'])->toContain('gaji', 'saldo_awal', 'nabung', 'other')
        ->and($legacy['transactions.type'])->toContain('masuk', 'keluar', 'pindah')
        ->and($legacy['needs.type'])->toContain('tetap', 'fleksibel')
        ->and($legacy['needs.pay_method'])->toContain('langsung')
        ->and($legacy['needs.threshold_unit'])->toContain('rupiah')
        ->and($legacy['allotments.source'])->toBe(['nol'])
        ->and($legacy['notification_prefs.mode'])->toBe(['mati'])
        ->and(DB::table('notification_groups')->whereIn('default_mode', ['off'])->count())->toBe(0);
    expect($logs())->toBe($logsBefore)->and($triggers())->toBe($triggersBefore);

    $migration->up();
    $migration->up();
    expect($values())->toBe($english)->and($logs())->toBe($logsBefore)->and($triggers())->toBe($triggersBefore);
});
