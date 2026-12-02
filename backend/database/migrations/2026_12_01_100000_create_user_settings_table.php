<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('user_settings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained()->cascadeOnDelete();
            $table->unsignedTinyInteger('period_start_day')->default(1);
            $table->string('notification_email')->nullable();
            $table->decimal('kantong_sisa_threshold', 15, 2)->nullable();
            $table->string('timezone', 64)->nullable();
            $table->unsignedTinyInteger('default_send_hour')->nullable();
            $table->unsignedTinyInteger('salary_day')->nullable();
            $table->decimal('salary_estimate', 15, 2)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('user_settings');
    }
};
