<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Pocket extends Model
{
    protected $fillable = ['archived_at', 'kind', 'name', 'need_id', 'target', 'is_default_loan'];

    protected $hidden = ['user_id', 'archived_at'];

    protected $appends = ['archived'];

    protected function casts(): array
    {
        return [
            'target' => 'decimal:2',
            'is_default_loan' => 'boolean',
        ];
    }

    public function getArchivedAttribute(): bool
    {
        return $this->archived_at !== null;
    }
}
