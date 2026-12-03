<?php

namespace App\Http\Controllers;

use App\Support\Errors\ApiException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Symfony\Component\Process\Process;
use ZipArchive;

class BackupController extends Controller
{
    /** Framework tables that are not the owner's data. */
    private const SKIP = ['sessions', 'cache', 'cache_locks', 'jobs', 'job_batches', 'failed_jobs',
        'password_reset_tokens', 'personal_access_tokens', 'migrations', 'email_verifications'];

    /** Secret columns are not included in the export. */
    private const SECRET_COLUMNS = ['password', 'remember_token'];

    public function sql(): StreamedResponse
    {
        $c = config('database.connections.'.config('database.default'));
        if (($c['driver'] ?? null) !== 'mysql') {
            throw new ApiException(501, 'backup.mysql_only');
        }

        $process = new Process([
            env('MYSQLDUMP_PATH', 'mysqldump'),
            '--single-transaction', '--routines',
            '-h', $c['host'], '-P', (string) $c['port'], '-u', $c['username'],
            $c['database'],
        ], null, ['MYSQL_PWD' => (string) $c['password']] + getenv());
        $process->setTimeout(300);
        $process->run();
        if (! $process->isSuccessful()) {
            throw new ApiException(500, 'backup.dump_failed');
        }

        $sql = $process->getOutput();

        return response()->streamDownload(
            fn () => print (gzencode($sql)),
            'kantong-ajaib-'.now()->format('Ymd-His').'.sql.gz',
            ['Content-Type' => 'application/gzip'],
        );
    }

    public function csv(): StreamedResponse
    {
        $path = tempnam(sys_get_temp_dir(), 'bk');
        $zip = new ZipArchive;
        $zip->open($path, ZipArchive::OVERWRITE);

        foreach (Schema::getTableListing(DB::getDriverName() === 'mysql' ? DB::getDatabaseName() : null, schemaQualified: false) as $table) {
            if (in_array($table, self::SKIP, true)) {
                continue;
            }
            $columns = array_values(array_diff(Schema::getColumnListing($table), self::SECRET_COLUMNS));
            $zip->addFromString("$table.csv", $this->toCsv($table, $columns));
        }
        $zip->close();

        return response()->streamDownload(function () use ($path) {
            readfile($path);
            @unlink($path);
        }, 'kantong-ajaib-'.now()->format('Ymd-His').'.zip', ['Content-Type' => 'application/zip']);
    }

    private function toCsv(string $table, array $columns): string
    {
        $h = fopen('php://temp', 'r+');
        fputcsv($h, $columns);
        foreach (DB::table($table)->select($columns)->cursor() as $row) {
            fputcsv($h, array_values((array) $row));
        }
        rewind($h);
        $out = stream_get_contents($h);
        fclose($h);

        return $out;
    }
}
