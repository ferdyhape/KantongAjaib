<?php

namespace App\Http\Controllers;

use App\Models\Need;
use App\Models\Pocket;
use App\Services\AkunDefaults;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class NeedController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        AkunDefaults::ensure($request->user());

        return response()->json($request->user()->needs()->orderBy('sort_order')->orderBy('id')->get());
    }

    public function store(Request $request): JsonResponse
    {
        $user = $request->user();
        $data = $this->validated($request);
        $tekor = (bool) ($data['is_tekor'] ?? false);
        unset($data['is_tekor']);

        $need = DB::transaction(function () use ($user, $data, $tekor) {
            $need = new Need($data);
            $need->is_tekor = $tekor;
            $user->needs()->save($need);
            $user->pockets()->save(new Pocket([
                'kind' => $tekor ? 'tekor' : 'token',
                'name' => $need->name,
                'need_id' => $need->id,
            ]));

            return $need;
        });

        return response()->json($need->refresh(), 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $need = $request->user()->needs()->findOrFail($id);
        $data = $this->validated($request, $need);

        DB::transaction(function () use ($need, $data) {
            $need->update($data);
            $need->pocket()->update(['name' => $need->name]);
        });

        return response()->json($need->refresh());
    }

    /** Boleh walau masih punya jatah di periode berjalan; berlaku mulai jatah berikutnya (#98). */
    public function archive(Request $request, int $id): JsonResponse
    {
        $need = $request->user()->needs()->findOrFail($id);
        $need->update(['archived_at' => now()]);

        return response()->json($need->refresh());
    }

    public function restore(Request $request, int $id): JsonResponse
    {
        $need = $request->user()->needs()->findOrFail($id);
        $need->update(['archived_at' => null]);

        return response()->json($need->refresh());
    }

    private function validated(Request $request, ?Need $current = null): array
    {
        $user = $request->user();
        $fixed = $request->input('type') === 'tetap';
        $direct = $fixed && $request->input('pay_method') === 'langsung';
        $money = ['numeric', 'gt:0', 'max:9999999999999.99'];

        return $request->validate([
            'name' => [
                'required', 'string', 'max:120',
                Rule::unique('needs', 'name')->where('user_id', $user->id)->ignore($current?->id),
            ],
            'category_id' => [
                'required',
                Rule::exists('categories', 'id')->where('user_id', $user->id)
                    ->when($current === null, fn ($rule) => $rule->whereNull('archived_at')),
            ],
            'token_value' => ['required', ...$money],
            'type' => ['required', Rule::in(['tetap', 'fleksibel'])],
            'pay_method' => [$fixed ? 'required' : 'prohibited', Rule::in(['langsung', 'token'])],
            'due_day' => [$fixed ? 'required' : 'prohibited', 'integer', 'between:1,31'],
            'estimate' => [$direct ? 'nullable' : 'prohibited', ...$money],
            'threshold_unit' => ['nullable', 'required_with:threshold_value', Rule::in(['token', 'rupiah'])],
            'threshold_value' => ['nullable', 'required_with:threshold_unit', ...$money],
            'note' => ['nullable', 'string', 'max:255'],
            'color' => ['nullable', 'string', 'max:20'],
            'sort_order' => ['sometimes', 'integer', 'min:0'],
            // Penanda Kantong Tekor ditetapkan saat dibuat dan tidak berubah.
            'is_tekor' => $current === null ? ['sometimes', 'boolean'] : ['prohibited'],
        ]);
    }
}
