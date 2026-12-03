<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * R7: labels/descriptions of notification types and groups now live only in lang/{id,en}/notifications.php (the API reads them from there).
 * The old DB columns are dropped; down() restores them empty (the original text is in the table-creating migration and lang/id).
 */
return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasColumn('notification_groups', 'label')) {
            Schema::table('notification_groups', fn (Blueprint $t) => $t->dropColumn('label'));
        }
        foreach (['label', 'description'] as $column) {
            if (Schema::hasColumn('notification_types', $column)) {
                Schema::table('notification_types', fn (Blueprint $t) => $t->dropColumn($column));
            }
        }
    }

    public function down(): void
    {
        if (! Schema::hasColumn('notification_groups', 'label')) {
            Schema::table('notification_groups', fn (Blueprint $t) => $t->string('label', 60)->default(''));
        }
        if (! Schema::hasColumn('notification_types', 'label')) {
            Schema::table('notification_types', fn (Blueprint $t) => $t->string('label', 80)->default(''));
        }
        if (! Schema::hasColumn('notification_types', 'description')) {
            Schema::table('notification_types', fn (Blueprint $t) => $t->string('description', 255)->default(''));
        }
    }
};
