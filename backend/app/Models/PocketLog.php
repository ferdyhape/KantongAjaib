<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

/** Append-only: no update or delete (guarded by database triggers). */
class PocketLog extends Model
{
    public const UPDATED_AT = null;

    protected $guarded = [];

    protected $hidden = ['user_id'];

    /** Reason title 120 and note 255 characters; long user text is truncated so it does not become a 500 error. */
    protected function reason(): Attribute
    {
        return Attribute::set(fn (string $v) => Str::limit($v, 119, '…'));
    }

    protected function reasonDetail(): Attribute
    {
        return Attribute::set(fn (?string $v) => $v === null || $v === '' ? null : Str::limit($v, 254, '…'));
    }

    protected function casts(): array
    {
        return [
            'amount' => 'decimal:2',
            'flags' => 'array',
            'reason_params' => 'array',
            'occurred_at' => 'datetime',
        ];
    }
}
