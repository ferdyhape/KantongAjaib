<?php

namespace Database\Seeders;

use App\Models\User;
use App\Services\Accounts\AccountDefaults;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Laravel\Sanctum\Sanctum;

/**
 * Load data for UI/UX testing: ~500 transactions, names and notes from very short to the longest allowed,
 * many categories, needs, and savings. Everything goes through the API. Separate account from the demo:
 * php artisan db:seed --class=StressSeeder  →  stress@kantongajaib.test / password
 */
class StressSeeder extends DemoSeeder
{
    public function run(): void
    {
        if (app()->isProduction()) {
            $this->command?->error('StressSeeder tidak boleh dijalankan di produksi.');

            return;
        }
        if (User::where('email', 'stress@kantongajaib.test')->exists()) {
            $this->command?->warn('Akun stress sudah ada. Jalankan migrate:fresh lalu seeder lagi untuk mengulang.');

            return;
        }

        $end = now()->copy();
        try {
            $this->seedStress($end);
        } finally {
            Carbon::setTestNow();
        }
    }

    private function text(int $len): string
    {
        $words = ['makan', 'siang', 'bareng', 'tim', 'kantor', 'di', 'warung', 'dekat', 'stasiun', 'karena', 'lembur', 'proyek', 'besar', 'dan', 'lupa', 'bawa', 'bekal', 'jadi', 'beli', 'ayam', 'bakar', 'madu', 'plus', 'es', 'teh'];
        $s = '';
        while (strlen($s) < $len) {
            $s .= $words[mt_rand(0, count($words) - 1)].' ';
        }

        return rtrim(substr($s, 0, $len));
    }

    /** Notes: empty, short, maximum length, one word without spaces, emoji, special characters. */
    private function note(): ?string
    {
        return match (mt_rand(0, 9)) {
            0, 1, 2 => null,
            3, 4 => ucfirst($this->text(mt_rand(4, 14))),
            5 => ucfirst($this->text(mt_rand(40, 90))),
            6 => ucfirst($this->text(200)),
            7 => str_repeat('Superkalifragilistik', 9),
            8 => 'Traktir 🍜🎉 ulang tahun Budi & Siti <3 "spesial" ',
            default => '<b>tebal</b> & <script>alert(1)</script> 100% — “kutip” ‘tunggal’',
        };
    }

    private function seedStress(Carbon $end): void
    {
        mt_srand(7);
        Carbon::setTestNow($end->copy()->startOfMonth()->subMonthsNoOverflow(4)->setTime(8, 0));
        $user = User::create(['name' => 'Pemilik Beban Uji', 'email' => 'stress@kantongajaib.test', 'password' => 'password']);
        $user->forceFill(['email_verified_at' => now()])->save();
        $user->settings()->create();
        AccountDefaults::ensure($user);
        Sanctum::actingAs($user);

        $main = collect($this->api('GET', '/api/pockets'))->firstWhere('kind', 'main')['id'];
        $cats = collect($this->api('GET', '/api/categories'))->pluck('id', 'name');
        foreach (['Zakat', 'Hobi', 'Pendidikan', 'Kesehatan', 'Hewan peliharaan', 'Langganan streaming dan aplikasi digital bulanan keluarga besar dan teman-teman', 'Bensin', 'Hadiah', 'Anak', 'Servis'] as $name) {
            if (isset($cats[$name])) {
                continue;
            }
            $cats[$name] = $this->api('POST', '/api/categories', ['name' => $name, 'kind' => 'expense'])['id'];
        }
        $expenseCats = $cats->only(['Makan', 'Transport', 'Hiburan', 'Zakat', 'Hobi', 'Pendidikan', 'Kesehatan', 'Bensin', 'Hadiah'])->values()->all();

        DB::table('pocket_logs')->insert([
            'user_id' => $user->id, 'event' => 'opening_balance', 'to_pocket_id' => $main, 'reason' => 'Opening balance', 'reason_key' => 'opening_balance', 'reason_detail' => 'Data uji',
            'amount' => '40000000.00', 'period' => now()->format('Y-m'), 'occurred_at' => now(), 'created_at' => now(),
        ]);

        $flex = [
            ['Kopi', 'Hiburan', '25000', 60], ['Makan', 'Makan', '20000', 120], ['Ojek online', 'Transport', '18000', 60],
            ['Jajan sore', 'Makan', '12000', 40], ['Es teh', 'Makan', '5000', 30],
            ['Belanja kebutuhan dapur mingguan di pasar tradisional dan minimarket', 'Makan', '150000', 12],
            ['Langganan streaming musik, film, dan penyimpanan awan keluarga besar bersama sepupu', 'Hiburan', '90000', 4],
            ['Hobi fotografi', 'Hobi', '200000', 4], ['Buku', 'Pendidikan', '85000', 5], ['Vitamin', 'Kesehatan', '60000', 4],
            ['Bensin motor', 'Bensin', '30000', 30], ['Makanan kucing', 'Hewan peliharaan', '45000', 6],
            ['Hadiah', 'Hadiah', '100000', 3], [str_repeat('Kebutuhan bernama sangat panjang ', 3).'ok', 'Servis', '50000', 3],
            ['Zakat', 'Zakat', '250000', 2], ['A', 'Anak', '10000', 6],
        ];
        $needs = [];
        foreach ($flex as [$name, $cat, $value, $tokens]) {
            $needs[$name] = ['id' => $this->api('POST', '/api/needs', [
                'name' => $name, 'category_id' => $cats[$cat], 'token_value' => $value, 'type' => 'flexible',
            ])['id'], 'value' => (int) $value, 'tokens' => $tokens];
        }
        $this->api('POST', '/api/needs', ['name' => 'Sewa apartemen', 'category_id' => $cats['Sewa'], 'token_value' => '1', 'type' => 'fixed', 'pay_method' => 'direct', 'due_day' => 5, 'estimate' => '3500000']);
        $internet = $this->api('POST', '/api/needs', ['name' => 'Internet rumah dan streaming televisi berlangganan paket keluarga super cepat', 'category_id' => $cats['Tagihan'], 'token_value' => '450000', 'type' => 'fixed', 'pay_method' => 'token', 'due_day' => 20])['id'];
        $electricity = $this->api('POST', '/api/needs', ['name' => 'Listrik', 'category_id' => $cats['Tagihan'], 'token_value' => '600000', 'type' => 'fixed', 'pay_method' => 'token', 'due_day' => 31])['id'];
        $this->api('POST', '/api/needs', ['name' => 'Cicilan', 'category_id' => $cats['Tagihan'], 'token_value' => '1', 'type' => 'fixed', 'pay_method' => 'direct', 'due_day' => 1, 'estimate' => '2750000']);
        $shortfall = $this->api('POST', '/api/needs', ['name' => 'Kantong Tekor', 'category_id' => $cats['Tagihan'], 'token_value' => '100000', 'type' => 'flexible', 'is_shortfall' => true])['id'];

        $pockets = [];
        foreach ([['Dana Darurat', '30000000', true], ['Liburan', '8000000', false], ['Dana pernikahan dan resepsi keluarga besar di kampung halaman tahun depan', '120000000', false],
            ['Laptop', '15000000', false], ['X', '500000', false], ['Dana pensiun dini', '1000000000', false]] as [$n, $t, $loan]) {
            $pockets[] = $this->api('POST', '/api/pockets', ['name' => $n, 'target' => $t, 'is_default_loan' => $loan])['id'];
            DB::table('pocket_logs')->insert([
                'user_id' => $user->id, 'event' => 'opening_balance', 'to_pocket_id' => end($pockets), 'reason' => 'Opening balance', 'reason_key' => 'opening_balance', 'reason_detail' => 'Data uji',
                'amount' => (string) mt_rand(0, 6000000), 'period' => now()->format('Y-m'), 'occurred_at' => now(), 'created_at' => now(),
            ]);
        }

        $first = $end->copy()->startOfMonth()->subMonthsNoOverflow(4);
        $made = 0;
        for ($m = 0; $m < 5; $m++) {
            $start = $first->copy()->addMonthsNoOverflow($m)->startOfMonth();
            $last = $m === 4 ? $end->copy()->startOfDay() : $start->copy()->endOfMonth()->startOfDay();
            Carbon::setTestNow($start->copy()->setTime(8, 0));
            if ($m > 0) {
                $this->api('POST', '/api/period/close', ['accept_unpaid' => true]);
            }
            $this->api('POST', '/api/transactions', ['type' => 'income', 'title' => 'Gaji', 'note' => 'Gaji bulanan', 'amount' => '75000000']);
            $allotment = $this->api('POST', '/api/allotments', ['source' => $m === 0 ? 'blank' : 'copy'])['allotment']['id'];
            if ($m === 0) {
                foreach ($needs as $n) {
                    $this->api('POST', "/api/allotments/{$allotment}/items", ['need_id' => $n['id'], 'tokens' => $n['tokens'] * 5]);
                }
                foreach ([$internet => 1, $electricity => 1, $shortfall => 3] as $id => $tokens) {
                    $this->api('POST', "/api/allotments/{$allotment}/items", ['need_id' => $id, 'tokens' => $tokens]);
                }
            }
            $this->api('POST', "/api/allotments/{$allotment}/approve");

            $names = [];
            foreach ($needs as $k => $n) {
                $names = array_merge($names, array_fill(0, $n['tokens'], $k));
            }
            for ($d = $start->copy()->addDay(); $d->lte($last); $d->addDay()) {
                Carbon::setTestNow($d->copy()->setTime(mt_rand(7, 21), mt_rand(0, 59)));
                $day = (int) $d->day;
                if ($day === 1 || $day === 5) {
                    $this->attempt('POST', '/api/transactions', ['type' => 'expense', 'title' => $day === 5 ? 'Sewa apartemen' : 'Cicilan', 'note' => null, 'amount' => $day === 5 ? '3500000' : '2750000', 'category_id' => $cats[$day === 5 ? 'Sewa' : 'Tagihan']]);
                }
                if ($day === 20) {
                    $this->attempt('POST', '/api/transactions', ['type' => 'token', 'need_id' => $internet, 'tokens' => 1, 'paid' => '450000']);
                }
                if ($day === 28) {
                    $this->attempt('POST', '/api/transactions', ['type' => 'token', 'need_id' => $electricity, 'tokens' => 1, 'paid' => '587000']);
                }
                if ($day % 6 === 0) {
                    $to = $pockets[mt_rand(0, count($pockets) - 1)];
                    $this->attempt('POST', '/api/transfers', ['from_pocket_id' => $main, 'to_pocket_id' => $to, 'amount' => (string) (mt_rand(1, 30) * 50000), 'note' => $this->note()]);
                }

                $count = mt_rand(3, 7);
                for ($i = 0; $i < $count; $i++) {
                    $roll = mt_rand(1, 100);
                    if ($roll <= 66) {
                        $name = $names[mt_rand(0, count($names) - 1)];
                        $n = $needs[$name];
                        $tokens = 1;
                        $paid = $n['value'] * $tokens + [-3000, -1000, 0, 0, 0, 0, 0, 0, 0, 5000][mt_rand(0, 6)];
                        $tx = $this->attempt('POST', '/api/transactions', ['type' => 'token', 'need_id' => $n['id'], 'tokens' => $tokens, 'paid' => (string) max(1000, $paid), 'note' => $this->note()]);
                    } elseif ($roll <= 90) {
                        $title = [$this->text(mt_rand(3, 10)), $this->text(mt_rand(30, 60)), $this->text(160), 'Beli', 'Pembelian peralatan rumah tangga'][mt_rand(0, 4)];
                        $tx = $this->attempt('POST', '/api/transactions', ['type' => 'expense', 'title' => ucfirst($title), 'note' => $this->note() ?? ucfirst($title),
                            'amount' => (string) [2000, 15000, 87500, 340000, 1250000, 450000, 90000][mt_rand(0, 6)], 'category_id' => $expenseCats[mt_rand(0, count($expenseCats) - 1)]]);
                    } else {
                        $title = ['Freelance', 'Bonus', 'Jual laptop lama dan aksesoris beserta tas dan charger bawaan', 'THR'][mt_rand(0, 3)];
                        $tx = $this->attempt('POST', '/api/transactions', ['type' => 'income', 'title' => $title, 'note' => $this->note() ?? $title, 'amount' => (string) mt_rand(1, 40) * 100000]);
                    }
                    $made += $tx ? 1 : 0;
                    $id = $tx['transaction']['id'] ?? $tx['id'] ?? null;
                    if ($id && mt_rand(1, 100) <= 4) {
                        $this->attempt('POST', "/api/transactions/{$id}/reverse");
                    }
                }
            }
        }
        Carbon::setTestNow($end);
        $this->command?->info("Akun beban siap: stress@kantongajaib.test / password ({$made} transaksi)");
    }
}
