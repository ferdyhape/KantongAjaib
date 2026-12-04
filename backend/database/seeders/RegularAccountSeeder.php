<?php

namespace Database\Seeders;

/**
 * Sample account with realistic data (5 months of history) for phone testing, separate from the owner account.
 * Safe to run in production: it only creates one new account and stops if that account already exists.
 * Run: php artisan db:seed --class=RegularAccountSeeder (on the server via the Deploy workflow, seed option).
 */
class RegularAccountSeeder extends DemoSeeder
{
    protected string $email = 'normal@kantongajaib.test';

    protected string $accountName = 'Akun Normal';

    protected bool $allowInProduction = true;
}
