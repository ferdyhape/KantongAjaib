<?php

use App\Models\User;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

/** R1/T10: double close, a period with a start date other than 1, and the account:reset-password command. */
afterEach(fn () => Carbon::setTestNow());

it('menolak penutupan ganda untuk periode yang sama', function () {
    Carbon::setTestNow('2027-01-10 09:00:00');
    $user = User::factory()->create();
    $this->actingAs($user);
    allotmentReady($user);

    Carbon::setTestNow('2027-02-02 09:00:00');
    $this->postJson('/api/period/close', ['main_split' => []])->assertCreated();
    $this->postJson('/api/period/close', ['main_split' => []])->assertStatus(422)->assertJsonValidationErrors('period');

    expect($this->getJson('/api/period/closings')->json())->toHaveCount(1);
});

it('menutup periode berdasarkan tanggal mulai periode akun (bukan tanggal 1)', function () {
    Carbon::setTestNow('2027-01-20 09:00:00');
    $user = User::factory()->create();
    $this->actingAs($user);
    $user->settings()->updateOrCreate([], ['period_start_day' => 15]);
    allotmentReady($user);

    $target = $this->getJson('/api/period/close')->assertOk()->json('target');
    expect($target['period'])->toBe('2027-01')->and($target['closable'])->toBeFalse();

    Carbon::setTestNow('2027-02-14 09:00:00');
    expect($this->getJson('/api/period/close')->json('target.closable'))->toBeFalse();

    Carbon::setTestNow('2027-02-15 09:00:00');
    expect($this->getJson('/api/period/close')->json('target.closable'))->toBeTrue();
});

it('account:reset-password mengganti kata sandi dan menghapus sesi lama', function () {
    $user = User::factory()->create(['email' => 'lupa@example.test']);
    DB::table('sessions')->insert(['id' => 'sess1', 'user_id' => $user->id, 'payload' => '', 'last_activity' => time()]);

    $this->artisan('account:reset-password', ['email' => 'lupa@example.test'])
        ->expectsQuestion('Kata sandi baru (minimal 8 karakter)', 'sandi-baru-123')
        ->expectsOutput('Kata sandi diubah; sesi lama dihapus.')
        ->assertSuccessful();

    expect(Hash::check('sandi-baru-123', $user->fresh()->password))->toBeTrue()
        ->and(DB::table('sessions')->where('user_id', $user->id)->count())->toBe(0);
});

it('account:reset-password menolak akun tidak ada dan kata sandi terlalu pendek', function () {
    $this->artisan('account:reset-password', ['email' => 'tidak-ada@example.test'])
        ->expectsOutput('Akun tidak ditemukan.')
        ->assertFailed();

    $user = User::factory()->create(['email' => 'pendek@example.test']);
    $old = $user->password;
    $this->artisan('account:reset-password', ['email' => 'pendek@example.test'])
        ->expectsQuestion('Kata sandi baru (minimal 8 karakter)', 'pendek')
        ->expectsOutput('Kata sandi minimal 8 karakter.')
        ->assertFailed();

    expect($user->fresh()->password)->toBe($old);
});
