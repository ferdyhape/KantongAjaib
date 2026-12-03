<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('categories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained();
            $table->string('name', 80);
            $table->string('kind', 10)->nullable(); // masuk, keluar, pindah; null untuk Other
            $table->string('system_key', 20)->nullable(); // gaji, saldo_awal, nabung, other
            $table->boolean('excluded_from_income')->default(false);
            $table->timestamp('archived_at')->nullable();
            $table->timestamps();
            $table->unique(['user_id', 'name']);
        });

        Schema::create('needs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained();
            $table->foreignId('category_id')->constrained('categories');
            $table->string('name', 120);
            $table->decimal('token_value', 15, 2);
            $table->string('type', 10); // tetap, fleksibel
            $table->string('pay_method', 10)->nullable(); // langsung, token (hanya tipe tetap)
            $table->unsignedTinyInteger('due_day')->nullable();
            $table->decimal('estimate', 15, 2)->nullable();
            $table->string('threshold_unit', 10)->nullable(); // token, rupiah
            $table->decimal('threshold_value', 15, 2)->nullable();
            $table->boolean('is_tekor')->default(false);
            $table->string('note', 255)->nullable();
            $table->string('color', 20)->nullable();
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamp('archived_at')->nullable();
            $table->timestamps();
            $table->unique(['user_id', 'name']);
        });

        Schema::create('pockets', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained();
            $table->string('kind', 10); // utama, token, tekor, sisa
            $table->string('name', 120);
            $table->foreignId('need_id')->nullable()->unique()->constrained('needs');
            $table->timestamp('archived_at')->nullable();
            $table->timestamps();
        });

        Schema::create('pocket_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained();
            $table->string('event', 30);
            $table->foreignId('from_pocket_id')->nullable()->constrained('pockets');
            $table->foreignId('to_pocket_id')->nullable()->constrained('pockets');
            $table->decimal('amount', 15, 2);
            $table->string('reason', 120);
            $table->string('reason_detail', 255)->nullable();
            $table->string('reference', 120)->nullable();
            $table->string('period', 7); // YYYY-MM
            $table->foreignId('need_id')->nullable()->constrained('needs');
            $table->foreignId('reverses_id')->nullable()->constrained('pocket_logs');
            $table->json('flags')->nullable();
            $table->timestamp('occurred_at');
            $table->timestamp('created_at')->useCurrent();
            $table->index(['user_id', 'period']);
        });

        $this->guardAppendOnly();
    }

    public function down(): void
    {
        Schema::dropIfExists('pocket_logs');
        Schema::dropIfExists('pockets');
        Schema::dropIfExists('needs');
        Schema::dropIfExists('categories');
    }

    /** The log must not be changed or deleted (#52); guarded in the database, not only in code. */
    private function guardAppendOnly(): void
    {
        $msg = 'pocket_logs bersifat append-only';
        foreach (['UPDATE', 'DELETE'] as $op) {
            $name = 'pocket_logs_no_'.strtolower($op);
            if (DB::getDriverName() === 'sqlite') {
                DB::unprepared("CREATE TRIGGER {$name} BEFORE {$op} ON pocket_logs BEGIN SELECT RAISE(ABORT, '{$msg}'); END");
            } else {
                DB::unprepared("CREATE TRIGGER {$name} BEFORE {$op} ON pocket_logs FOR EACH ROW SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = '{$msg}'");
            }
        }
    }
};
