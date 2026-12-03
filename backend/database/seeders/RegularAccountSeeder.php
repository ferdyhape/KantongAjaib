<?php

namespace Database\Seeders;

/**
 * Akun contoh berisi data realistis (5 bulan riwayat) untuk uji di HP, terpisah dari akun pemilik.
 * Boleh jalan di produksi karena hanya membuat satu akun baru dan berhenti bila akun itu sudah ada.
 * Jalankan: php artisan db:seed --class=RegularAccountSeeder (di server lewat workflow Deploy, opsi seed).
 */
class RegularAccountSeeder extends DemoSeeder
{
    protected string $email = 'normal@kantongajaib.test';

    protected string $accountName = 'Akun Normal';

    protected bool $allowInProduction = true;
}
