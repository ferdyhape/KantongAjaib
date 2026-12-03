<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('allotments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained();
            $table->string('period', 7); // YYYY-MM of the period start date
            $table->string('status', 10)->default('draft'); // draft, approved
            $table->string('source', 10); // nol, salin, template
            $table->timestamp('approved_at')->nullable();
            $table->timestamp('closed_at')->nullable(); // filled by Close Month (Phase 8)
            $table->timestamps();
            $table->unique(['user_id', 'period']);
        });

        Schema::create('allotment_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('allotment_id')->constrained()->cascadeOnDelete();
            $table->string('kind', 10); // token, tabungan
            $table->foreignId('need_id')->nullable()->constrained('needs');
            $table->foreignId('pocket_id')->nullable()->constrained('pockets');
            $table->string('name', 120); // copy made when the item is created (#52)
            $table->string('category_name', 80)->nullable();
            $table->decimal('token_value', 15, 2)->nullable();
            $table->unsignedInteger('tokens')->nullable();
            $table->decimal('amount', 15, 2);
            $table->timestamps();
        });

        Schema::create('allotment_templates', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained();
            $table->json('items');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('allotment_templates');
        Schema::dropIfExists('allotment_items');
        Schema::dropIfExists('allotments');
    }
};
