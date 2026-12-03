<?php

namespace App\Providers;

use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Batas API terautentikasi: longgar di lokal (uji berulang), 240/menit di server.
        RateLimiter::for('app-api', fn (Request $request) => app()->environment('local')
            ? Limit::none()
            : Limit::perMinute(240)->by($request->user()?->id ?: $request->ip()));

        // Tautan reset membuka halaman SPA, bukan rute Laravel.
        ResetPassword::createUrlUsing(fn (object $user, string $token) => rtrim(config('app.frontend_url'), '/')
            .'/reset-password?token='.$token.'&email='.urlencode($user->getEmailForPasswordReset()));

        ResetPassword::toMailUsing(function (object $user, string $token) {
            $url = rtrim(config('app.frontend_url'), '/').'/reset-password?token='.$token.'&email='.urlencode($user->getEmailForPasswordReset());
            $minutes = config('auth.passwords.users.expire');

            return (new MailMessage)
                ->subject('Atur ulang kata sandi Kantong Ajaib')
                ->greeting('Halo!')
                ->line('Kami menerima permintaan mengatur ulang kata sandi akunmu.')
                ->action('Atur ulang kata sandi', $url)
                ->line("Tautan berlaku {$minutes} menit. Bila bukan kamu yang meminta, abaikan email ini.")
                ->salutation('Kantong Ajaib');
        });
    }
}
