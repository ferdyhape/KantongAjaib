<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Transaction extends Model
{
    protected $guarded = [];

    protected $hidden = ['user_id'];

    protected function casts(): array
    {
        return [
            'amount' => 'decimal:2',
            'paid' => 'decimal:2',
            'change' => 'decimal:2',
            'shortfall' => 'decimal:2',
            'backdated' => 'boolean',
            'occurred_on' => 'date:Y-m-d',
            'reversed_at' => 'datetime',
        ];
    }
}
