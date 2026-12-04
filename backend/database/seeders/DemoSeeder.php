<?php

namespace Database\Seeders;

use App\Models\User;
use App\Services\Accounts\AccountDefaults;
use Illuminate\Contracts\Http\Kernel;
use Illuminate\Database\Seeder;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

/**
 * Development test data: account, balances, needs, savings, this month's allotment, and a few transactions.
 * Everything goes through the API endpoints so the same business rules apply. Run: php artisan db:seed --class=DemoSeeder
 * Login: demo@kantongajaib.test / password (fictional demo data).
 * Login: demo@kantongajaib.test / password
 */
class DemoSeeder extends Seeder
{
    protected string $email = 'demo@kantongajaib.test';

    protected string $accountName = 'Pemilik Demo';

    protected bool $allowInProduction = false;

    private ?string $token = null;

    /** DEMO_TUTUP_BULAN=1 prepares data in the previous month so its period can already be closed. */
    public function run(): void
    {
        if (filter_var(env('DEMO_TUTUP_BULAN', false), FILTER_VALIDATE_BOOLEAN)) {
            Carbon::setTestNow(now()->subMonthNoOverflow()->startOfMonth()->addDays(14)->setTime(9, 0));
        }
        $end = now()->copy();
        try {
            $this->seed($end);
        } finally {
            Carbon::setTestNow();
        }
    }

    private function seed(Carbon $end): void
    {
        if (app()->isProduction() && ! $this->allowInProduction) {
            $this->command?->error('Seeder ini tidak boleh dijalankan di produksi.');

            return;
        }

        $user = User::where('email', $this->email)->first();
        if ($user && DB::table('pocket_logs')->where('user_id', $user->id)->exists()) {
            $this->command?->warn("Akun {$this->email} sudah berisi data; tidak ditimpa.");

            return;
        }

        Carbon::setTestNow($end->copy()->startOfMonth()->subMonthsNoOverflow(4)->setTime(8, 0));
        // A half-finished account from a failed attempt (no data) is reused, not duplicated.
        $user ??= User::create(['name' => $this->accountName, 'email' => $this->email, 'password' => 'password']);
        $user->forceFill(['email_verified_at' => $user->email_verified_at ?? now()])->save();
        $user->settings()->firstOrCreate([]);
        AccountDefaults::ensure($user);
        // A real token, not Sanctum::actingAs (needs Mockery, a dev dependency absent in production).
        $this->token = $user->createToken('seeder')->plainTextToken;
        try {
            $this->isi($user, $end);
        } finally {
            $user->tokens()->delete();
            $this->token = null;
        }
    }

    private function isi(User $user, Carbon $end): void
    {

        $pockets = collect($this->api('GET', '/api/pockets'));
        $main = $pockets->firstWhere('kind', 'main')['id'];
        $categories = collect($this->api('GET', '/api/categories'))->pluck('id', 'name');

        DB::table('pocket_logs')->insert([
            'user_id' => $user->id, 'event' => 'opening_balance', 'to_pocket_id' => $main, 'reason' => 'Opening balance', 'reason_key' => 'opening_balance', 'reason_detail' => 'Data demo',
            'amount' => '5000000.00', 'period' => now()->format('Y-m'), 'occurred_at' => now(), 'created_at' => now(),
        ]);

        $needs = [];
        foreach ([
            ['Makan harian', 'Makan', '20000'],
            ['Transport', 'Transport', '15000'],
            ['Kopi', 'Hiburan', '25000'],
        ] as [$name, $cat, $value]) {
            $needs[$name] = $this->api('POST', '/api/needs', [
                'name' => $name, 'category_id' => $categories[$cat], 'token_value' => $value, 'type' => 'flexible',
            ])['id'];
        }

        // Fixed costs: rent is paid directly with an estimate, internet through tokens.
        $this->api('POST', '/api/needs', [
            'name' => 'Sewa kos', 'category_id' => $categories['Sewa'], 'token_value' => '1', 'type' => 'fixed',
            'pay_method' => 'direct', 'due_day' => 5, 'estimate' => '1500000',
        ]);
        $needs['Internet'] = $this->api('POST', '/api/needs', [
            'name' => 'Internet', 'category_id' => $categories['Tagihan'], 'token_value' => '300000', 'type' => 'fixed',
            'pay_method' => 'token', 'due_day' => 20,
        ])['id'];
        $needs['Kantong Tekor'] = $this->api('POST', '/api/needs', [
            'name' => 'Kantong Tekor', 'category_id' => $categories['Tagihan'], 'token_value' => '100000', 'type' => 'flexible', 'is_shortfall' => true,
        ])['id'];
        $emergency = $this->api('POST', '/api/pockets', ['name' => 'Dana Darurat', 'target' => '10000000', 'is_default_loan' => true])['id'];
        $vacation = $this->api('POST', '/api/pockets', ['name' => 'Liburan', 'target' => '3000000'])['id'];
        foreach ([[$emergency, '1500000'], [$vacation, '400000']] as [$id, $amount]) {
            DB::table('pocket_logs')->insert([
                'user_id' => $user->id, 'event' => 'opening_balance', 'to_pocket_id' => $id, 'reason' => 'Opening balance', 'reason_key' => 'opening_balance', 'reason_detail' => 'Data demo',
                'amount' => $amount, 'period' => now()->format('Y-m'), 'occurred_at' => now(), 'created_at' => now(),
            ]);
        }

        $this->history($end, $needs, $main, $emergency, $vacation);

        $this->command?->info("Akun siap: {$this->email}");
    }

    /**
     * Five running months: each month salary comes in, the allotment is approved, a dozen to dozens of transactions,
     * bills are paid, savings are filled; months before this one are closed. Fixed randomness (seed 42) so it is repeatable.
     */
    private function history(Carbon $end, array $needs, int $main, int $emergency, int $vacation): void
    {
        mt_srand(42);
        $first = $end->copy()->startOfMonth()->subMonthsNoOverflow(4);
        $meals = ['Nasi padang', 'Warteg', 'Ayam geprek', 'Bakso', 'Mie ayam', 'Nasi goreng', 'Soto', 'Gado-gado'];
        $outs = [['Belanja bulanan', 180000, 420000], ['Pulsa', 25000, 100000], ['Parkir', 3000, 10000], ['Nonton bioskop', 50000, 110000],
            ['Servis motor', 80000, 250000], ['Obat', 20000, 90000], ['Cukur rambut', 35000, 60000], ['Hadiah teman', 75000, 200000]];
        $ins = [['Freelance', 300000, 900000], ['Jual barang bekas', 50000, 250000], ['Bonus proyek', 200000, 600000]];

        for ($m = 0; $m < 5; $m++) {
            $start = $first->copy()->addMonthsNoOverflow($m)->startOfMonth();
            $last = $m === 4 ? $end->copy()->startOfDay() : $start->copy()->endOfMonth()->startOfDay();
            Carbon::setTestNow($start->copy()->setTime(8, 0));

            if ($m > 0) {
                $this->api('POST', '/api/period/close', ['accept_unpaid' => true]);
            }
            $this->api('POST', '/api/transactions', ['type' => 'income', 'title' => 'Gaji', 'note' => 'Gaji bulanan', 'amount' => '5500000']);

            $allotment = $this->api('POST', '/api/allotments', ['source' => $m === 0 ? 'blank' : 'copy'])['allotment']['id'];
            if ($m === 0) {
                foreach ([['Makan harian', 40], ['Transport', 20], ['Kopi', 10], ['Internet', 1], ['Kantong Tekor', 2]] as [$name, $tokens]) {
                    $this->api('POST', "/api/allotments/{$allotment}/items", ['need_id' => $needs[$name], 'tokens' => $tokens]);
                }
            }
            $this->api('POST', "/api/allotments/{$allotment}/approve");

            for ($d = $start->copy()->addDay(); $d->lte($last); $d->addDay()) {
                Carbon::setTestNow($d->copy()->setTime(12, 0));
                $day = (int) $d->day;

                if ($day === 5) {
                    $this->attempt('POST', '/api/transactions', ['type' => 'expense', 'title' => 'Sewa kos', 'note' => 'Sewa kos', 'amount' => '1500000']);
                }
                if ($day === 20) {
                    $this->attempt('POST', '/api/transactions', ['type' => 'token', 'need_id' => $needs['Internet'], 'tokens' => 1, 'paid' => '300000']);
                }
                if ($day === 26) {
                    $this->attempt('POST', '/api/transfers', ['from_pocket_id' => $main, 'to_pocket_id' => $emergency, 'amount' => (string) (250000 + $m * 50000), 'note' => 'Sisihkan bulanan']);
                    $this->attempt('POST', '/api/transfers', ['from_pocket_id' => $main, 'to_pocket_id' => $vacation, 'amount' => '150000', 'note' => 'Tabungan liburan']);
                }

                foreach ([['Makan harian', 20000, 55], ['Makan harian', 20000, 40], ['Transport', 15000, 60], ['Kopi', 25000, 35]] as [$name, $value, $chance]) {
                    if (mt_rand(1, 100) <= $chance) {
                        $paid = $value + [-3000, 0, 0, 0, 5000, 8000][mt_rand(0, 5)];
                        $this->attempt('POST', '/api/transactions', ['type' => 'token', 'need_id' => $needs[$name], 'tokens' => 1, 'paid' => (string) $paid,
                            'note' => $name === 'Makan harian' ? $meals[mt_rand(0, count($meals) - 1)] : null]);
                    }
                }
                if (mt_rand(1, 100) <= 22) {
                    [$title, $lo, $hi] = $outs[mt_rand(0, count($outs) - 1)];
                    $this->attempt('POST', '/api/transactions', ['type' => 'expense', 'title' => $title, 'note' => $title, 'amount' => (string) (round(mt_rand($lo, $hi) / 1000) * 1000)]);
                }
                if (mt_rand(1, 100) <= 7) {
                    [$title, $lo, $hi] = $ins[mt_rand(0, count($ins) - 1)];
                    $this->attempt('POST', '/api/transactions', ['type' => 'income', 'title' => $title, 'note' => $title, 'amount' => (string) (round(mt_rand($lo, $hi) / 1000) * 1000)]);
                }
            }
        }
        Carbon::setTestNow($end);
    }

    /** Like api(), but business-rule rejections (e.g. out of tokens) are skipped so the data stays plausible. */
    protected function attempt(string $method, string $uri, array $data = []): ?array
    {
        try {
            return $this->api($method, $uri, array_filter($data, fn ($v) => $v !== null));
        } catch (\RuntimeException) {
            return null;
        }
    }

    /** Calls an API endpoint in-process as the logged-in account. */
    protected function api(string $method, string $uri, array $data = []): array
    {
        $request = Request::create($uri, $method, [], [], [], array_filter([
            'CONTENT_TYPE' => 'application/json', 'HTTP_ACCEPT' => 'application/json',
            'HTTP_AUTHORIZATION' => $this->token ? "Bearer {$this->token}" : null,
        ]), $data ? json_encode($data) : null);
        $response = app(Kernel::class)->handle($request);

        if ($response->getStatusCode() >= 400) {
            throw new \RuntimeException("Seeder gagal di {$method} {$uri}: ".$response->getContent());
        }

        return json_decode($response->getContent(), true) ?? [];
    }
}
