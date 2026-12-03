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

    /** Bahasa nama bawaan; mengikuti bahasa akun setelah R7. */
    public const LOCALE = 'id';

    private const CATEGORIES = [
        ['income', 'salary', false],
        ['income', 'opening_balance', true],
        ['transfer', 'savings_deposit', false],
        [null, 'other', false],
        ['expense', 'food', false],
        ['expense', 'transport', false],
        ['expense', 'rent', false],
        ['expense', 'bills', false],
        ['expense', 'shopping', false],
        ['expense', 'entertainment', false],
        ['expense', 'health', false],
    ];

    public static function ensure(User $user): void
    {
        if ($user->pockets()->exists()) {
            return;
        }

        foreach (self::CATEGORIES as [$kind, $key, $excluded]) {
            $category = new Category(['name' => trans('defaults.categories.'.$key, [], self::LOCALE), 'kind' => $kind]);
            $category->system_key = $key;
            $category->excluded_from_income = $excluded;
            $user->categories()->save($category);
        }

        foreach (['main', 'leftover'] as $kind) {
            $user->pockets()->save(new Pocket(['kind' => $kind, 'name' => trans('defaults.pockets.'.$kind, [], self::LOCALE)]));
        }
    }
}
