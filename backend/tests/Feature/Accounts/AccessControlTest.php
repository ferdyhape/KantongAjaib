<?php

use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Route;

/** R11: roles, named permissions, the `permission:` middleware, migration from BACKUP_EMAILS, and self-escalation prevention. */
it('backup: tamu 401, akun biasa 403, izin per akun atau peran admin 200', function () {
    $user = User::factory()->create();
    $this->getJson('/api/backup/csv')->assertUnauthorized();

    foreach (['/api/backup/csv', '/api/backup/sql'] as $url) {
        $this->actingAs($user)->getJson($url)->assertForbidden()->assertJsonPath('code', 'auth.forbidden');
    }

    $user->grantPermission('backup.export');
    $this->actingAs($user->fresh())->get('/api/backup/csv')->assertOk();

    $admin = User::factory()->create();
    $admin->setRole('admin');
    $this->actingAs($admin->fresh())->get('/api/backup/csv')->assertOk();

    $admin->setRole('user');
    $this->actingAs($admin->fresh())->getJson('/api/backup/csv')->assertForbidden();
    $user->revokePermission('backup.export');
    $this->actingAs($user->fresh())->getJson('/api/backup/csv')->assertForbidden();
});

it('/api/me memuat role dan permissions, can_backup diturunkan dari izin', function () {
    $user = User::factory()->create();
    $this->actingAs($user)->getJson('/api/me')
        ->assertJsonPath('role', 'user')->assertJsonPath('permissions', [])->assertJsonPath('can_backup', false);

    $user->grantPermission('backup.export');
    $this->actingAs($user->fresh())->getJson('/api/me')->assertJsonPath('permissions', ['backup.export'])->assertJsonPath('can_backup', true);

    $admin = User::factory()->create();
    $admin->setRole('admin');
    $this->actingAs($admin->fresh())->getJson('/api/me')
        ->assertJsonPath('role', 'admin')->assertJsonPath('permissions', ['backup.export'])->assertJsonPath('can_backup', true);
});

it('alias middleware permission: bekerja untuk izin apa pun, dan Gate mengenali izin bernama', function () {
    Route::middleware(['api', 'auth:sanctum', 'permission:backup.export'])->get('/api/_uji/izin', fn () => ['ok' => true]);
    Route::middleware(['api', 'auth:sanctum', 'permission:tidak.ada'])->get('/api/_uji/tak-ada', fn () => ['ok' => true]);
    $user = User::factory()->create();
    $user->grantPermission('backup.export');

    $this->actingAs($user)->getJson('/api/_uji/izin')->assertOk();
    $this->getJson('/api/_uji/tak-ada')->assertForbidden()->assertJsonPath('code', 'auth.forbidden');
    expect($user->can('backup.export'))->toBeTrue()->and(User::factory()->create()->can('backup.export'))->toBeFalse();
});

it('migrasi memindahkan akun BACKUP_EMAILS menjadi izin backup.export', function () {
    $owner = User::factory()->create(['email' => 'Pemilik@Example.test']);
    $other = User::factory()->create(['email' => 'lain@example.test']);
    config(['auth.backup_emails' => ['pemilik@example.test']]);
    DB::table('user_permissions')->delete();

    (require database_path('migrations/2026_12_07_100000_add_roles_and_permissions.php'))->up();

    expect($owner->fresh()->hasPermission('backup.export'))->toBeTrue()
        ->and($other->fresh()->hasPermission('backup.export'))->toBeFalse()
        ->and($owner->fresh()->role)->toBe('user');
    $this->actingAs($owner->fresh())->get('/api/backup/csv')->assertOk();
});

it('pengguna tidak bisa menaikkan role atau izin sendiri lewat request', function () {
    $user = User::factory()->create();
    $this->actingAs($user)->putJson('/api/settings', [
        'period_start_day' => 1, 'role' => 'admin', 'permissions' => ['backup.export'], 'can_backup' => true,
    ])->assertOk();
    $this->putJson('/api/notification-prefs', ['role' => 'admin', 'permissions' => ['backup.export']])->assertOk();

    expect($user->fresh()->role)->toBe('user')->and($user->fresh()->permissionNames())->toBe([]);
    $this->getJson('/api/backup/csv')->assertForbidden();

    Mail::fake();
    $this->postJson('/api/register', registrationPayload(['role' => 'admin', 'permissions' => ['backup.export']]))->assertStatus(202);
    $new = User::where('email', 'rina@example.test')->first();
    expect($new->role)->toBe('user')->and($new->permissionNames())->toBe([]);

    $forced = User::create(['name' => 'X', 'email' => 'x@example.test', 'password' => 'rahasia123', 'role' => 'admin']);
    expect($forced->fresh()->role)->toBe('user');
});

it('perintah access:grant dan access:revoke mengatur peran dan izin (operator)', function () {
    $user = User::factory()->create(['email' => 'u@example.test']);

    $this->artisan('access:grant', ['email' => 'u@example.test', '--permission' => 'backup.export'])->assertSuccessful();
    expect($user->fresh()->canBackup())->toBeTrue();
    $this->artisan('access:revoke', ['email' => 'u@example.test', '--permission' => 'backup.export'])->assertSuccessful();
    expect($user->fresh()->canBackup())->toBeFalse();

    $this->artisan('access:grant', ['email' => 'u@example.test', '--role' => 'admin'])->assertSuccessful();
    expect($user->fresh()->isAdmin())->toBeTrue()->and($user->fresh()->canBackup())->toBeTrue();
    $this->artisan('access:revoke', ['email' => 'u@example.test', '--role' => true])->assertSuccessful();
    expect($user->fresh()->isAdmin())->toBeFalse();

    $this->artisan('access:grant', ['email' => 'u@example.test', '--role' => 'root'])->assertFailed();
    $this->artisan('access:grant', ['email' => 'u@example.test', '--permission' => 'sembarang'])->assertFailed();
    $this->artisan('access:grant', ['email' => 'tak@ada.test', '--role' => 'admin'])->assertFailed();
    $this->artisan('access:grant', ['email' => 'u@example.test'])->assertFailed();
});
