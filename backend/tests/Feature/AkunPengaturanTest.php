<?php

use App\Models\User;

beforeEach(function () {
    $this->user = User::factory()->create(['email' => 'a@b.test', 'password' => 'rahasia123']);
});

it('menolak data tanpa login', function () {
    $this->getJson('/api/me')->assertUnauthorized();
    $this->getJson('/api/settings')->assertUnauthorized();
    $this->putJson('/api/settings', ['period_start_day' => 5])->assertUnauthorized();
});

it('login dengan sandi benar dan menolak sandi salah', function () {
    $this->withHeader('Referer', 'http://localhost')->postJson('/api/login', ['email' => 'a@b.test', 'password' => 'salah'])
        ->assertUnprocessable()->assertJsonValidationErrors('email');

    $this->withHeader('Referer', 'http://localhost')->postJson('/api/login', ['email' => 'a@b.test', 'password' => 'rahasia123'])
        ->assertOk()->assertJsonPath('email', 'a@b.test');
});

it('menyimpan dan membaca pengaturan milik sendiri', function () {
    $this->actingAs($this->user)->putJson('/api/settings', [
        'period_start_day' => 25,
        'timezone' => 'Asia/Jakarta',
        'default_send_hour' => 8,
        'kantong_sisa_threshold' => 500000,
        'notification_email' => 'x@y.test',
    ])->assertOk()->assertJsonPath('period_start_day', 25);

    $this->actingAs($this->user)->getJson('/api/settings')
        ->assertOk()
        ->assertJsonPath('timezone', 'Asia/Jakarta')
        ->assertJsonPath('kantong_sisa_threshold', '500000.00');
});

it('menolak tanggal mulai di luar 1-28 dan zona waktu tidak valid', function () {
    $this->actingAs($this->user)->putJson('/api/settings', ['period_start_day' => 29])
        ->assertJsonValidationErrors('period_start_day');
    $this->actingAs($this->user)->putJson('/api/settings', ['period_start_day' => 1, 'timezone' => 'Mars/Olympus'])
        ->assertJsonValidationErrors('timezone');
});

it('cadangan butuh login dan CSV tidak memuat kata sandi', function () {
    config(['auth.backup_emails' => ['a@b.test']]);
    $this->getJson('/api/backup/csv')->assertUnauthorized();
    $this->getJson('/api/backup/sql')->assertUnauthorized();

    $file = $this->actingAs($this->user)->get('/api/backup/csv')->assertOk()->streamedContent();
    $tmp = tempnam(sys_get_temp_dir(), 't');
    file_put_contents($tmp, $file);
    $zip = new ZipArchive;
    $zip->open($tmp);
    expect($zip->getFromName('users.csv'))->toContain('a@b.test')->not->toContain('password');
    expect($zip->locateName('sessions.csv'))->toBeFalse();
    $zip->close();
    unlink($tmp);
});

it('perintah account:create menolak email yang sudah terdaftar', function () {
    User::query()->delete();
    $this->artisan('account:create', ['email' => 'p@q.test'])
        ->expectsQuestion('Kata sandi (minimal 8 karakter)', 'sandi12345')->assertSuccessful();
    expect(User::first()->settings)->not->toBeNull();

    $this->artisan('account:create', ['email' => 'p@q.test'])->assertFailed();
});
