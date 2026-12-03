<?php

namespace App\Services\Notifications;

use App\Support\Money;

/** Notification text is rendered from the type key + parameters; the title/body columns are only an English fallback and for old rows. */
class NotificationText
{
    private const MONEY = ['owed', 'balance', 'threshold', 'amount', 'estimate'];

    /** Display language: the request language (SetLocale) or the recipient's language when the email is sent. */
    public static function displayLocale(): string
    {
        return app()->getLocale();
    }

    public static function render(string $type, ?array $params, string $field, ?string $locale = null): ?string
    {
        $locale ??= self::displayLocale();
        $params ??= [];
        $variant = $params[$field.'_variant'] ?? null;
        $key = "notifications.types.$type.$field".($variant ? "_$variant" : '');
        if (! trans()->hasForLocale($key, $locale)) {
            return null;
        }

        $replace = [];
        foreach ($params as $name => $value) {
            if (! is_scalar($value)) {
                continue;
            }
            $replace[$name] = in_array($name, self::MONEY, true) ? Money::rp((float) $value, $locale, false) : (string) $value;
        }

        return trans($key, $replace, $locale);
    }

    public static function label(string $kind, string $key, ?string $field = null): ?string
    {
        $path = $kind === 'group' ? "notifications.groups.$key" : "notifications.types.$key.$field";
        $locale = self::displayLocale();

        return trans()->hasForLocale($path, $locale) ? trans($path, [], $locale) : null;
    }

    /** Derives parameters from an old row; accepted only if re-rendering gives exactly the stored text. */
    public static function derive(string $type, string $title, string $body, ?string $amount, ?string $period): ?array
    {
        $num = $amount === null ? null : (float) $amount;
        $params = match ($type) {
            'loan_outstanding' => ['owed' => $num],
            'token_low' => self::match('/^Token (.+) tinggal sedikit$/u', $title, ['balance' => $num]),
            'token_depleted' => self::match('/^Token (.+) habis$/u', $title),
            'shortfall_pocket_low' => self::match('/^Kantong Tekor (.+) menipis$/u', $title, ['balance' => $num]),
            'shortfall_pocket_depleted' => self::match('/^Kantong Tekor (.+) habis$/u', $title),
            'leftover_accumulating' => preg_match('/ambang Rp([\d.]+)\.$/', $body, $m)
                ? ['balance' => $num, 'threshold' => (float) str_replace('.', '', $m[1])] : null,
            'leftover_covering_shortfall' => preg_match('/^Kantong Sisa dipakai Rp[\d.]+ untuk (.+)\.$/u', $body, $m)
                ? ($m[1] === 'kekurangan' ? ['amount' => $num, 'body_variant' => 'no_reference'] : ['amount' => $num, 'reference' => $m[1]]) : null,
            'main_balance_low' => ['balance' => $num],
            'bill_due' => self::billDue($title, $num),
            'period_close_due', 'allotment_missing' => ['period' => $period],
            'salary_reminder' => [],
            default => null,
        };
        if ($params === null) {
            return null;
        }
        $params = array_filter($params, fn ($v) => $v !== null);

        $ok = self::render($type, $params, 'title', 'id') === $title && self::render($type, $params, 'body', 'id') === $body;

        return $ok ? $params : null;
    }

    private static function match(string $pattern, string $title, array $extra = []): ?array
    {
        return preg_match($pattern, $title, $m) ? ['name' => $m[1]] + $extra : null;
    }

    private static function billDue(string $title, ?float $amount): ?array
    {
        $body = $amount ? ['estimate' => $amount] : ['body_variant' => 'unpaid'];
        if (preg_match('/^(.+) jatuh tempo (\d+) hari lagi$/u', $title, $m)) {
            return ['name' => $m[1], 'days' => (int) $m[2]] + $body;
        }
        if (preg_match('/^(.+) jatuh tempo hari ini$/u', $title, $m)) {
            return ['name' => $m[1], 'title_variant' => 'today'] + $body;
        }
        if (preg_match('/^(.+) lewat jatuh tempo kemarin$/u', $title, $m)) {
            return ['name' => $m[1], 'title_variant' => 'overdue'] + $body;
        }

        return null;
    }
}
