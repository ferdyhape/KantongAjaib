<?php

namespace App\Providers;

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Support\Facades\Gate;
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
        // Authenticated API limit: relaxed locally (repeated testing), 240/minute on the server.
        RateLimiter::for('app-api', fn (Request $request) => app()->environment('local')
            ? Limit::none()
            : Limit::perMinute(240)->by($request->user()?->id ?: $request->ip()));

        // Named permissions can also be checked through Gate/`can:` (e.g. $user->can('backup.export')).
        foreach (array_keys(config('permissions.permissions')) as $permission) {
            Gate::define($permission, fn (User $user) => $user->hasPermission($permission));
        }

        // Tautan reset membuka halaman SPA, bukan rute Laravel.
        ResetPassword::createUrlUsing(fn (object $user, string $token) => rtrim(config('app.frontend_url'), '/')
            .'/reset-password?token='.$token.'&email='.urlencode($user->getEmailForPasswordReset()));

        ResetPassword::toMailUsing(function (object $user, string $token) {
            $url = rtrim(config('app.frontend_url'), '/').'/reset-password?token='.$token.'&email='.urlencode($user->getEmailForPasswordReset());
            $minutes = config('auth.passwords.users.expire');
            $locale = $user instanceof User ? $user->preferredLocale() : app()->getLocale();

            return (new MailMessage)
                ->subject(__('mail.reset.subject', [], $locale))
                ->greeting(__('mail.reset.greeting', [], $locale))
                ->line(__('mail.reset.intro', [], $locale))
                ->action(__('mail.reset.action', [], $locale), $url)
                ->line(__('mail.reset.validity', ['minutes' => $minutes], $locale))
                ->salutation(__('mail.reset.salutation', [], $locale));
        });
    }
}
