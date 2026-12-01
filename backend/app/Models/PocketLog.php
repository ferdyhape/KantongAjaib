<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Append-only: tidak ada update atau hapus (dijaga trigger database). */
class PocketLog extends Model
{
    public const UPDATED_AT = null;

    protected $guarded = [];

    protected $hidden = ['user_id'];

    protected function casts(): array
    {
        return [
            'amount' => 'decimal:2',
            'flags' => 'array',
            'occurred_at' => 'datetime',
        ];
    }
}
