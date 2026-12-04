<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Due date changed for a single period only; master data is unchanged (#79).
        Schema::create('bill_due_overrides', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained();
            $table->foreignId('need_id')->constrained('needs');
            $table->string('period', 7);
            $table->date('due_on');
            $table->timestamps();
            $table->unique(['need_id', 'period']);
        });

        // The bill funding reminder appears once per bill per day (#70).
        Schema::create('bill_reminders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained();
            $table->foreignId('need_id')->constrained('needs');
            $table->string('period', 7);
            $table->date('reminded_on');
            $table->timestamps();
            $table->unique(['need_id', 'period', 'reminded_on']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('bill_reminders');
        Schema::dropIfExists('bill_due_overrides');
    }
};
