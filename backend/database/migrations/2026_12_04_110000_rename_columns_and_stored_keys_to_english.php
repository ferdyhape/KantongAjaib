<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Column names and stored values/keys become English. pocket_logs and its triggers are deliberately left untouched.
 * Safe to repeat: columns are renamed only if the old column exists, UPDATE only hits rows that still have the old value.
 */
return new class extends Migration
{
    private const COLUMNS = [
        'user_settings' => ['kantong_sisa_threshold' => 'leftover_threshold'],
        'needs' => ['is_tekor' => 'is_shortfall'],
    ];

    private const FREQ_UNIT = ['hari' => 'day', 'minggu' => 'week', 'bulan' => 'month'];

    private const GROUPS = [
        'pinjaman' => 'loans', 'kantong' => 'pockets', 'biaya_tetap' => 'fixed_costs', 'jadwal' => 'schedule',
    ];

    private const TYPES = [
        'pinjaman_belum_lunas' => 'loan_outstanding',
        'token_sedikit' => 'token_low',
        'token_habis' => 'token_depleted',
        'kantong_sisa_menumpuk' => 'leftover_accumulating',
        'kantong_tekor_menipis' => 'shortfall_pocket_low',
        'kantong_tekor_habis' => 'shortfall_pocket_depleted',
        'sisa_menalangi_tekor' => 'leftover_covering_shortfall',
        'utama_rendah' => 'main_balance_low',
        'jatuh_tempo' => 'bill_due',
        'tutup_bulan' => 'period_close_due',
        'jatah_belum_dibuat' => 'allotment_missing',
        'gaji' => 'salary_reminder',
    ];

    public function up(): void
    {
        $this->columns(false);
        $this->data(false);
    }

    public function down(): void
    {
        $this->data(true);
        $this->columns(true);
    }

    private function columns(bool $reverse): void
    {
        foreach (self::COLUMNS as $table => $map) {
            foreach ($map as $old => $new) {
                [$from, $to] = $reverse ? [$new, $old] : [$old, $new];
                if (Schema::hasColumn($table, $from) && ! Schema::hasColumn($table, $to)) {
                    Schema::table($table, fn (Blueprint $t) => $t->renameColumn($from, $to));
                }
            }
        }
    }

    private function data(bool $reverse): void
    {
        $flip = fn (array $m) => $reverse ? array_flip($m) : $m;

        foreach ([self::FREQ_UNIT] as $map) {
            foreach ($flip($map) as $from => $to) {
                DB::table('allotment_items')->where('freq_unit', $from)->update(['freq_unit' => $to]);
            }
        }

        // A group is moved by copy-new, repoint the children, delete-old (FK notification_types.group_key).
        foreach ($flip(self::GROUPS) as $from => $to) {
            $old = DB::table('notification_groups')->where('key', $from)->first();
            if ($old && ! DB::table('notification_groups')->where('key', $to)->exists()) {
                DB::table('notification_groups')->insert(['key' => $to] + array_diff_key((array) $old, ['key' => 1]));
            }
            DB::table('notification_types')->where('group_key', $from)->update(['group_key' => $to]);
            DB::table('notification_prefs')->where('scope', 'group')->where('key', $from)->update(['key' => $to]);
            DB::table('notification_groups')->where('key', $from)->delete();
        }

        foreach ($flip(self::TYPES) as $from => $to) {
            DB::table('notification_types')->where('key', $from)->update(['key' => $to]);
            DB::table('notification_prefs')->where('scope', 'type')->where('key', $from)->update(['key' => $to]);
            DB::table('notifications')->where('type_key', $from)->update(['type_key' => $to]);
            // dedupe_key starts with "<type>:"; only the prefix is replaced (1-based substr, value built from the constants above).
            $rest = 'substr(dedupe_key, '.(strlen($from) + 2).')';
            $concat = DB::getDriverName() === 'mysql' ? "concat('$to:', $rest)" : "'$to:' || $rest";
            DB::table('notifications')->where('dedupe_key', 'like', $from.':%')
                ->update(['dedupe_key' => DB::raw($concat)]);
        }
    }
};
