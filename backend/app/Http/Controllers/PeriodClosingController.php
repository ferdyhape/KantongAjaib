<?php

namespace App\Http\Controllers;

use App\Services\Periods\PeriodClosing;
use App\Services\Periods\SnapshotVocab;
use App\Support\Money;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\StreamedResponse;

class PeriodClosingController extends Controller
{
    public function preview(Request $request): JsonResponse
    {
        return response()->json(PeriodClosing::preview($request->user()));
    }

    public function close(Request $request): JsonResponse
    {
        $data = $request->validate([
            'accept_unpaid' => ['nullable', 'boolean'],
            'main_split' => ['nullable', 'array', 'max:20'],
            'main_split.*.pocket_id' => ['required', 'integer'],
            'main_split.*.amount' => ['required', 'numeric', 'gt:0', 'max:9999999999999.99'],
        ]);

        return response()->json(PeriodClosing::close($request->user(), $data), 201);
    }

    public function index(Request $request): JsonResponse
    {
        $rows = DB::table('period_closings')->where('user_id', $request->user()->id)->orderByDesc('period')->get()
            ->map(function ($r) {
                $s = json_decode($r->summary, true);

                return ['id' => $r->id, 'period' => $r->period, 'closed_at' => $r->closed_at,
                    'income' => $s['income'] ?? '0.00', 'spending_total' => $s['spending_total'] ?? '0.00'];
            });

        return response()->json($rows);
    }

    /** Cuplikan lama menyimpan kunci/nilai Indonesia; dinormalkan saat dibaca tanpa mengubah angka yang tersimpan. */
    private function modernize(?array $s): ?array
    {
        return SnapshotVocab::modernize($s);
    }

    public function show(Request $request, int $id): JsonResponse
    {
        $r = DB::table('period_closings')->where('user_id', $request->user()->id)->where('id', $id)->first();
        abort_if(! $r, 404);

        return response()->json(['id' => $r->id, 'period' => $r->period, 'closed_at' => $r->closed_at, 'summary' => $this->modernize(json_decode($r->summary, true))]);
    }

    public function csv(Request $request, int $id): StreamedResponse
    {
        $r = DB::table('period_closings')->where('user_id', $request->user()->id)->where('id', $id)->first();
        abort_if(! $r, 404);
        $s = $this->modernize(json_decode($r->summary, true));
        $locale = Money::DEFAULT_LOCALE;
        $t = fn (string $key, array $replace = []) => trans('csv.period_close.'.$key, $replace, $locale);

        return response()->streamDownload(function () use ($s, $t) {
            $out = fopen('php://output', 'w');
            fputcsv($out, $t('header'));
            fputcsv($out, [$t('section.summary'), $t('period'), $s['period'], '']);
            foreach (array_keys(trans('csv.period_close.summary', [], Money::DEFAULT_LOCALE)) as $k) {
                fputcsv($out, [$t('section.summary'), $t('summary.'.$k), $s[$k] ?? '', '']);
            }
            foreach ($s['spending_by_category'] ?? [] as $c) {
                fputcsv($out, [$t('section.category'), $c['category'], $c['total'], '']);
            }
            foreach ($s['pockets'] ?? [] as $p) {
                fputcsv($out, [$t('section.pocket'), $p['pocket'], $p['opening'], $p['closing']]);
            }
            foreach ($s['bills'] ?? [] as $b) {
                fputcsv($out, [$t('section.bill'), $b['name'], $b['paid'] ? $t('bill_paid') : $t('bill_unpaid'), $b['paid_amount'] ?? '']);
            }
            fclose($out);
        }, $t('filename', ['period' => $s['period']]), ['Content-Type' => 'text/csv; charset=UTF-8']);
    }
}
