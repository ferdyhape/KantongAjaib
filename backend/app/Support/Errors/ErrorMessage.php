<?php

namespace App\Support\Errors;

use App\Support\Money;

/** Teks sebuah kode galat dari lang/{locale}/errors.php dalam bahasa permintaan (SetLocale); UI boleh memetakan kode ke teksnya sendiri. */
class ErrorMessage
{
    /** Parameter bernilai rupiah: dikirim mentah di `params`, diformat saat membuat teks bawaan. */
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
