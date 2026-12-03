<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/** Old notifications link to a plain page; the new links open the target dialog directly. */
return new class extends Migration
{
    public function up(): void
    {
        DB::table('notifications')->where('type_key', 'pinjaman_belum_lunas')->where('link', '/tabungan')
            ->update(['link' => '/tabungan?kembalikan=1']);
        DB::table('notifications')->where('type_key', 'gaji')->where('link', '/?catat=gaji')
            ->update(['link' => '/?catat=1']);

        DB::table('notifications')->where('type_key', 'jatuh_tempo')->where('link', '/tagihan')->get(['id', 'dedupe_key'])
            ->each(function ($n) {
                $needId = (int) explode(':', $n->dedupe_key)[0];
                if ($needId > 0) {
                    DB::table('notifications')->where('id', $n->id)->update(['link' => '/tagihan?bayar='.$needId]);
                }
            });
    }

    public function down(): void {}
};
