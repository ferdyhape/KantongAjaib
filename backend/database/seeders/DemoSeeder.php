<?php

namespace Database\Seeders;

use App\Models\User;
use App\Services\AkunDefaults;
use Illuminate\Contracts\Http\Kernel;
use Illuminate\Database\Seeder;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Laravel\Sanctum\Sanctum;

/**
 * Data uji untuk pengembangan: akun, saldo, kebutuhan, tabungan, jatah bulan ini, dan beberapa transaksi.
 * Semua lewat endpoint API supaya aturan bisnis yang sama berlaku. Jalankan: php artisan db:seed --class=DemoSeeder
 * Login: demo@kantongajaib.test / password
 */
class DemoSeeder extends Seeder
{
    /** DEMO_TUTUP_BULAN=1 menyiapkan data di bulan lalu sehingga periodenya sudah bisa ditutup. */
    public function run(): void
    {
        if (filter_var(env('DEMO_TUTUP_BULAN', false), FILTER_VALIDATE_BOOLEAN)) {
            Carbon::setTestNow(now()->subMonthNoOverflow()->startOfMonth()->addDays(14)->setTime(9, 0));
        }
        try {
            $this->seed();
        } finally {
            Carbon::setTestNow();
        }
    }

    private function seed(): void
    {
        if (app()->isProduction()) {
            $this->command?->error('DemoSeeder tidak boleh dijalankan di produksi.');

            return;
        }

        if (User::where('email', 'demo@kantongajaib.test')->exists()) {
            $this->command?->warn('Akun demo sudah ada. Jalankan migrate:fresh --seed --seeder=DemoSeeder untuk mengulang.');

            return;
        }

        $user = User::create(['name' => 'Pemilik Demo', 'email' => 'demo@kantongajaib.test', 'password' => 'password']);
        $user->settings()->create();
        AkunDefaults::ensure($user);
        Sanctum::actingAs($user);

        $pockets = collect($this->api('GET', '/api/pockets'));
        $utama = $pockets->firstWhere('kind', 'utama')['id'];
        $categories = collect($this->api('GET', '/api/categories'))->pluck('id', 'name');

        DB::table('pocket_logs')->insert([
            'user_id' => $user->id, 'event' => 'saldo_awal', 'to_pocket_id' => $utama, 'reason' => 'Saldo awal demo',
            'amount' => '5000000.00', 'period' => now()->format('Y-m'), 'occurred_at' => now(), 'created_at' => now(),
        ]);

        $needs = [];
        foreach ([
            ['Makan harian', 'Makan', '20000'],
            ['Transport', 'Transport', '15000'],
            ['Kopi', 'Hiburan', '25000'],
        ] as [$name, $cat, $value]) {
            $needs[$name] = $this->api('POST', '/api/needs', [
                'name' => $name, 'category_id' => $categories[$cat], 'token_value' => $value, 'type' => 'fleksibel',
            ])['id'];
        }

        // Biaya tetap: sewa dibayar langsung dengan perkiraan, internet lewat token.
        $this->api('POST', '/api/needs', [
            'name' => 'Sewa kos', 'category_id' => $categories['Sewa'], 'token_value' => '1', 'type' => 'tetap',
            'pay_method' => 'langsung', 'due_day' => 5, 'estimate' => '1500000',
        ]);
        $needs['Internet'] = $this->api('POST', '/api/needs', [
            'name' => 'Internet', 'category_id' => $categories['Tagihan'], 'token_value' => '300000', 'type' => 'tetap',
            'pay_method' => 'token', 'due_day' => 20,
        ])['id'];
        $needs['Kantong Tekor'] = $this->api('POST', '/api/needs', [
            'name' => 'Kantong Tekor', 'category_id' => $categories['Tagihan'], 'token_value' => '100000', 'type' => 'fleksibel', 'is_tekor' => true,
        ])['id'];
        $darurat = $this->api('POST', '/api/pockets', ['name' => 'Dana Darurat', 'target' => '10000000', 'is_default_loan' => true])['id'];
        $liburan = $this->api('POST', '/api/pockets', ['name' => 'Liburan', 'target' => '3000000'])['id'];
        foreach ([[$darurat, '1500000'], [$liburan, '400000']] as [$id, $amount]) {
            DB::table('pocket_logs')->insert([
                'user_id' => $user->id, 'event' => 'saldo_awal', 'to_pocket_id' => $id, 'reason' => 'Saldo awal demo',
                'amount' => $amount, 'period' => now()->format('Y-m'), 'occurred_at' => now(), 'created_at' => now(),
            ]);
        }

        $allotment = $this->api('POST', '/api/allotments', ['source' => 'nol'])['allotment']['id'];
        foreach ([['Makan harian', 20], ['Transport', 10], ['Kopi', 4], ['Internet', 1], ['Kantong Tekor', 2]] as [$name, $tokens]) {
            $this->api('POST', "/api/allotments/{$allotment}/items", ['need_id' => $needs[$name], 'tokens' => $tokens]);
        }
        $this->api('POST', "/api/allotments/{$allotment}/approve");

        // Transaksi contoh: token pas, kembalian, tekor yang ditutup saran, lalu uang masuk dan keluar.
        $this->api('POST', '/api/transactions', ['type' => 'token', 'need_id' => $needs['Makan harian'], 'tokens' => 1, 'paid' => '20000']);
        $this->api('POST', '/api/transactions', ['type' => 'token', 'need_id' => $needs['Transport'], 'tokens' => 1, 'paid' => '12000']);
        $this->api('POST', '/api/transactions', ['type' => 'token', 'need_id' => $needs['Kopi'], 'tokens' => 1, 'paid' => '31000',
            'sources' => [['pocket_id' => $utama, 'amount' => '6000']]]);
        $this->api('POST', '/api/transactions', ['type' => 'masuk', 'title' => 'Bonus', 'note' => 'Bonus proyek', 'amount' => '250000']);
        $this->api('POST', '/api/transactions', ['type' => 'keluar', 'title' => 'Cukur rambut', 'note' => 'Cukur rambut', 'amount' => '45000']);

        $this->command?->info('Akun demo siap: demo@kantongajaib.test / password');
    }

    /** Memanggil endpoint API di dalam proses sebagai akun yang sedang login. */
    private function api(string $method, string $uri, array $data = []): array
    {
        $request = Request::create($uri, $method, [], [], [], [
            'CONTENT_TYPE' => 'application/json', 'HTTP_ACCEPT' => 'application/json',
        ], $data ? json_encode($data) : null);
        $response = app(Kernel::class)->handle($request);

        if ($response->getStatusCode() >= 400) {
            throw new \RuntimeException("Seeder gagal di {$method} {$uri}: ".$response->getContent());
        }

        return json_decode($response->getContent(), true) ?? [];
    }
}
