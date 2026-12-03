<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Services\Accounts\AccountDefaults;
use App\Services\Accounts\EmailVerification;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function login(Request $request): JsonResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        if (! Auth::guard('web')->validate($credentials)) {
            throw ValidationException::withMessages(['email' => 'Email atau kata sandi salah.']);
        }

        $user = User::where('email', $credentials['email'])->firstOrFail();
        if (! $user->email_verified_at) {
            EmailVerification::send($user);

            return response()->json(['message' => 'Email belum diverifikasi. Kode baru sudah dikirim.', 'email' => $user->email], 409);
        }

        Auth::guard('web')->login($user);

        $request->session()->regenerate();

        return response()->json($this->payload($request));
    }

    public function register(Request $request): JsonResponse
    {
        abort_unless(config('auth.registration_enabled'), 403, 'Pendaftaran sedang ditutup.');

        $data = $request->validate([
            'name' => ['required', 'string', 'max:80'],
            'email' => ['required', 'email', 'max:255'],
            'password' => ['required', 'string', 'min:8', 'max:128', 'confirmed'],
        ]);

        $existing = User::where('email', $data['email'])->first();
        if ($existing?->email_verified_at) {
            throw ValidationException::withMessages(['email' => 'Email sudah terdaftar.']);
        }

        // Akun yang belum diverifikasi belum punya data; ditimpa agar pemilik email asli tidak terkunci.
        if ($existing) {
            $existing->forceFill(['name' => $data['name'], 'password' => $data['password']])->save();
            $user = $existing;
        } else {
            $user = User::create($data);
            $user->settings()->create();
            AccountDefaults::ensure($user);
        }

        EmailVerification::send($user);

        return response()->json(['status' => 'verify', 'email' => $user->email], 202);
    }

    public function verifyEmail(Request $request): JsonResponse
    {
        $data = $request->validate(['email' => ['required', 'email'], 'code' => ['required', 'digits:6']]);

        $user = User::where('email', $data['email'])->first();
        if (! $user || $user->email_verified_at || ! EmailVerification::check($user, $data['code'])) {
            throw ValidationException::withMessages(['code' => 'Kode salah atau sudah kedaluwarsa.']);
        }

        Auth::guard('web')->login($user);
        $request->session()->regenerate();

        return response()->json($this->payload($request));
    }

    public function resendCode(Request $request): JsonResponse
    {
        $data = $request->validate(['email' => ['required', 'email']]);

        $user = User::where('email', $data['email'])->first();
        if ($user && ! $user->email_verified_at && ! EmailVerification::send($user)) {
            throw ValidationException::withMessages(['code' => 'Tunggu sebentar sebelum meminta kode lagi.']);
        }

        // Jawaban sama untuk email apa pun agar daftar email tidak bisa ditebak.
        return response()->json(['status' => 'ok']);
    }

    public function forgotPassword(Request $request): JsonResponse
    {
        $data = $request->validate(['email' => ['required', 'email']]);

        // Jawaban selalu sama agar daftar email tidak bisa ditebak.
        Password::sendResetLink($data);

        return response()->json(['status' => 'ok']);
    }

    public function resetPassword(Request $request): JsonResponse
    {
        $data = $request->validate([
            'token' => ['required', 'string'],
            'email' => ['required', 'email'],
            'password' => ['required', 'string', 'min:8', 'max:128', 'confirmed'],
        ]);

        $status = Password::reset($data, function (User $user, string $password) {
            $user->forceFill(['password' => $password, 'remember_token' => Str::random(60)])->save();
            if (! $user->email_verified_at) {
                EmailVerification::markVerified($user);
            }
            event(new PasswordReset($user));
        });

        if ($status !== Password::PASSWORD_RESET) {
            throw ValidationException::withMessages(['email' => 'Tautan tidak valid atau sudah kedaluwarsa. Minta tautan baru.']);
        }

        return response()->json(['status' => 'ok']);
    }

    public function logout(Request $request): JsonResponse
    {
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json(['status' => 'ok']);
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json($this->payload($request));
    }

    private function payload(Request $request): array
    {
        $user = $request->user();

        return ['id' => $user->id, 'name' => $user->name, 'email' => $user->email, 'can_backup' => $user->canBackup()];
    }
}
