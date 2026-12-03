<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

#[Signature('account:reset-password {email : Account email}')]
#[Description('Reset the password of an account whose owner forgot it')]
class ResetPassword extends Command
{
    public function handle(): int
    {
        $user = User::where('email', $this->argument('email'))->first();

        if (! $user) {
            $this->error('Akun tidak ditemukan.');

            return self::FAILURE;
        }

        $password = $this->secret('Kata sandi baru (minimal 8 karakter)');

        if (! is_string($password) || strlen($password) < 8) {
            $this->error('Kata sandi minimal 8 karakter.');

            return self::FAILURE;
        }

        $user->update(['password' => $password]);
        DB::table('sessions')->where('user_id', $user->id)->delete();

        $this->info('Kata sandi diubah; sesi lama dihapus.');

        return self::SUCCESS;
    }
}
