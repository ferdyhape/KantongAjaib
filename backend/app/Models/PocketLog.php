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

    /** Kolom reason 255 karakter; catatan panjang dari pengguna dipotong supaya tidak menjadi galat 500. */
    protected function reason(): Attribute
    {
        return Attribute::set(fn (string $v) => Str::limit($v, 254, '…'));
    }

    protected function casts(): array
    {
        return [
            'amount' => 'decimal:2',
            'flags' => 'array',
            'occurred_at' => 'datetime',
        ];
    }
}
