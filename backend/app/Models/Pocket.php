<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Pocket extends Model
{
    protected $fillable = ['archived_at', 'kind', 'name', 'need_id'];

    protected $hidden = ['user_id', 'archived_at'];

    protected $appends = ['archived'];

    public function getArchivedAttribute(): bool
    {
        return $this->archived_at !== null;
    }
}
