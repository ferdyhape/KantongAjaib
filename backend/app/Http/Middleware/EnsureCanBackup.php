<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureCanBackup
{
    public function handle(Request $request, Closure $next): Response
    {
        abort_unless($request->user()?->canBackup(), 403, 'Akun ini tidak diizinkan mengunduh cadangan.');

        return $next($request);
    }
}
