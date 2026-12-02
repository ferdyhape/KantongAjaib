<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('allotment_items', function (Blueprint $table) {
            $table->unsignedSmallInteger('freq_times')->nullable();
            $table->unsignedSmallInteger('freq_every')->nullable();
            $table->string('freq_unit', 10)->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('allotment_items', function (Blueprint $table) {
            $table->dropColumn(['freq_times', 'freq_every', 'freq_unit']);
        });
    }
};
