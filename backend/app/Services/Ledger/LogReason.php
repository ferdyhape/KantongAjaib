<?php

namespace App\Services\Ledger;

/** Reason of a new log row: key + parameters (facts), plus the default English text in the `reason` column so the old column stays filled. */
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
