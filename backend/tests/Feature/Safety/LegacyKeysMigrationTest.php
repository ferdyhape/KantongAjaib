<?php

use App\Models\User;
use App\Services\Notifications\NotificationEngine;
use App\Services\Periods\SnapshotVocab;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/** R3c: old columns, stored values, and period snapshots remain readable. */
function pocketLogTriggers(): array
{
    return collect(DB::getDriverName() === 'sqlite'
        ? DB::select("select name from sqlite_master where type = 'trigger' and tbl_name = 'pocket_logs'")
        : DB::select('select trigger_name as name from information_schema.triggers where event_object_schema = ? and event_object_table = ?', [DB::getDatabaseName(), 'pocket_logs']))
        ->pluck('name')->map(fn ($n) => strtolower($n))->sort()->values()->all();
}

it('menerjemahkan kolom dan kunci tersimpan lama ke Inggris, idempoten dan bisa dibalik', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    [$main, , $meals] = allotmentReady($user);
    $this->postJson('/api/transactions', ['type' => 'income', 'amount' => '5000', 'note' => 'hadiah'])->assertCreated();
    $this->postJson('/api/notifications')->status();
    NotificationEngine::evaluate($user->fresh());
    $user->settings()->updateOrCreate([], ['leftover_threshold' => 123000]);
    DB::table('notifications')->insert([
        'user_id' => $user->id, 'type_key' => 'bill_due', 'title' => 't', 'body' => 'b', 'dedupe_key' => 'bill_due:9:2027-01', 'created_at' => now(), 'updated_at' => now(),
    ]);
    $this->putJson('/api/notification-prefs', ['groups' => ['fixed_costs' => ['mode' => 'off']], 'types' => ['token_depleted' => ['mode' => 'off']]])->assertOk();

    $logs = DB::table('pocket_logs')->orderBy('id')->get()->map(fn ($r) => (array) $r)->all();
    $triggers = pocketLogTriggers();
    $migration = require base_path('database/migrations/2026_12_04_110000_rename_columns_and_stored_keys_to_english.php');

    $migration->down();
    expect(Schema::hasColumn('user_settings', 'kantong_sisa_threshold'))->toBeTrue()
        ->and(Schema::hasColumn('user_settings', 'leftover_threshold'))->toBeFalse()
        ->and(Schema::hasColumn('needs', 'is_tekor'))->toBeTrue()
        ->and(DB::table('user_settings')->value('kantong_sisa_threshold'))->toEqual(123000)
        ->and(DB::table('notification_groups')->where('key', 'biaya_tetap')->exists())->toBeTrue()
        ->and(DB::table('notification_groups')->where('key', 'fixed_costs')->exists())->toBeFalse()
        ->and(DB::table('notification_types')->where('key', 'jatuh_tempo')->value('group_key'))->toBe('biaya_tetap')
        ->and(DB::table('notification_prefs')->where('key', 'token_habis')->exists())->toBeTrue()
        ->and(DB::table('notifications')->where('dedupe_key', 'jatuh_tempo:9:2027-01')->where('type_key', 'jatuh_tempo')->exists())->toBeTrue();
    $migration->down();

    $migration->up();
    $migration->up();
    expect(Schema::hasColumn('user_settings', 'leftover_threshold'))->toBeTrue()
        ->and(Schema::hasColumn('needs', 'is_shortfall'))->toBeTrue()
        ->and(DB::table('user_settings')->value('leftover_threshold'))->toEqual(123000)
        ->and(DB::table('notification_groups')->where('key', 'biaya_tetap')->exists())->toBeFalse()
        ->and(DB::table('notification_types')->where('key', 'bill_due')->value('group_key'))->toBe('fixed_costs')
        ->and(DB::table('notification_types')->whereIn('key', ['jatuh_tempo', 'token_habis', 'gaji'])->count())->toBe(0)
        ->and(DB::table('notifications')->where('dedupe_key', 'bill_due:9:2027-01')->where('type_key', 'bill_due')->exists())->toBeTrue()
        ->and(DB::table('pocket_logs')->orderBy('id')->get()->map(fn ($r) => (array) $r)->all())->toBe($logs)
        ->and(pocketLogTriggers())->toBe($triggers);
});

it('membaca potret periode lama dengan kunci Indonesia sebagai kunci Inggris', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    $legacy = [
        'kembalian' => '5000.00', 'tekor_used' => '1000.00',
        'penutupan' => ['sisa_dipindah' => [['pocket_id' => 1, 'amount' => '10.00']], 'pecahan_utama' => [['pocket_id' => 2, 'amount' => '20.00']], 'utama_terbawa' => '800000.00'],
        'unpaid_token_bills' => [['need_id' => 3, 'catatan' => 'belum dibayar']],
    ];

    $new = SnapshotVocab::modernize($legacy);
    expect($new['change'])->toBe('5000.00')->and($new['shortfall_used'])->toBe('1000.00')
        ->and($new['closing']['main_buckets'][0]['amount'])->toBe('20.00')
        ->and($new['closing']['leftover_moved'])->toHaveCount(1)
        ->and($new['closing']['main_carried'])->toBe('800000.00')
        ->and($new['unpaid_token_bills'][0]['note'])->toBe('belum dibayar')
        ->and($new['unpaid_token_bills'][0])->not->toHaveKey('note_key')
        ->and($new)->not->toHaveKeys(['kembalian', 'tekor_used', 'penutupan'])
        ->and(SnapshotVocab::modernize($new))->toBe($new);

    allotmentReady($user);
    $id = DB::table('period_closings')->insertGetId([
        'user_id' => $user->id, 'period' => '2027-01', 'allotment_id' => DB::table('allotments')->value('id'),
        'summary' => json_encode($legacy), 'closed_at' => now(), 'created_at' => now(), 'updated_at' => now(),
    ]);
    $detail = $this->getJson("/api/period/closings/{$id}")->assertOk()->json();
    expect($detail['summary']['change'])->toBe('5000.00')->and($detail['summary']['closing']['main_carried'])->toBe('800000.00');
});
