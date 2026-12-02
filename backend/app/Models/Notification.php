<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Notification extends Model
{
    protected $guarded = ['id', 'user_id'];

    protected $hidden = ['user_id', 'dedupe_key', 'emailed_at', 'updated_at'];

    protected function casts(): array
    {
        return ['amount' => 'decimal:2', 'important' => 'boolean', 'read_at' => 'datetime', 'emailed_at' => 'datetime'];
    }
}
