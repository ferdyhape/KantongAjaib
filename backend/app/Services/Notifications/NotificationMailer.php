<?php

namespace App\Services\Notifications;

use App\Mail\DailySummary;
use App\Mail\NotificationMail;
use App\Models\Notification;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Facades\Mail;

/** Sends email: important types immediately at the send hour, the rest as one daily digest. Without a timezone there is no email (#R18). */
class NotificationMailer
{
    /** The text is rendered in the recipient's language (user_settings.locale), not the language of the running process. */
    public static function send(User $user, ?Carbon $now = null): int
    {
        $locale = $user->preferredLocale();

        $previous = app()->getLocale();
        app()->setLocale($locale);
        try {
            return self::dispatch($user, $locale, $now);
        } finally {
            app()->setLocale($previous);
        }
    }

    private static function dispatch(User $user, string $locale, ?Carbon $now): int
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
                    Mail::to($s->notification_email)->send(new NotificationMail($n->title, self::line($n), self::url($n), $locale));
                    $n->update(['emailed_at' => $now]);
                    $sent++;
                }
            } else {
                $rest->push($n);
            }
        }

        if ($rest->isNotEmpty() && $hour === (int) ($s->default_send_hour ?? 8)) {
            $items = $rest->map(fn ($n) => ['line' => self::line($n), 'url' => self::url($n)])->all();
            Mail::to($s->notification_email)->send(new DailySummary($items, $locale));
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
}
