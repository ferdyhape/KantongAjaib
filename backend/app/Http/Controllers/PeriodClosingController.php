<?php

namespace App\Http\Controllers;

use App\Services\PeriodClosing;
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
            'utama_split' => ['nullable', 'array', 'max:20'],
            'utama_split.*.pocket_id' => ['required', 'integer'],
            'utama_split.*.amount' => ['required', 'numeric', 'gt:0', 'max:9999999999999.99'],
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

    public function show(Request $request, int $id): JsonResponse
    {
        $r = DB::table('period_closings')->where('user_id', $request->user()->id)->where('id', $id)->first();
        abort_if(! $r, 404);

        return response()->json(['id' => $r->id, 'period' => $r->period, 'closed_at' => $r->closed_at, 'summary' => json_decode($r->summary, true)]);
    }

    public function csv(Request $request, int $id): StreamedResponse
    {
        $r = DB::table('period_closings')->where('user_id', $request->user()->id)->where('id', $id)->first();
        abort_if(! $r, 404);
        $s = json_decode($r->summary, true);

        return response()->streamDownload(function () use ($s) {
            $out = fopen('php://output', 'w');
            fputcsv($out, ['Bagian', 'Nama', 'Nilai', 'Nilai 2']);
            fputcsv($out, ['Ringkasan', 'Periode', $s['period'], '']);
            foreach (['income' => 'Pemasukan', 'spending_total' => 'Pengeluaran', 'kembalian' => 'Kembalian', 'tekor_used' => 'Tekor terpakai',
                'loans_taken' => 'Pinjaman diambil', 'loans_repaid' => 'Pinjaman dikembalikan', 'loans_outstanding' => 'Pinjaman belum lunas'] as $k => $label) {
                fputcsv($out, ['Ringkasan', $label, $s[$k] ?? '', '']);
            }
            foreach ($s['spending_by_category'] ?? [] as $c) {
                fputcsv($out, ['Kategori', $c['category'], $c['total'], '']);
            }
            foreach ($s['pockets'] ?? [] as $p) {
                fputcsv($out, ['Kantong', $p['pocket'], $p['opening'], $p['closing']]);
            }
            foreach ($s['bills'] ?? [] as $b) {
                fputcsv($out, ['Tagihan', $b['name'], $b['paid'] ? 'dibayar' : 'belum', $b['paid_amount'] ?? '']);
            }
            fclose($out);
        }, 'tutup-bulan-'.$s['period'].'.csv', ['Content-Type' => 'text/csv; charset=UTF-8']);
    }
}
