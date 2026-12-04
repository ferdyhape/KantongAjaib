<?php

use App\Http\Middleware\EnsurePermission;
use App\Http\Middleware\SetLocale;
use App\Support\Errors\ApiErrorRenderer;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->statefulApi();
        // Tidak ada rute login di sisi server: tamu API selalu mendapat 401 JSON, bukan pengalihan.
        $middleware->redirectGuestsTo(fn (Request $request) => ApiErrorRenderer::wants($request) ? null : '/');
        $middleware->api(append: [SetLocale::class]);
        $middleware->alias(['permission' => EnsurePermission::class]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->render(fn (Throwable $e, Request $request) => ApiErrorRenderer::render($e, $request));
    })->create();
