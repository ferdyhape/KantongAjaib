<?php

namespace App\Services\Accounts;

use App\Mail\VerificationCode;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;

/** Kode OTP 6 digit untuk memastikan email pendaftar milik sendiri. */
class EmailVerification
{
    public const MINUTES_VALID = 10;

    public const RESEND_COOLDOWN_SECONDS = 60;

    public const MAX_WRONG_ATTEMPTS = 5;

    /** Kirim kode baru. Mengembalikan false bila masih dalam jeda kirim ulang. */
    public static function send(User $user): bool
    {
        $row = DB::table('email_verifications')->where('user_id', $user->id)->first();
        if ($row && now()->diffInSeconds($row->sent_at, true) < self::RESEND_COOLDOWN_SECONDS) {
            return false;
        }

        $code = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);
        DB::table('email_verifications')->upsert([[
            'user_id' => $user->id,
            'code_hash' => Hash::make($code),
            'attempts' => 0,
            'expires_at' => now()->addMinutes(self::MINUTES_VALID),
            'sent_at' => now(),
        ]], ['user_id'], ['code_hash', 'attempts', 'expires_at', 'sent_at']);

        try {
            Mail::to($user->email)->send(new VerificationCode($code, self::MINUTES_VALID, $user->preferredLocale()));
        } catch (\Throwable $e) {
            // Pengguna masih bisa minta kirim ulang; kegagalan SMTP tercatat di log.
            report($e);
        }

        return true;
    }

    /** true bila kode benar (dan email ditandai terverifikasi). */
    public static function check(User $user, string $code): bool
    {
        $row = DB::table('email_verifications')->where('user_id', $user->id)->first();
        if (! $row || now()->gt($row->expires_at) || $row->attempts >= self::MAX_WRONG_ATTEMPTS) {
            return false;
        }

        if (! Hash::check($code, $row->code_hash)) {
            DB::table('email_verifications')->where('user_id', $user->id)->increment('attempts');

            return false;
        }

        self::markVerified($user);

        return true;
    }

    public static function markVerified(User $user): void
    {
        $user->forceFill(['email_verified_at' => now()])->save();
        DB::table('email_verifications')->where('user_id', $user->id)->delete();
    }
}
