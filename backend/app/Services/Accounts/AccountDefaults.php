<?php

namespace App\Services\Accounts;

use App\Models\Category;
use App\Models\Pocket;
use App\Models\User;

/** Data awal per akun (#77): kategori bawaan serta Dompet Utama dan Kantong Sisa. Aman dipanggil berulang. */
class AccountDefaults
{
    /** Kunci kategori bawaan yang diisi saat dibuat. */
    public const DEFAULT_KEYS = ['food', 'transport', 'rent', 'bills', 'shopping', 'entertainment', 'health'];

    private const CATEGORIES = [
        ['Gaji', 'income', 'salary', false],
        ['Saldo Awal', 'income', 'opening_balance', true],
        ['Nabung', 'transfer', 'savings_deposit', false],
        ['Other', null, 'other', false],
        ['Makan', 'expense', 'food', false],
        ['Transport', 'expense', 'transport', false],
        ['Sewa', 'expense', 'rent', false],
        ['Tagihan', 'expense', 'bills', false],
        ['Beli', 'expense', 'shopping', false],
        ['Hiburan', 'expense', 'entertainment', false],
        ['Kesehatan', 'expense', 'health', false],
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

        $user->pockets()->save(new Pocket(['kind' => 'main', 'name' => 'Dompet Utama']));
        $user->pockets()->save(new Pocket(['kind' => 'leftover', 'name' => 'Kantong Sisa']));
    }
}
