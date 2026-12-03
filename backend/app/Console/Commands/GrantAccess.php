<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

#[Signature('access:grant {email : Account email} {--role= : Role (user|admin)} {--permission= : Named permission, e.g. backup.export}')]
#[Description('Grant a role or permission to an account (operators only, via CLI)')]
class GrantAccess extends Command
{
    public function handle(): int
    {
        $user = User::where('email', $this->argument('email'))->first();
        $role = $this->option('role');
        $permission = $this->option('permission');

        if (! $user) {
            $this->error('Akun tidak ditemukan.');

            return self::FAILURE;
        }
        if (! $role && ! $permission) {
            $this->error('Isi --role atau --permission.');

            return self::FAILURE;
        }
        if ($role && ! in_array($role, config('permissions.roles'), true)) {
            $this->error('Peran tidak dikenal. Pilihan: '.implode(', ', config('permissions.roles')).'.');

            return self::FAILURE;
        }
        if ($permission && ! array_key_exists($permission, config('permissions.permissions'))) {
            $this->error('Izin tidak dikenal. Pilihan: '.implode(', ', array_keys(config('permissions.permissions'))).'.');

            return self::FAILURE;
        }

        if ($role) {
            $user->setRole($role);
        }
        if ($permission) {
            $user->grantPermission($permission);
        }

        $this->info("{$user->email}: peran {$user->role}, izin ".(implode(', ', $user->permissionNames()) ?: '-').'.');

        return self::SUCCESS;
    }
}
