<?php

namespace App\Support\Errors;

use App\Http\Middleware\SetLocale;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;
use Throwable;

/**
 * Uniform API error shape: {message, code, params?} (+ errors for 422).
 * ApiException and ValidationError already render themselves; this class handles the rest
 * (framework, route 404, throttle, CSRF, unexpected errors) without leaking traces, classes, or SQL.
 */
class ApiErrorRenderer
{
    /** System error codes; part of the catalog contract (backend lang/*, frontend id.json and en.json). */
    public const CODES = [
        'auth.unauthenticated', 'auth.forbidden', 'resource.not_found', 'route.not_found', 'route.method_not_allowed',
        'csrf.token_mismatch', 'validation.failed', 'rate.too_many_requests', 'http.client_error', 'server.error',
    ];

    public static function wants(Request $request): bool
    {
        return $request->is('api/*') || $request->expectsJson();
    }

    public static function render(Throwable $e, Request $request): ?JsonResponse
    {
        if (! self::wants($request)) {
            return null;
        }
        // Unexpected error: when debug is explicitly on, let Laravel's own debug page through.
        if (config('app.debug') && ! $e instanceof HttpExceptionInterface && ! $e instanceof AuthenticationException && ! $e instanceof ValidationException) {
            return null;
        }
        self::applyLocale($request);

        if ($e instanceof ValidationException) {
            return self::json(422, 'validation.failed', [], ['errors' => $e->errors()], $e->getMessage());
        }
        if ($e instanceof AuthenticationException) {
            return self::json(401, 'auth.unauthenticated');
        }
        if ($e instanceof HttpExceptionInterface) {
            return self::fromHttp($e);
        }

        return self::json(500, 'server.error');
    }

    private static function fromHttp(HttpExceptionInterface $e): JsonResponse
    {
        $status = $e->getStatusCode();
        $headers = array_intersect_key($e->getHeaders(), array_flip(['Retry-After', 'X-RateLimit-Limit', 'X-RateLimit-Remaining', 'Allow']));

        return match (true) {
            $status === 401 => self::json(401, 'auth.unauthenticated'),
            $status === 403 => self::json(403, 'auth.forbidden'),
            $status === 404 => self::json(404, $e->getPrevious() instanceof ModelNotFoundException ? 'resource.not_found' : 'route.not_found'),
            $status === 405 => self::json(405, 'route.method_not_allowed', [], [], null, $headers),
            $status === 419 => self::json(419, 'csrf.token_mismatch'),
            $status === 429 => self::throttled($headers),
            $status >= 500 => self::json($status, 'server.error'),
            default => self::json($status, 'http.client_error'),
        };
    }

    private static function throttled(array $headers): JsonResponse
    {
        $seconds = isset($headers['Retry-After']) ? max(1, (int) $headers['Retry-After']) : 60;

        return self::json(429, 'rate.too_many_requests', ['seconds' => $seconds], ['retry_after' => $seconds], null, $headers);
    }

    private static function json(int $status, string $code, array $params = [], array $extra = [], ?string $message = null, array $headers = []): JsonResponse
    {
        return response()->json(
            ['message' => $message ?? ErrorMessage::text($code, $params), 'code' => $code] + ($params ? ['params' => $params] : []) + $extra,
            $status,
            $headers
        );
    }

    /** Unknown routes skip the SetLocale middleware, so the language is determined here. */
    private static function applyLocale(Request $request): void
    {
        try {
            app()->setLocale(SetLocale::resolve($request));
        } catch (Throwable) {
            // the database/session may be having problems: use the default language
        }
    }
}
