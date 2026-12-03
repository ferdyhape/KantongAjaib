<?php

use App\Services\Notifications\NotificationText;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * R4: teks tersimpan → kunci. Menambah kunci+parameter alasan di pocket_logs (baris lama tidak disentuh, D2=A)
 * dan parameter di notifications (baris lama diturunkan bila teksnya bisa dirender ulang persis sama). Idempoten.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('pocket_logs', 'reason_key')) {
            Schema::table('pocket_logs', function (Blueprint $table) {
                $table->string('reason_key', 40)->nullable()->after('reason_detail');
                $table->json('reason_params')->nullable()->after('reason_key');
            });
        }
        $this->guardAppendOnly();

        if (! Schema::hasColumn('notifications', 'params')) {
            Schema::table('notifications', function (Blueprint $table) {
                $table->json('params')->nullable()->after('body');
            });
        }

        DB::table('notifications')->whereNull('params')->orderBy('id')->chunkById(200, function ($rows) {
            foreach ($rows as $n) {
                $params = NotificationText::derive($n->type_key, $n->title, $n->body, $n->amount, $n->period);
                if ($params !== null) {
                    DB::table('notifications')->where('id', $n->id)->update(['params' => json_encode($params, JSON_UNESCAPED_UNICODE)]);
                }
            }
        });
    }

    public function down(): void
    {
        if (Schema::hasColumn('notifications', 'params')) {
            Schema::table('notifications', fn (Blueprint $table) => $table->dropColumn('params'));
        }
        if (Schema::hasColumn('pocket_logs', 'reason_key')) {
            Schema::table('pocket_logs', fn (Blueprint $table) => $table->dropColumn(['reason_key', 'reason_params']));
        }
        $this->guardAppendOnly();
    }

    /** Pastikan trigger append-only (#52) tetap ada setelah perubahan skema. */
    private function guardAppendOnly(): void
    {
        $msg = 'pocket_logs bersifat append-only';
        foreach (['UPDATE', 'DELETE'] as $op) {
            $name = 'pocket_logs_no_'.strtolower($op);
            if ($this->triggerExists($name)) {
                continue;
            }
            if (DB::getDriverName() === 'sqlite') {
                DB::unprepared("CREATE TRIGGER {$name} BEFORE {$op} ON pocket_logs BEGIN SELECT RAISE(ABORT, '{$msg}'); END");
            } else {
                DB::unprepared("CREATE TRIGGER {$name} BEFORE {$op} ON pocket_logs FOR EACH ROW SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = '{$msg}'");
            }
        }
    }

    private function triggerExists(string $name): bool
    {
        if (DB::getDriverName() === 'sqlite') {
            return DB::table('sqlite_master')->where('type', 'trigger')->where('name', $name)->exists();
        }

        return DB::table('information_schema.TRIGGERS')->where('TRIGGER_SCHEMA', DB::getDatabaseName())->where('TRIGGER_NAME', $name)->exists();
    }
};
