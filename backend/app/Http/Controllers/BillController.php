<?php

namespace App\Http\Controllers;

use App\Services\Bills\BillFund;
use App\Services\Periods\PeriodService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class BillController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $bills = BillFund::bills($user);

        return response()->json([
            'period' => PeriodService::keyFor($user),
            'bills' => $bills,
            'fund' => number_format(BillFund::fund($user, $bills)['total'], 2, '.', ''),
        ]);
    }

    /** Ubah jatuh tempo untuk periode berjalan saja; kosongkan untuk kembali ke tanggal tetap (#79). */
    public function due(Request $request, int $needId): JsonResponse
    {
        $user = $request->user();
        $need = $user->needs()->where('type', 'fixed')->whereNull('archived_at')->findOrFail($needId);
        $data = $request->validate(['due_on' => ['nullable', 'date_format:Y-m-d']]);
        $period = PeriodService::keyFor($user);

        if (empty($data['due_on'])) {
            DB::table('bill_due_overrides')->where('need_id', $need->id)->where('period', $period)->delete();
        } else {
            $default = BillFund::dueDate($user, $period, (int) $need->due_day);
            $start = $default->copy()->subMonthNoOverflow();
            if ($data['due_on'] < $start->toDateString() || $data['due_on'] > $default->copy()->addMonthNoOverflow()->toDateString()) {
                throw ValidationException::withMessages(['due_on' => 'Tanggal terlalu jauh dari periode berjalan.']);
            }
            DB::table('bill_due_overrides')->updateOrInsert(
                ['need_id' => $need->id, 'period' => $period],
                ['user_id' => $user->id, 'due_on' => $data['due_on'], 'updated_at' => now(), 'created_at' => now()],
            );
        }

        return $this->index($request);
    }
}
