<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Services\Accounts\AccountDefaults;
use App\Support\Errors\ApiException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CategoryController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        AccountDefaults::ensure($request->user());

        return response()->json($request->user()->categories()->orderBy('id')->get());
    }

    public function store(Request $request): JsonResponse
    {
        $data = $this->validated($request);
        $category = $request->user()->categories()->create($data);

        return response()->json($category->refresh(), 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $category = $request->user()->categories()->findOrFail($id);
        $data = $this->validated($request, $category);
        // The transaction type of a rule category must not change.
        $category->update($category->locked ? ['name' => $data['name']] : $data);

        return response()->json($category->refresh());
    }

    public function archive(Request $request, int $id): JsonResponse
    {
        $category = $request->user()->categories()->findOrFail($id);
        if ($category->locked) {
            throw new ApiException(422, 'category.locked_cannot_archive');
        }
        $category->update(['archived_at' => now()]);

        return response()->json($category->refresh());
    }

    public function restore(Request $request, int $id): JsonResponse
    {
        $category = $request->user()->categories()->findOrFail($id);
        $category->update(['archived_at' => null]);

        return response()->json($category->refresh());
    }

    private function validated(Request $request, ?Category $current = null): array
    {
        return $request->validate([
            'name' => [
                'required', 'string', 'max:80',
                Rule::unique('categories', 'name')->where('user_id', $request->user()->id)->ignore($current?->id),
            ],
            'kind' => [$current?->locked ? 'nullable' : 'required', Rule::in(['income', 'expense', 'transfer'])],
        ]);
    }
}
