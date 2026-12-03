<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

#[Signature('access:revoke {email : Account email} {--role : Reset the role to user} {--permission= : Named permission to revoke}')]
#[Description('Revoke the admin role or a permission from an account (operators only, via CLI)')]
class RevokeAccess extends Command
{
    public function handle(): int
    {
        $user = User::where('email', $this->argument('email'))->first();
        $permission = $this->option('permission');

        if (! $user) {
            $this->error('Akun tidak ditemukan.');

            return self::FAILURE;
        }
        if (! $this->option('role') && ! $permission) {
            $this->error('Isi --role atau --permission.');

            return self::FAILURE;
        }
        if ($permission && ! array_key_exists($permission, config('permissions.permissions'))) {
            $this->error('Izin tidak dikenal. Pilihan: '.implode(', ', array_keys(config('permissions.permissions'))).'.');

            return self::FAILURE;
        }

        if ($this->option('role')) {
            $user->setRole(config('permissions.default_role'));
        }
        if ($permission) {
            $user->revokePermission($permission);
        }

        $this->info("{$user->email}: peran {$user->role}, izin ".(implode(', ', $user->permissionNames()) ?: '-').'.');

        return self::SUCCESS;
    }
}
