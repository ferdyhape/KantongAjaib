<?php

namespace App\Models;

use App\Services\Accounts\AccountDefaults;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Category extends Model
{
    protected $fillable = ['archived_at', 'name', 'kind'];

    protected $hidden = ['user_id', 'archived_at'];

    protected $appends = ['archived', 'locked'];

    protected function casts(): array
    {
        return ['excluded_from_income' => 'boolean'];
    }

    public function getArchivedAttribute(): bool
    {
        return $this->archived_at !== null;
    }

    /** Rule categories (Salary, Opening Balance, Savings, Other) cannot be archived. */
    public function getLockedAttribute(): bool
    {
        return $this->system_key !== null && ! in_array($this->system_key, AccountDefaults::DEFAULT_KEYS, true);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
