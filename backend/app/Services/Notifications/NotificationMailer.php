<?php

namespace App\Services\Notifications;

use App\Models\Notification;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Facades\Mail;

/** Mengirim email: jenis penting langsung pada jam kirim, sisanya satu ringkasan harian. Tanpa timezone tidak ada email (#R18). */
class NotificationMailer
{
    public static function send(User $user, ?Carbon $now = null): int
    {
        $now ??= now();
        $s = $user->settings;
        if (! $s?->timezone || ! $s->notification_email) {
            return 0;
        }
        $hour = (int) $now->copy()->setTimezone($s->timezone)->format('G');
        $cfg = NotificationEngine::config($user);
        $pending = Notification::where('user_id', $user->id)->where('mode', 'email')->whereNull('emailed_at')->orderBy('id')->get();
        $sent = 0;
        $rest = collect();

        foreach ($pending as $n) {
            if ($n->important) {
                if ($hour >= ($cfg[$n->type_key]['hour'] ?? 8)) {
                    self::mail($s->notification_email, $n->title, self::line($n)."\n".self::url($n));
                    $n->update(['emailed_at' => $now]);
                    $sent++;
                }
            } else {
                $rest->push($n);
            }
        }

        if ($rest->isNotEmpty() && $hour === (int) ($s->default_send_hour ?? 8)) {
            $text = "Ringkasan Kantong Ajaib\n\n".$rest->map(fn ($n) => '- '.self::line($n).' '.self::url($n))->implode("\n");
            self::mail($s->notification_email, 'Ringkasan harian ('.$rest->count().')', $text);
            Notification::whereIn('id', $rest->pluck('id'))->update(['emailed_at' => $now]);
            $sent++;
        }

        return $sent;
    }

    private static function line(Notification $n): string
    {
        return $n->title.'. '.$n->body;
    }

    private static function url(Notification $n): string
    {
        return rtrim((string) config('app.frontend_url'), '/').($n->link ?? '/');
    }

    private static function mail(string $to, string $subject, string $text): void
    {
        Mail::raw($text, fn ($m) => $m->to($to)->subject($subject));
    }
}
