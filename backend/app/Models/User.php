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

    /** Bahasa pengguna untuk email, notifikasi, dan nama bawaan; akun tanpa pengaturan tetap Indonesia. */
    public function preferredLocale(): string
    {
        $locale = $this->settings?->locale;

        return in_array($locale, config('locales.supported'), true) ? $locale : config('locales.legacy');
    }

    public function canBackup(): bool
    {
        return in_array(strtolower($this->email), config('auth.backup_emails'), true);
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
