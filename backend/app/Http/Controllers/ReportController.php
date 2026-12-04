<?php

namespace App\Http\Controllers;

use App\Services\Periods\Report;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ReportController extends Controller
{
    public function show(Request $request): JsonResponse
    {
        $data = $request->validate([
            'from' => ['nullable', 'regex:/^\d{4}-\d{2}$/'],
            'to' => ['nullable', 'regex:/^\d{4}-\d{2}$/'],
            'basis' => ['nullable', 'in:record,event'],
            'last' => ['nullable', 'integer', 'min:1', 'max:60'],
        ]);

        return response()->json(Report::build($request->user(), $data['from'] ?? null, $data['to'] ?? null, $data['basis'] ?? 'record', (int) ($data['last'] ?? 6)));
    }
}
