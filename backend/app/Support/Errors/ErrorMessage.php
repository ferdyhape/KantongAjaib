<?php

namespace App\Support\Errors;

use App\Support\Money;

/** Teks bawaan (Inggris) sebuah kode galat dari lang/en/errors.php; UI memetakan kode ke teksnya sendiri. */
class ErrorMessage
{
    /** Parameter bernilai rupiah: dikirim mentah di `params`, diformat saat membuat teks bawaan. */
    public const MONEY_PARAMS = ['amount', 'balance', 'total', 'excess', 'owed', 'shortfall', 'splittable'];

    public static function text(string $code, array $params = []): string
    {
        $replace = [];
        foreach ($params as $key => $value) {
            $replace[$key] = in_array($key, self::MONEY_PARAMS, true) ? Money::rp($value, 'en') : (string) $value;
        }
        $line = trans('errors.'.$code, $replace, 'en');

        return $line === 'errors.'.$code ? $code : $line;
    }
}
