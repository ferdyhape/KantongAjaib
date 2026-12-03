<?php

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use App\Mail\VerificationCode;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Password;

it('mendaftar, memverifikasi email dengan kode, lalu masuk dan menyiapkan data awal akun', function () {
    Mail::fake();
    $this->withHeader('Referer', 'http://localhost')->postJson('/api/register', registrationPayload())
        ->assertStatus(202)->assertJsonPath('status', 'verify');
    $this->getJson('/api/me')->assertUnauthorized();
    $code = sentCode();
    $this->postJson('/api/verify-email', ['email' => 'rina@example.test', 'code' => $code])
        ->assertOk()->assertJsonPath('email', 'rina@example.test');

    $user = User::where('email', 'rina@example.test')->firstOrFail();
    expect($user->password)->not->toBe('rahasia123')
        ->and($user->pockets()->count())->toBe(2)
        ->and($user->categories()->count())->toBeGreaterThan(5)
        ->and($user->settings()->exists())->toBeTrue();
    $this->getJson('/api/me')->assertOk()->assertJsonPath('id', $user->id);
});

it('menolak kode salah, kedaluwarsa, dan terlalu banyak percobaan', function () {
    Mail::fake();
    $this->postJson('/api/register', registrationPayload())->assertStatus(202);
    $code = sentCode();
    $wrong = $code === '000000' ? '111111' : '000000';

    $this->postJson('/api/verify-email', ['email' => 'rina@example.test', 'code' => $wrong])->assertUnprocessable()->assertJsonValidationErrors('code');
    $this->travel(11)->minutes();
    $this->postJson('/api/verify-email', ['email' => 'rina@example.test', 'code' => $code])->assertUnprocessable();
    $this->travelBack();

    $this->postJson('/api/verify-email/resend', ['email' => 'rina@example.test'])->assertUnprocessable();
    $this->travel(2)->minutes();
    $this->postJson('/api/verify-email/resend', ['email' => 'rina@example.test'])->assertOk();
    $fresh = null;
    Mail::assertSent(VerificationCode::class, function ($m) use (&$fresh) {
        $fresh = $m->code;

        return true;
    });
    for ($i = 0; $i < 5; $i++) {
        $this->postJson('/api/verify-email', ['email' => 'rina@example.test', 'code' => $wrong === $fresh ? '222222' : $wrong])->assertUnprocessable();
    }
    $this->postJson('/api/verify-email', ['email' => 'rina@example.test', 'code' => $fresh])->assertUnprocessable();
});

it('login akun belum terverifikasi dijawab 409 dan mengirim kode', function () {
    Mail::fake();
    User::factory()->unverified()->create(['email' => 'rina@example.test', 'password' => 'rahasia123']);

    $this->withHeader('Referer', 'http://localhost')->postJson('/api/login', ['email' => 'rina@example.test', 'password' => 'rahasia123'])->assertStatus(409);
    Mail::assertSent(VerificationCode::class);
    $this->getJson('/api/me')->assertUnauthorized();
});

it('mendaftar dengan email akun yang belum terverifikasi menimpa akun kosong itu', function () {
    Mail::fake();
    $old = User::factory()->unverified()->create(['email' => 'rina@example.test', 'name' => 'Lama']);

    $this->postJson('/api/register', registrationPayload())->assertStatus(202);
    expect(User::where('email', 'rina@example.test')->count())->toBe(1)
        ->and($old->fresh()->name)->toBe('Rina');
});

it('menolak pendaftaran tidak valid atau email ganda', function () {
    User::factory()->create(['email' => 'rina@example.test']);

    $this->postJson('/api/register', registrationPayload())->assertUnprocessable()->assertJsonValidationErrors('email');
    $this->postJson('/api/register', registrationPayload(['email' => 'baru@example.test', 'password' => 'pendek', 'password_confirmation' => 'pendek']))->assertUnprocessable()->assertJsonValidationErrors('password');
    $this->postJson('/api/register', registrationPayload(['name' => '', 'email' => 'x']))->assertUnprocessable()->assertJsonValidationErrors(['name', 'email']);
});

it('menutup pendaftaran lewat konfigurasi', function () {
    config(['auth.registration_enabled' => false]);

    $this->postJson('/api/register', registrationPayload())->assertForbidden();
    $this->getJson('/api/health')->assertJsonPath('registration', false);
});

it('mengirim tautan atur ulang tanpa membocorkan email terdaftar', function () {
    Notification::fake();
    $user = User::factory()->create(['email' => 'a@b.test']);

    $this->postJson('/api/forgot-password', ['email' => 'a@b.test'])->assertOk();
    $this->postJson('/api/forgot-password', ['email' => 'tidak@ada.test'])->assertOk();

    Notification::assertSentTo($user, ResetPassword::class);
    Notification::assertCount(1);
});

it('tautan di email membuka halaman atur ulang di SPA', function () {
    Notification::fake();
    config(['app.frontend_url' => 'https://kantong.test']);
    $user = User::factory()->create(['email' => 'a@b.test']);
    $this->postJson('/api/forgot-password', ['email' => 'a@b.test'])->assertOk();

    Notification::assertSentTo($user, ResetPassword::class, function (ResetPassword $n) use ($user) {
        $mail = $n->toMail($user);

        return str_starts_with($mail->actionUrl, 'https://kantong.test/reset-password?token=')
            && str_contains($mail->actionUrl, 'email=a%40b.test');
    });
});

it('mengatur ulang kata sandi dengan token sah dan menolak token salah', function () {
    $user = User::factory()->create(['email' => 'a@b.test', 'password' => 'lama12345']);
    $token = Password::createToken($user);

    $this->postJson('/api/reset-password', ['token' => 'salah', 'email' => 'a@b.test', 'password' => 'baru12345', 'password_confirmation' => 'baru12345'])
        ->assertUnprocessable()->assertJsonValidationErrors('email');
    $this->postJson('/api/reset-password', ['token' => $token, 'email' => 'a@b.test', 'password' => 'pendek', 'password_confirmation' => 'pendek'])
        ->assertUnprocessable()->assertJsonValidationErrors('password');

    $this->postJson('/api/reset-password', ['token' => $token, 'email' => 'a@b.test', 'password' => 'baru12345', 'password_confirmation' => 'baru12345'])->assertOk();
    $this->withHeader('Referer', 'http://localhost')->postJson('/api/login', ['email' => 'a@b.test', 'password' => 'baru12345', 'password_confirmation' => 'baru12345'])->assertOk();

    // Token hanya sekali pakai.
    $this->postJson('/api/reset-password', ['token' => $token, 'email' => 'a@b.test', 'password' => 'lain12345', 'password_confirmation' => 'lain12345'])->assertUnprocessable();
});

it('menjaga data tiap akun tertutup dari akun lain', function () {
    $a = User::factory()->create();
    $this->actingAs($a);
    $cat = collect($this->getJson('/api/categories')->json())->first()['id'];
    $need = $this->postJson('/api/needs', needPayload(['category_id' => $cat]))->json('id');
    $pocket = collect($this->getJson('/api/pockets')->json())->firstWhere('kind', 'main')['id'];
    $tx = $a->transactions()->create(['type' => 'expense', 'title' => 'uji', 'amount' => 1000, 'paid' => 1000, 'occurred_on' => '2026-11-05', 'period' => '2026-11'])->id;
    $log = DB::table('pocket_logs')->insertGetId([
        'user_id' => $a->id, 'event' => 'saldo_awal', 'from_pocket_id' => null, 'to_pocket_id' => $pocket,
        'reason' => 'uji', 'amount' => '1000.00', 'period' => '2026-11', 'occurred_at' => now(), 'created_at' => now(),
    ]);

    $this->actingAs(User::factory()->create());
    foreach ([
        ['getJson', "/api/transactions/{$tx}"],
        ['postJson', "/api/transactions/{$tx}/reverse"],
        ['getJson', "/api/log/{$log}"],
        ['getJson', "/api/pockets/{$pocket}/logs"],
        ['putJson', "/api/pockets/{$pocket}"],
        ['postJson', "/api/pockets/{$pocket}/archive"],
        ['putJson', "/api/needs/{$need}"],
        ['postJson', "/api/needs/{$need}/archive"],
        ['putJson', "/api/categories/{$cat}"],
        ['postJson', "/api/categories/{$cat}/archive"],
        ['putJson', "/api/bills/{$need}/due"],
    ] as [$method, $url]) {
        expect($this->{$method}($url)->status())->toBeIn([404, 422], "$method $url bocor ke akun lain");
    }

    expect($this->getJson('/api/needs')->json())->toBeEmpty()
        ->and($this->getJson('/api/log')->json('data'))->toBeEmpty();
});

it('hanya email yang diizinkan di env yang boleh mengunduh cadangan', function () {
    config(['auth.backup_emails' => ['admin@example.test']]);
    $regular = User::factory()->create(['email' => 'biasa@example.test']);
    $admin = User::factory()->create(['email' => 'Admin@Example.test']);

    $this->getJson('/api/backup/csv')->assertUnauthorized();
    $this->actingAs($regular)->getJson('/api/me')->assertJsonPath('can_backup', false);
    $this->getJson('/api/backup/csv')->assertForbidden();
    $this->getJson('/api/backup/sql')->assertForbidden();

    $this->actingAs($admin)->getJson('/api/me')->assertJsonPath('can_backup', true);
    $this->get('/api/backup/csv')->assertOk();
});

it('semua rute data wajib login kecuali auth dan health', function () {
    $open = ['api/health', 'api/login', 'api/register', 'api/verify-email', 'api/verify-email/resend', 'api/forgot-password', 'api/reset-password'];
    foreach (app('router')->getRoutes() as $route) {
        if (! str_starts_with($route->uri(), 'api/') || in_array($route->uri(), $open, true)) {
            continue;
        }
        $this->assertStringContainsString('auth:sanctum', implode(',', $route->gatherMiddleware()), $route->uri());
    }

    // Rute tamu yang menerima sandi wajib dibatasi lajunya.
    foreach (['api/login', 'api/register', 'api/verify-email', 'api/verify-email/resend', 'api/forgot-password', 'api/reset-password'] as $uri) {
        $route = collect(app('router')->getRoutes()->getRoutes())->first(fn ($r) => $r->uri() === $uri);
        $this->assertStringContainsString('throttle', implode(',', $route->gatherMiddleware()), $uri);
    }
});


it('pendaftaran menolak konfirmasi sandi yang berbeda', function () {
    $this->postJson('/api/register', registrationPayload(['password_confirmation' => 'beda12345']))->assertUnprocessable()->assertJsonValidationErrors('password');
});
