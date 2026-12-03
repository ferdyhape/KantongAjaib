<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/** Tujuh kategori bawaan mendapat system_key agar bisa diterjemahkan lewat kunci, bukan lewat nama. */
return new class extends Migration
{
    private const MAP = [
        'Makan' => 'food', 'Transport' => 'transport', 'Sewa' => 'rent', 'Tagihan' => 'bills',
        'Beli' => 'shopping', 'Hiburan' => 'entertainment', 'Kesehatan' => 'health',
    ];

    public function up(): void
    {
        foreach (DB::table('categories')->distinct()->pluck('user_id') as $userId) {
            foreach (self::MAP as $name => $key) {
                if (DB::table('categories')->where('user_id', $userId)->where('system_key', $key)->exists()) {
                    continue;
                }
                $id = DB::table('categories')->where('user_id', $userId)->where('name', $name)
                    ->where('kind', 'keluar')->whereNull('system_key')->orderBy('id')->value('id');
                if ($id) {
                    DB::table('categories')->where('id', $id)->update(['system_key' => $key]);
                }
            }
        }
    }

    public function down(): void
    {
        DB::table('categories')->whereIn('system_key', array_values(self::MAP))->update(['system_key' => null]);
    }
};
