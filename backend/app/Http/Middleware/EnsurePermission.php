<?php

namespace App\Http\Middleware;

use App\Support\Errors\ApiException;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/** Pemakaian: `permission:backup.export` (semua izin yang disebut wajib dimiliki). Tanpa izin => 403 auth.forbidden. */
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
