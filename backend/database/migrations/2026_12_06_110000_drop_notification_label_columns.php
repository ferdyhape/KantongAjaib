<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * R7: label/deskripsi jenis dan grup notifikasi kini hanya di lang/{id,en}/notifications.php (API membacanya dari sana).
 * Kolom DB lama dibuang; down() mengembalikannya kosong (teks aslinya ada di migrasi pembuat tabel dan lang/id).
 */
return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasColumn('notification_groups', 'label')) {
            Schema::table('notification_groups', fn (Blueprint $t) => $t->dropColumn('label'));
        }
        foreach (['label', 'description'] as $column) {
            if (Schema::hasColumn('notification_types', $column)) {
                Schema::table('notification_types', fn (Blueprint $t) => $t->dropColumn($column));
            }
        }
    }

    public function down(): void
    {
        if (! Schema::hasColumn('notification_groups', 'label')) {
            Schema::table('notification_groups', fn (Blueprint $t) => $t->string('label', 60)->default(''));
        }
        if (! Schema::hasColumn('notification_types', 'label')) {
            Schema::table('notification_types', fn (Blueprint $t) => $t->string('label', 80)->default(''));
        }
        if (! Schema::hasColumn('notification_types', 'description')) {
            Schema::table('notification_types', fn (Blueprint $t) => $t->string('description', 255)->default(''));
        }
    }
};
