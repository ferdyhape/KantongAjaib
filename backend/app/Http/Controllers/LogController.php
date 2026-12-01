<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LogController extends Controller
{
    /** Daftar kronologis (terbaru dulu) dengan filter kantong, jenis peristiwa, dan periode (#43). */
    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'pocket_id' => ['sometimes', 'integer'],
            'event' => ['sometimes', 'string', 'max:30'],
            'period' => ['sometimes', 'regex:/^\d{4}-(0[1-9]|1[0-2])$/'],
        ]);

        $query = $request->user()->pocketLogs()->orderByDesc('occurred_at')->orderByDesc('id');
        if (isset($filters['pocket_id'])) {
            $query->where(fn ($q) => $q->where('from_pocket_id', $filters['pocket_id'])->orWhere('to_pocket_id', $filters['pocket_id']));
        }
        if (isset($filters['event'])) {
            $query->where('event', $filters['event']);
        }
        if (isset($filters['period'])) {
            $query->where('period', $filters['period']);
        }

        return response()->json($query->paginate(50));
    }
}
