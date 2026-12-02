<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class UserSetting extends Model
{
    protected $guarded = ['id', 'user_id'];

    protected function casts(): array
    {
        return [
            'period_start_day' => 'integer',
            'default_send_hour' => 'integer',
            'salary_day' => 'integer',
            'kantong_sisa_threshold' => 'decimal:2',
            'salary_estimate' => 'decimal:2',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
