<?php

namespace App\Console\Commands;

use App\Models\User;
use App\Services\Notifications\NotificationEngine;
use App\Services\Notifications\NotificationMailer;
use Illuminate\Console\Command;

class RunNotifications extends Command
{
    protected $signature = 'notifications:run';

    protected $description = 'Hitung pemicu notifikasi dan kirim email yang tertunda';

    public function handle(): int
    {
        foreach (User::with('settings')->get() as $user) {
            $made = NotificationEngine::evaluate($user);
            $sent = NotificationMailer::send($user);
            $this->line("user {$user->id}: $made baru, $sent email");
        }

        return self::SUCCESS;
    }
}
