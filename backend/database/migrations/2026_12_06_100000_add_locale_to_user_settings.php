<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** R7: bahasa per pengguna. Akun yang sudah ada tetap Indonesia lewat nilai bawaan 'id'. Idempoten. */
return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('user_settings', 'locale')) {
            Schema::table('user_settings', function (Blueprint $table) {
                $table->string('locale', 5)->default('id');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('user_settings', 'locale')) {
            Schema::table('user_settings', function (Blueprint $table) {
                $table->dropColumn('locale');
            });
        }
    }
};
