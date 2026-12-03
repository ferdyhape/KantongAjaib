<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AllotmentItem extends Model
{
    protected $guarded = ['id'];

    protected $hidden = ['allotment_id'];

    public function allotment(): BelongsTo
    {
        return $this->belongsTo(Allotment::class);
    }

    protected function casts(): array
    {
        return ['token_value' => 'decimal:2', 'amount' => 'decimal:2'];
    }
}
