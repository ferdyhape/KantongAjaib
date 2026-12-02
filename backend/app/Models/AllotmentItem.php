<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AllotmentItem extends Model
{
    protected $guarded = ['id'];

    protected $hidden = ['allotment_id'];

    public function allotment(): \Illuminate\Database\Eloquent\Relations\BelongsTo
    {
        return $this->belongsTo(Allotment::class);
    }

    protected function casts(): array
    {
        return ['token_value' => 'decimal:2', 'amount' => 'decimal:2'];
    }
}
