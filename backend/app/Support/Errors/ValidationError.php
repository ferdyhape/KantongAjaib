<?php

namespace App\Support\Errors;

use Illuminate\Http\JsonResponse;
use Illuminate\Validation\ValidationException;

/** A single-field 422 error with a stable code: {message, code, params?, errors}. */
class ValidationError extends ValidationException
{
    public string $errorCode = '';

    public array $params = [];

    public static function make(string $field, string $code, array $params = []): static
    {
        $error = static::withMessages([$field => [ErrorMessage::text($code, $params)]]);
        $error->errorCode = $code;
        $error->params = $params;

        return $error;
    }

    public function render(): JsonResponse
    {
        return response()->json(
            ['message' => $this->getMessage(), 'code' => $this->errorCode] + ($this->params ? ['params' => $this->params] : []) + ['errors' => $this->errors()],
            422
        );
    }
}
