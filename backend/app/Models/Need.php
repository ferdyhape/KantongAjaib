<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Need extends Model
{
    protected $fillable = ['archived_at', 
        'category_id', 'name', 'token_value', 'type', 'pay_method', 'due_day', 'estimate',
        'threshold_unit', 'threshold_value', 'note', 'color', 'sort_order',
    ];

    protected $hidden = ['user_id', 'archived_at'];

    protected $appends = ['archived'];

    protected function casts(): array
    {
        return [
            'token_value' => 'decimal:2',
            'estimate' => 'decimal:2',
            'threshold_value' => 'decimal:2',
            'is_shortfall' => 'boolean',
        ];
    }

    public function getArchivedAttribute(): bool
    {
        return $this->archived_at !== null;
    }

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function pocket()
    {
        return $this->hasOne(Pocket::class);
    }
}
