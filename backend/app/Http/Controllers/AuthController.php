<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Services\Accounts\AccountDefaults;
use App\Services\Accounts\EmailVerification;
use App\Support\Errors\ApiException;
use App\Support\Errors\ValidationError;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class AuthController extends Controller
{
    public function login(Request $request): JsonResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        if (! Auth::guard('web')->validate($credentials)) {
            throw ValidationError::make('email', 'auth.invalid_credentials');
        }

        $user = User::where('email', $credentials['email'])->firstOrFail();
        if (! $user->email_verified_at) {
            EmailVerification::send($user);

            throw new ApiException(409, 'auth.email_unverified', extra: ['email' => $user->email]);
        }

        Auth::guard('web')->login($user);

        $request->session()->regenerate();

        return response()->json($this->payload($request));
    }

    public function register(Request $request): JsonResponse
    {
        if (! config('auth.registration_enabled')) {
            throw new ApiException(403, 'auth.registration_closed');
        }

        $data = $request->validate([
            'name' => ['required', 'string', 'max:80'],
            'email' => ['required', 'email', 'max:255'],
            'password' => ['required', 'string', 'min:8', 'max:128', 'confirmed'],
            'locale' => ['sometimes', 'nullable', Rule::in(config('locales.supported'))],
        ]);
        $locale = $data['locale'] ?? app()->getLocale();
        unset($data['locale']);

        $existing = User::where('email', $data['email'])->first();
        if ($existing?->email_verified_at) {
            throw ValidationError::make('email', 'auth.email_taken');
        }

        // An unverified account has no data yet; overwritten so the real owner of the email is not locked out.
        if ($existing) {
            $existing->forceFill(['name' => $data['name'], 'password' => $data['password']])->save();
            $existing->settings()->updateOrCreate([], ['locale' => $locale]);
            $user = $existing;
        } else {
            $user = User::create($data);
            $user->settings()->create(['locale' => $locale]);
            AccountDefaults::ensure($user);
        }

        EmailVerification::send($user->load('settings'));

        return response()->json(['status' => 'verify', 'email' => $user->email], 202);
    }

    public function verifyEmail(Request $request): JsonResponse
    {
        $data = $request->validate(['email' => ['required', 'email'], 'code' => ['required', 'digits:6']]);

        $user = User::where('email', $data['email'])->first();
        if (! $user || $user->email_verified_at || ! EmailVerification::check($user, $data['code'])) {
            throw ValidationError::make('code', 'auth.code_invalid');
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
            throw ValidationError::make('code', 'auth.code_throttled');
        }

        // Same answer for any email so the list of registered emails cannot be guessed.
        return response()->json(['status' => 'ok']);
    }

    public function forgotPassword(Request $request): JsonResponse
    {
        $data = $request->validate(['email' => ['required', 'email']]);

        // Always the same answer so the list of registered emails cannot be guessed.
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
            throw ValidationError::make('email', 'auth.reset_link_invalid');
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

        return [
            'id' => $user->id, 'name' => $user->name, 'email' => $user->email,
            'can_backup' => $user->canBackup(), 'locale' => $user->preferredLocale(),
            'role' => $user->role ?? config('permissions.default_role'), 'permissions' => $user->permissionNames(),
        ];
    }
}
