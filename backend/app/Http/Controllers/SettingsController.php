<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateSettingsRequest;
use App\Models\UserSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SettingsController extends Controller
{
    public function show(Request $request): JsonResponse
    {
        return response()->json($this->payload($this->settingsFor($request)));
    }

    public function update(UpdateSettingsRequest $request): JsonResponse
    {
        $settings = $this->settingsFor($request);
        $settings->update($request->validated());

        return response()->json($this->payload($settings->refresh()));
    }

    private function settingsFor(Request $request): UserSetting
    {
        return $request->user()->settings()->firstOrCreate();
    }

    private function payload(UserSetting $settings): array
    {
        return [...$settings->only([
            'period_start_day',
            'notification_email',
            'leftover_threshold',
            'timezone',
            'default_send_hour',
            'salary_day',
            'salary_estimate',
        ]), 'locale' => $settings->locale ?? config('locales.legacy')];
    }
}
