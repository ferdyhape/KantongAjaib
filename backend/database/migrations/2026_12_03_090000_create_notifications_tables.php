<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('notification_groups', function (Blueprint $table) {
            $table->string('key', 30)->primary();
            $table->string('label', 60);
            $table->string('default_mode', 10)->default('app'); // mati, app, email
            $table->unsignedSmallInteger('sort_order')->default(0);
        });

        Schema::create('notification_types', function (Blueprint $table) {
            $table->string('key', 40)->primary();
            $table->string('group_key', 30);
            $table->string('label', 80);
            $table->string('description', 255);
            $table->string('default_mode', 10)->nullable(); // null = ikut grup
            $table->boolean('default_important')->default(false);
            $table->unsignedSmallInteger('default_percent')->nullable(); // ambang bawaan (% jatah)
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->foreign('group_key')->references('key')->on('notification_groups');
        });

        Schema::create('notification_prefs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('scope', 5); // group, type
            $table->string('key', 40);
            $table->string('mode', 10)->nullable();
            $table->boolean('important')->nullable();
            $table->unsignedTinyInteger('send_hour')->nullable();
            $table->unsignedSmallInteger('percent')->nullable();
            $table->timestamps();
            $table->unique(['user_id', 'scope', 'key']);
        });

        Schema::create('notifications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('type_key', 40);
            $table->string('dedupe_key', 120);
            $table->string('period', 7)->nullable();
            $table->string('title', 120);
            $table->string('body', 255);
            $table->string('link', 120)->nullable();
            $table->decimal('amount', 15, 2)->nullable();
            $table->string('mode', 10)->default('app'); // mode when created: app, email
            $table->boolean('important')->default(false);
            $table->timestamp('read_at')->nullable();
            $table->timestamp('emailed_at')->nullable();
            $table->timestamps();
            $table->unique(['user_id', 'dedupe_key']);
            $table->index(['user_id', 'read_at']);
        });

        $groups = [
            ['pinjaman', 'Pinjaman', 'email'], ['token', 'Token', 'app'], ['kantong', 'Kantong', 'app'],
            ['biaya_tetap', 'Biaya Tetap', 'email'], ['jadwal', 'Jadwal', 'email'],
        ];
        foreach ($groups as $i => [$k, $l, $m]) {
            DB::table('notification_groups')->insert(['key' => $k, 'label' => $l, 'default_mode' => $m, 'sort_order' => $i]);
        }

        // [key, grup, label, keterangan, penting, % bawaan]
        $types = [
            ['pinjaman_belum_lunas', 'pinjaman', 'Pinjaman belum lunas', 'Awal periode dan tiap 7 hari selama masih ada pinjaman.', true, null],
            ['token_sedikit', 'token', 'Token tinggal sedikit', 'Sekali per kebutuhan per periode saat mencapai ambang.', false, 20],
            ['token_habis', 'token', 'Token habis', 'Sekali per kebutuhan per periode saat token nol.', false, null],
            ['kantong_sisa_menumpuk', 'kantong', 'Kantong Sisa menumpuk', 'Saat saldo melewati ambang di Pengaturan, lalu tiap Tutup Bulan.', false, null],
            ['kantong_tekor_menipis', 'kantong', 'Kantong Tekor menipis', 'Saat saldo Kantong Tekor turun di bawah ambang.', false, 30],
            ['kantong_tekor_habis', 'kantong', 'Kantong Tekor habis', 'Saat saldo Kantong Tekor nol.', true, null],
            ['sisa_menalangi_tekor', 'kantong', 'Kantong Sisa menalangi Tekor', 'Saat Kantong Sisa dipakai menutup kekurangan.', false, null],
            ['utama_rendah', 'kantong', 'Saldo Dompet Utama rendah', 'Saat saldo di bawah ambang persen dari perkiraan gaji.', false, 10],
            ['jatuh_tempo', 'biaya_tetap', 'Pengingat jatuh tempo', 'H-3 dan H-0, lalu H+1 bila belum dibayar.', true, null],
            ['tutup_bulan', 'jadwal', 'Waktunya Tutup Bulan', 'Di akhir periode bila belum ditutup.', true, null],
            ['jatah_belum_dibuat', 'jadwal', 'Jatah periode baru belum dibuat', 'Periode sebelumnya sudah ditutup tapi jatah baru belum ada.', false, null],
            ['gaji', 'jadwal', 'Pengingat gaji', 'Pada tanggal gaji: Gaji sudah masuk?', false, null],
        ];
        foreach ($types as $i => [$k, $g, $l, $d, $imp, $pct]) {
            DB::table('notification_types')->insert([
                'key' => $k, 'group_key' => $g, 'label' => $l, 'description' => $d,
                'default_important' => $imp, 'default_percent' => $pct, 'sort_order' => $i,
            ]);
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('notifications');
        Schema::dropIfExists('notification_prefs');
        Schema::dropIfExists('notification_types');
        Schema::dropIfExists('notification_groups');
    }
};
