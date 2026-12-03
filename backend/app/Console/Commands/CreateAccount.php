<?php

namespace App\Console\Commands;

use App\Models\User;
use App\Services\Accounts\AccountDefaults;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Validator;

#[Signature('account:create {email : Email login} {--name=Pemilik : Nama tampilan}')]
#[Description('Membuat akun (cadangan bila pendaftaran di aplikasi ditutup)')]
class CreateAccount extends Command
{
    public function handle(): int
    {
        if (User::where('email', $this->argument('email'))->exists()) {
            $this->error('Email sudah terdaftar. Untuk lupa kata sandi pakai account:reset-password.');

            return self::FAILURE;
        }

        $password = $this->secret('Kata sandi (minimal 8 karakter)');
        $validator = Validator::make(
            ['email' => $this->argument('email'), 'password' => $password],
            ['email' => ['required', 'email'], 'password' => ['required', 'string', 'min:8']],
        );

        if ($validator->fails()) {
            $this->error($validator->errors()->first());

            return self::FAILURE;
        }

        $user = User::create([
            'name' => $this->option('name'),
            'email' => $this->argument('email'),
            'password' => $password,
        ]);
        $user->settings()->create();
        AccountDefaults::ensure($user);

        $this->info("Akun {$user->email} dibuat.");

        return self::SUCCESS;
    }
}
