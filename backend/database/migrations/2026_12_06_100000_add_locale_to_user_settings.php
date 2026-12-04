<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** R7: per-user language. Existing accounts stay Indonesian through the default value 'id'. Idempotent. */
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
