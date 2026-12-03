<?php

use App\Models\Category;
use App\Models\Notification;
use App\Models\User;
use App\Services\Accounts\AccountDefaults;
use App\Services\Notifications\NotificationEngine;
use App\Services\Notifications\NotificationMailer;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;

afterEach(fn () => Carbon::setTestNow());

it('pengaturan grup pengguna mengalahkan bawaan jenis, dan pengaturan jenis mengalahkan grup', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    $type = DB::table('notification_types')->first();
    DB::table('notification_types')->where('key', $type->key)->update(['default_mode' => 'email']);

    expect(NotificationEngine::config($user->fresh())[$type->key]['mode'])->toBe('email');

    $this->putJson('/api/notification-prefs', ['groups' => [$type->group_key => ['mode' => 'off']]])->assertOk();
    expect(NotificationEngine::config($user->fresh())[$type->key]['mode'])->toBe('off');

    $this->putJson('/api/notification-prefs', ['types' => [$type->key => ['mode' => 'app']]])->assertOk();
    expect(NotificationEngine::config($user->fresh())[$type->key]['mode'])->toBe('app');
});

it('email notifikasi menaut ke frontend_url, bukan app.url', function () {
    Mail::fake();
    config(['app.url' => 'https://api.example.test', 'app.frontend_url' => 'https://app.example.test']);
    Carbon::setTestNow('2027-01-17 02:00:00');
    $user = User::factory()->create();
    $this->actingAs($user);
    $user->settings()->create(['notification_email' => 'a@example.test', 'default_send_hour' => 9, 'timezone' => 'Asia/Jakarta']);
    makeBill('Kos', '20', '1500000');
    NotificationEngine::evaluate($user->fresh());

    NotificationMailer::send($user->fresh());

    $reflect = new ReflectionMethod(NotificationMailer::class, 'url');
    $n = Notification::where('user_id', $user->id)->first();
    expect($reflect->invoke(null, $n))->toStartWith('https://app.example.test/');
});

it('cadangan CSV tidak memuat tabel kode verifikasi', function () {
    config(['auth.backup_emails' => ['a@b.test']]);
    $user = User::factory()->create(['email' => 'a@b.test']);
    $file = $this->actingAs($user)->get('/api/backup/csv')->assertOk()->streamedContent();
    $tmp = tempnam(sys_get_temp_dir(), 't');
    file_put_contents($tmp, $file);
    $zip = new ZipArchive;
    $zip->open($tmp);
    expect($zip->locateName('email_verifications.csv'))->toBeFalse();
    $zip->close();
    unlink($tmp);
});

it('tujuh kategori bawaan punya system_key tetapi tetap boleh diubah dan diarsipkan', function () {
    $user = User::factory()->create();
    AccountDefaults::ensure($user);

    $keys = Category::where('user_id', $user->id)->whereNotNull('system_key')->pluck('system_key')->all();
    expect($keys)->toContain(...AccountDefaults::DEFAULT_KEYS);

    $food = Category::where('user_id', $user->id)->where('system_key', 'food')->first();
    expect($food->locked)->toBeFalse();
    $this->actingAs($user)->putJson('/api/categories/'.$food->id, ['name' => 'Makanan', 'kind' => 'expense'])->assertOk();
    $this->postJson('/api/categories/'.$food->id.'/archive')->assertSuccessful();
});

it('migrasi backfill memberi key pada kategori lama dan bisa dibalik', function () {
    $user = User::factory()->create();
    AccountDefaults::ensure($user);
    DB::table('categories')->whereIn('system_key', AccountDefaults::DEFAULT_KEYS)->update(['system_key' => null, 'kind' => 'keluar']);

    $migration = require base_path('database/migrations/2026_12_04_090000_add_system_keys_to_default_categories.php');
    $migration->up();
    expect(DB::table('categories')->where('user_id', $user->id)->where('name', 'Makan')->value('system_key'))->toBe('food')
        ->and(DB::table('categories')->where('user_id', $user->id)->where('name', 'Kesehatan')->value('system_key'))->toBe('health');

    $migration->up();
    expect(DB::table('categories')->where('user_id', $user->id)->where('system_key', 'food')->count())->toBe(1);

    $migration->down();
    expect(DB::table('categories')->where('user_id', $user->id)->whereIn('system_key', AccountDefaults::DEFAULT_KEYS)->count())->toBe(0);
});
