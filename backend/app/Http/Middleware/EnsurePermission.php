<?php

namespace App\Http\Middleware;

use App\Support\Errors\ApiException;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/** Usage: `permission:backup.export` (every listed permission is required). Without permission => 403 auth.forbidden. */
class EnsurePermission
{
    public function handle(Request $request, Closure $next, string ...$permissions): Response
    {
        $user = $request->user();
        foreach ($permissions as $permission) {
            if (! $user?->hasPermission($permission)) {
                throw new ApiException(403, 'auth.forbidden');
            }
        }

        return $next($request);
    }
}
