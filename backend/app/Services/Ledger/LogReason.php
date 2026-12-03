<?php

namespace App\Services\Ledger;

/** Alasan baris log baru: kunci + parameter (fakta), plus teks bawaan Inggris di kolom `reason` agar kolom lama tetap terisi. */
class LogReason
{
    /** @return array{reason: string, reason_key: string, reason_params: ?array, reason_detail: ?string} */
    public static function make(string $key, array $params = [], ?string $detail = null): array
    {
        $replace = array_map('strval', array_filter($params, 'is_scalar'));

        return [
            'reason' => trans('log.reasons.'.$key, $replace, 'en'),
            'reason_key' => $key,
            'reason_params' => $params ?: null,
            'reason_detail' => $detail,
        ];
    }
}
