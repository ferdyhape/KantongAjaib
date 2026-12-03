<?php

namespace App\Services;

use App\Mail\KodeVerifikasi;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;

/** Kode OTP 6 digit untuk memastikan email pendaftar milik sendiri. */
class VerifikasiEmail
{
    public const MENIT_BERLAKU = 10;

    public const DETIK_JEDA_KIRIM = 60;

    public const MAKS_SALAH = 5;

    /** Kirim kode baru. Mengembalikan false bila masih dalam jeda kirim ulang. */
    public static function kirim(User $user): bool
    {
        $row = DB::table('email_verifications')->where('user_id', $user->id)->first();
        if ($row && now()->diffInSeconds($row->sent_at, true) < self::DETIK_JEDA_KIRIM) {
            return false;
        }

        $kode = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);
        DB::table('email_verifications')->upsert([[
            'user_id' => $user->id,
            'code_hash' => Hash::make($kode),
            'attempts' => 0,
            'expires_at' => now()->addMinutes(self::MENIT_BERLAKU),
            'sent_at' => now(),
        ]], ['user_id'], ['code_hash', 'attempts', 'expires_at', 'sent_at']);

        try {
            Mail::to($user->email)->send(new KodeVerifikasi($kode, self::MENIT_BERLAKU));
        } catch (\Throwable $e) {
            // Pengguna masih bisa minta kirim ulang; kegagalan SMTP tercatat di log.
            report($e);
        }

        return true;
    }

    /** true bila kode benar (dan email ditandai terverifikasi). */
    public static function periksa(User $user, string $kode): bool
    {
        $row = DB::table('email_verifications')->where('user_id', $user->id)->first();
        if (! $row || now()->gt($row->expires_at) || $row->attempts >= self::MAKS_SALAH) {
            return false;
        }

        if (! Hash::check($kode, $row->code_hash)) {
            DB::table('email_verifications')->where('user_id', $user->id)->increment('attempts');

            return false;
        }

        self::tandai($user);

        return true;
    }

    public static function tandai(User $user): void
    {
        $user->forceFill(['email_verified_at' => now()])->save();
        DB::table('email_verifications')->where('user_id', $user->id)->delete();
    }
}
