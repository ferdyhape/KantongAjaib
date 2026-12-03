<?php

namespace App\Support;

/** Satu-satunya pemformat rupiah sisi server; locale bawaan id (D10: en memakai pemisah koma). */
class Money
{
    public const DEFAULT_LOCALE = 'id';

    public static function rp(float|int|string $value, string $locale = self::DEFAULT_LOCALE, bool $spaced = true): string
    {
        $number = $locale === 'en'
            ? number_format((float) $value, 0, '.', ',')
            : number_format((float) $value, 0, ',', '.');

        return 'Rp'.($spaced ? ' ' : '').$number;
    }
}
