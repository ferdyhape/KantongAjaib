<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

/** Append-only: tidak ada update atau hapus (dijaga trigger database). */
class PocketLog extends Model
{
    public const UPDATED_AT = null;

    protected $guarded = [];

    protected $hidden = ['user_id'];

    /** Judul alasan 120 dan keterangan 255 karakter; teks panjang dari pengguna dipotong supaya tidak menjadi galat 500. */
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
