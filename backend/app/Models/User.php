<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Contracts\Translation\HasLocalePreference;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

#[Fillable(['name', 'email', 'password'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable implements HasLocalePreference
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, Notifiable;

    /** The user's language for email, notifications, and default names; an account without settings stays Indonesian. */
    public function preferredLocale(): string
    {
        $locale = $this->settings?->locale;

        return in_array($locale, config('locales.supported'), true) ? $locale : config('locales.legacy');
    }

    /** Cache izin per instance; dikosongkan oleh grant/revoke/setRole. */
    private ?array $permissionCache = null;

    public function isAdmin(): bool
    {
        return $this->role === 'admin';
    }

    /** Permissions from the role (config/permissions.php) plus per-account permissions (user_permissions). @return list<string> */
    public function permissionNames(): array
    {
        if ($this->permissionCache === null) {
            $fromRole = collect(config('permissions.permissions'))
                ->filter(fn (array $roles) => in_array($this->role, $roles, true))->keys();
            $granted = $this->exists ? $this->permissions()->pluck('permission') : collect();
            $this->permissionCache = $fromRole->merge($granted)->unique()->sort()->values()->all();
        }

        return $this->permissionCache;
    }

    public function hasPermission(string $permission): bool
    {
        return in_array($permission, $this->permissionNames(), true);
    }

    public function canBackup(): bool
    {
        return $this->hasPermission('backup.export');
    }

    /** Only called by operators (artisan); role is not mass-assignable. */
    public function setRole(string $role): void
    {
        $this->forceFill(['role' => $role])->save();
        $this->permissionCache = null;
    }

    public function grantPermission(string $permission): void
    {
        if (! $this->permissions()->where('permission', $permission)->exists()) {
            UserPermission::query()->forceCreate(['user_id' => $this->id, 'permission' => $permission]);
        }
        $this->permissionCache = null;
    }

    public function revokePermission(string $permission): void
    {
        $this->permissions()->where('permission', $permission)->delete();
        $this->permissionCache = null;
    }

    public function permissions(): HasMany
    {
        return $this->hasMany(UserPermission::class);
    }

    public function categories(): HasMany
    {
        return $this->hasMany(Category::class);
    }

    public function needs(): HasMany
    {
        return $this->hasMany(Need::class);
    }

    public function allotments(): HasMany
    {
        return $this->hasMany(Allotment::class);
    }

    public function pockets(): HasMany
    {
        return $this->hasMany(Pocket::class);
    }

    public function transactions(): HasMany
    {
        return $this->hasMany(Transaction::class);
    }

    public function pocketLogs(): HasMany
    {
        return $this->hasMany(PocketLog::class);
    }

    public function settings(): HasOne
    {
        return $this->hasOne(UserSetting::class);
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }
}
