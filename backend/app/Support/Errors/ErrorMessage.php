<?php

namespace App\Support\Errors;

use App\Support\Money;

/** The text of an error code from lang/{locale}/errors.php in the request language (SetLocale); the UI may map codes to its own text. */
class ErrorMessage
{
    /** Rupiah-valued parameters: sent raw in `params`, formatted when building the default text. */
    public const MONEY_PARAMS = ['amount', 'balance', 'total', 'excess', 'owed', 'shortfall', 'splittable'];

    public static function text(string $code, array $params = []): string
    {
        $locale = app()->getLocale();
        $replace = [];
        foreach ($params as $key => $value) {
            $replace[$key] = in_array($key, self::MONEY_PARAMS, true) ? Money::rp($value, $locale) : (string) $value;
        }
        $line = trans('errors.'.$code, $replace, $locale);

        return $line === 'errors.'.$code ? $code : $line;
    }
}
