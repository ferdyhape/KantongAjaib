<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateSettingsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** The value limit rules live on the server (hard constraint 1); the SPA only mirrors them for convenience. */
    public function rules(): array
    {
        return [
            'period_start_day' => ['required', 'integer', 'between:1,28'],
            'notification_email' => ['nullable', 'email', 'max:255'],
            'leftover_threshold' => ['nullable', 'numeric', 'min:0', 'max:9999999999999.99'],
            'timezone' => ['nullable', Rule::in(timezone_identifiers_list())],
            'default_send_hour' => ['nullable', 'integer', 'between:0,23'],
            'salary_day' => ['nullable', 'integer', 'between:1,31'],
            'salary_estimate' => ['nullable', 'numeric', 'gt:0', 'max:9999999999999.99'],
            'locale' => ['sometimes', 'required', Rule::in(config('locales.supported'))],
        ];
    }
}
