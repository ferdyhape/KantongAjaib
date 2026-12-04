<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * R11: users.role (user|admin) and per-account permissions. Accounts that were allowed to download backups
 * (the BACKUP_EMAILS list) are converted to the backup.export permission so their access is not lost.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('users', 'role')) {
            Schema::table('users', function (Blueprint $table) {
                $table->string('role', 20)->default('user');
            });
        }

        if (! Schema::hasTable('user_permissions')) {
            Schema::create('user_permissions', function (Blueprint $table) {
                $table->id();
                $table->foreignId('user_id')->constrained()->cascadeOnDelete();
                $table->string('permission', 60);
                $table->timestamps();
                $table->unique(['user_id', 'permission']);
            });
        }

        $emails = (array) config('auth.backup_emails', []);
        if ($emails === []) {
            return;
        }
        foreach (DB::table('users')->whereIn(DB::raw('lower(email)'), $emails)->pluck('id') as $id) {
            DB::table('user_permissions')->updateOrInsert(
                ['user_id' => $id, 'permission' => 'backup.export'],
                ['created_at' => now(), 'updated_at' => now()],
            );
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('user_permissions');

        if (Schema::hasColumn('users', 'role')) {
            Schema::table('users', function (Blueprint $table) {
                $table->dropColumn('role');
            });
        }
    }
};
