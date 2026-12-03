<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('transactions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained();
            $table->string('type', 10); // token, masuk, keluar, pindah
            $table->foreignId('need_id')->nullable()->constrained('needs');
            $table->foreignId('category_id')->nullable()->constrained('categories');
            $table->string('title', 160);
            $table->string('note', 200)->nullable();
            $table->unsignedInteger('tokens')->nullable();
            $table->unsignedInteger('extra_tokens')->default(0);
            $table->decimal('amount', 15, 2); // token value or "Other" amount
            $table->decimal('paid', 15, 2); // the real money that left or came in
            $table->decimal('change', 15, 2)->default(0);
            $table->decimal('shortfall', 15, 2)->default(0);
            $table->date('occurred_on');
            $table->boolean('backdated')->default(false);
            $table->string('period', 7);
            $table->timestamp('reversed_at')->nullable();
            $table->timestamps();
            $table->index(['user_id', 'period']);
        });

        Schema::table('pocket_logs', function (Blueprint $table) {
            $table->unsignedBigInteger('transaction_id')->nullable()->index(); // no FK: an ALTER with an FK rebuilds the table on SQLite and drops the append-only trigger
        });
    }

    public function down(): void
    {
        Schema::table('pocket_logs', function (Blueprint $table) {
            $table->dropIndex(['transaction_id']);
            $table->dropColumn('transaction_id');
        });
        Schema::dropIfExists('transactions');
    }
};
