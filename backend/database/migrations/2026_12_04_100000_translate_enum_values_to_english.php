<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Stored enum values are translated to English. pocket_logs is deliberately left untouched (append-only, trigger).
 * Safe to repeat: each UPDATE only hits rows that still have the old value.
 */
return new class extends Migration
{
    /** table => column => [old value => new value]. */
    private const MAP = [
        'pockets' => [
            'kind' => ['utama' => 'main', 'tekor' => 'shortfall', 'sisa' => 'leftover', 'tabungan' => 'savings'],
        ],
        'categories' => [
            'kind' => ['masuk' => 'income', 'keluar' => 'expense', 'pindah' => 'transfer'],
            'system_key' => ['gaji' => 'salary', 'saldo_awal' => 'opening_balance', 'nabung' => 'savings_deposit'],
        ],
        'transactions' => [
            'type' => ['masuk' => 'income', 'keluar' => 'expense', 'pindah' => 'transfer'],
        ],
        'needs' => [
            'type' => ['tetap' => 'fixed', 'fleksibel' => 'flexible'],
            'pay_method' => ['langsung' => 'direct'],
            'threshold_unit' => ['rupiah' => 'amount'],
        ],
        'allotments' => [
            'source' => ['nol' => 'blank', 'salin' => 'copy'],
        ],
        'allotment_items' => [
            'kind' => ['tabungan' => 'savings', 'tekor' => 'shortfall'],
        ],
        'notification_groups' => ['default_mode' => ['mati' => 'off']],
        'notification_types' => ['default_mode' => ['mati' => 'off']],
        'notification_prefs' => ['mode' => ['mati' => 'off']],
        'notifications' => ['mode' => ['mati' => 'off']],
    ];

    public function up(): void
    {
        $this->translate(false);
    }

    public function down(): void
    {
        $this->translate(true);
    }

    private function translate(bool $reverse): void
    {
        foreach (self::MAP as $table => $columns) {
            foreach ($columns as $column => $values) {
                foreach ($values as $old => $new) {
                    [$from, $to] = $reverse ? [$new, $old] : [$old, $new];
                    DB::table($table)->where($column, $from)->update([$column => $to]);
                }
            }
        }
    }
};
