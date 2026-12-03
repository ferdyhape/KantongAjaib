<?php

namespace App\Support\Errors;

use Illuminate\Http\JsonResponse;
use Symfony\Component\HttpKernel\Exception\HttpException;

/** Galat non-validasi dengan kode stabil: {message, code, params?, ...extra}. */
class ApiException extends HttpException
{
    public function __construct(int $status, public readonly string $errorCode, public readonly array $params = [], public readonly array $extra = [])
    {
        parent::__construct($status, ErrorMessage::text($errorCode, $params));
    }

    public function render(): JsonResponse
    {
        return response()->json(
            ['message' => $this->getMessage(), 'code' => $this->errorCode] + ($this->params ? ['params' => $this->params] : []) + $this->extra,
            $this->getStatusCode()
        );
    }
}
