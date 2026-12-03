<?php

namespace App\Models;

use App\Services\Notifications\NotificationText;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;

class Notification extends Model
{
    protected $guarded = ['id', 'user_id'];

    protected $hidden = ['user_id', 'dedupe_key', 'emailed_at', 'updated_at'];

    /** Baris berparameter dirender dari lang; baris lama (params kosong) tetap memakai teks tersimpan. */
    protected function title(): Attribute
    {
        return Attribute::get(fn ($v, array $a) => $this->rendered($a, 'title') ?? $v);
    }

    protected function body(): Attribute
    {
        return Attribute::get(fn ($v, array $a) => $this->rendered($a, 'body') ?? $v);
    }

    private function rendered(array $attributes, string $field): ?string
    {
        $raw = $attributes['params'] ?? null;
        if ($raw === null) {
            return null;
        }
        $params = is_array($raw) ? $raw : json_decode($raw, true);

        return NotificationText::render($attributes['type_key'], is_array($params) ? $params : [], $field);
    }

    protected function casts(): array
    {
        return ['amount' => 'decimal:2', 'important' => 'boolean', 'read_at' => 'datetime', 'emailed_at' => 'datetime', 'params' => 'array'];
    }
}
