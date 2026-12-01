<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Allotment extends Model
{
    protected $guarded = ['id', 'user_id'];

    protected $hidden = ['user_id'];

    protected function casts(): array
    {
        return ['approved_at' => 'datetime', 'closed_at' => 'datetime'];
    }

    public function items(): HasMany
    {
        return $this->hasMany(AllotmentItem::class)->orderBy('id');
    }
}
