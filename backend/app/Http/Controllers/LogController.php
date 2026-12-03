<?php

namespace App\Http\Controllers;

use App\Services\Ledger\LogPresenter;
use App\Services\Ledger\PocketLogVocab;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LogController extends Controller
{
    /** Satu entri log lengkap untuk halaman rincian. */
    public function show(Request $request, int $id): JsonResponse
    {
        $log = $request->user()->pocketLogs()->findOrFail($id, LogPresenter::COLUMNS);

        return response()->json(LogPresenter::row($log, LogPresenter::names($request->user())));
    }

    /** Daftar kronologis (terbaru dulu) dengan filter kantong, jenis peristiwa, dan periode (#43). */
    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'pocket_id' => ['sometimes', 'integer'],
            'kind' => ['sometimes', 'in:main,leftover,token,shortfall,savings'],
            'event' => ['sometimes', 'string', 'max:30'],
            'period' => ['sometimes', 'regex:/^\d{4}-(0[1-9]|1[0-2])$/'],
        ]);

        $query = $request->user()->pocketLogs()->orderByDesc('occurred_at')->orderByDesc('id');
        $pocketId = $filters['pocket_id'] ?? null;
        if ($pocketId !== null) {
            $request->user()->pockets()->findOrFail($pocketId);
            $query->where(fn ($q) => $q->where('from_pocket_id', $pocketId)->orWhere('to_pocket_id', $pocketId));
        }
        if (isset($filters['kind'])) {
            $ids = $request->user()->pockets()->where('kind', $filters['kind'])->pluck('id');
            $query->where(fn ($q) => $q->whereIn('from_pocket_id', $ids)->orWhereIn('to_pocket_id', $ids));
        }
        if (isset($filters['event'])) {
            $query->whereIn('event', PocketLogVocab::eventSpellings($filters['event']));
        }
        if (isset($filters['period'])) {
            $query->where('period', $filters['period']);
        }

        $names = LogPresenter::names($request->user());

        return response()->json(
            $query->paginate(30, LogPresenter::COLUMNS)->through(fn ($l) => LogPresenter::row($l, $names, $pocketId))
        );
    }
}
