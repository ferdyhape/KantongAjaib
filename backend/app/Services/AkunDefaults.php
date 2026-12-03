<?php

namespace App\Services;

use App\Models\Category;
use App\Models\Pocket;
use App\Models\User;

/** Data awal per akun (#77): kategori bawaan serta Dompet Utama dan Kantong Sisa. Aman dipanggil berulang. */
class AkunDefaults
{
    /** Kunci kategori bawaan yang diisi saat dibuat. */
    public const DEFAULT_KEYS = ['food', 'transport', 'rent', 'bills', 'shopping', 'entertainment', 'health'];

    private const CATEGORIES = [
        ['Gaji', 'masuk', 'gaji', false],
        ['Saldo Awal', 'masuk', 'saldo_awal', true],
        ['Nabung', 'pindah', 'nabung', false],
        ['Other', null, 'other', false],
        ['Makan', 'keluar', 'food', false],
        ['Transport', 'keluar', 'transport', false],
        ['Sewa', 'keluar', 'rent', false],
        ['Tagihan', 'keluar', 'bills', false],
        ['Beli', 'keluar', 'shopping', false],
        ['Hiburan', 'keluar', 'entertainment', false],
        ['Kesehatan', 'keluar', 'health', false],
    ];

    public static function ensure(User $user): void
    {
        if ($user->pockets()->exists()) {
            return;
        }

        foreach (self::CATEGORIES as [$name, $kind, $key, $excluded]) {
            $category = new Category(['name' => $name, 'kind' => $kind]);
            $category->system_key = $key;
            $category->excluded_from_income = $excluded;
            $user->categories()->save($category);
        }

        $user->pockets()->save(new Pocket(['kind' => 'utama', 'name' => 'Dompet Utama']));
        $user->pockets()->save(new Pocket(['kind' => 'sisa', 'name' => 'Kantong Sisa']));
    }
}
