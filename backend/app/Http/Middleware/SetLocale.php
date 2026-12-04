<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/** Request language: a logged-in user uses user_settings.locale; otherwise Accept-Language (id/en), then the default. */
class SetLocale
{
    public function handle(Request $request, Closure $next): Response
    {
        app()->setLocale(self::resolve($request));

        return $next($request);
    }

    public static function resolve(Request $request): string
    {
        $user = $request->user() ?? $request->user('sanctum');
        if ($user !== null) {
            return $user->preferredLocale();
        }

        return self::fromHeader($request) ?? config('locales.default');
    }

    private static function fromHeader(Request $request): ?string
    {
        $supported = config('locales.supported');
        foreach ($request->getLanguages() as $language) {
            $primary = strtolower(strtok(str_replace('_', '-', $language), '-'));
            if (in_array($primary, $supported, true)) {
                return $primary;
            }
        }

        return null;
    }
}
