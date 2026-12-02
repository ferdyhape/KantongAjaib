<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('pockets', function (Blueprint $table) {
            $table->decimal('target', 15, 2)->nullable()->after('need_id'); // hanya pecahan tabungan
            $table->boolean('is_default_loan')->default(false)->after('target');
        });
    }

    public function down(): void
    {
        Schema::table('pockets', function (Blueprint $table) {
            $table->dropColumn(['target', 'is_default_loan']);
        });
    }
};
