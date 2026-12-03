<?php

namespace App\Http\Middleware;

use App\Support\Errors\ApiException;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureCanBackup
{
    public function handle(Request $request, Closure $next): Response
    {
        if (! $request->user()?->canBackup()) {
            throw new ApiException(403, 'backup.forbidden');
        }

        return $next($request);
    }
}
