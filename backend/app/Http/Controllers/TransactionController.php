<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Transaction;
use App\Models\User;
use App\Services\Bills\BillFund;
use App\Services\Bills\ShortfallPlanner;
use App\Services\Ledger\Ledger;
use App\Services\Ledger\LogReason;
use App\Services\Ledger\PocketBalance;
use App\Services\Periods\PeriodClosing;
use App\Services\Periods\PeriodService;
use App\Support\Errors\ValidationError;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/** Pencatatan transaksi (modul 04) dan penutup kekurangan (modul 05). */
class TransactionController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = $request->user()->transactions()->orderByDesc('id');

        if ($request->filled('page')) {
            $filters = $request->validate([
                'type' => ['nullable', 'in:token,income,expense,transfer'],
                'month' => ['nullable', 'date_format:Y-m'],
                'q' => ['nullable', 'string', 'max:100'],
                'need_id' => ['nullable', 'integer'],
            ]);
            if (isset($filters['need_id'])) {
                $request->user()->needs()->findOrFail($filters['need_id']);
            }
            $query->when($filters['need_id'] ?? null, fn ($q, $v) => $q->where('need_id', $v))
                ->when($filters['type'] ?? null, fn ($q, $v) => $q->where('type', $v))
                ->when($filters['month'] ?? null, fn ($q, $v) => $q->where('occurred_on', 'like', $v.'-%'))
                ->when($filters['q'] ?? null, fn ($q, $v) => $q->where(fn ($w) => $w->where('title', 'like', "%{$v}%")->orWhere('note', 'like', "%{$v}%")));

            return response()->json($query->paginate(20));
        }

        $rows = $query->limit(30)->get();

        return response()->json($rows);
    }

    public function show(Request $request, int $id): JsonResponse
    {
        return response()->json($request->user()->transactions()->findOrFail($id));
    }

    /** "Other" texts used before, so the wording stays consistent (#84). */
    public function notes(Request $request): JsonResponse
    {
        $notes = $request->user()->transactions()->whereNotNull('note')->whereNull('need_id')
            ->orderByDesc('id')->pluck('note')->unique()->take(20)->values();

        return response()->json($notes);
    }

    /** Material for the Record Expense/Income shortcuts: most frequent amounts and last category from the user's own history (S15, S16). */
    public function hints(Request $request): JsonResponse
    {
        $out = [];
        foreach (['expense', 'income'] as $type) {
            $rows = $request->user()->transactions()
                ->where('type', $type)->whereNull('need_id')->whereNull('reversed_at')
                ->orderByDesc('id')->limit(60)->get(['amount', 'category_id']);

            $amounts = $rows->groupBy(fn ($r) => (string) (float) $r->amount)
                ->map(fn ($g) => $g->count())
                ->sortDesc()
                ->keys()->take(4)->map(fn ($a) => (float) $a)->values();

            $out[$type] = [
                'amounts' => $amounts,
                'category_id' => $rows->firstWhere('category_id', '!==', null)?->category_id,
            ];
        }

        return response()->json($out);
    }

    public function preview(Request $request): JsonResponse
    {
        $user = $request->user();
        $calc = $this->calculate($user, $this->validated($request));

        return response()->json($this->summary($user, $calc));
    }

    public function store(Request $request): JsonResponse
    {
        $user = $request->user();
        $data = $this->validated($request);

        $tx = DB::transaction(function () use ($user, $request, $data) {
            $calc = $this->calculate($user, $data);
            $sources = $this->checkedSources($user, $calc, $data['sources'] ?? []);
            $calc['bill_flags'] = BillFund::guard($user, $request, $this->mainReduction($calc, $sources));

            return $this->persist($user, $calc, $sources);
        });

        return response()->json($tx, 201);
    }

    /** Correction through a reversing entry; the original log is not changed (#52). */
    public function reverse(Request $request, int $id): JsonResponse
    {
        $user = $request->user();

        $tx = DB::transaction(function () use ($user, $id) {
            $tx = $user->transactions()->lockForUpdate()->findOrFail($id);
            if ($tx->reversed_at !== null) {
                throw ValidationError::make('transaction', 'transaction.already_reversed');
            }
            if (PeriodClosing::isClosed($user, $tx->period)) {
                throw ValidationError::make('transaction', 'transaction.period_closed', ['period' => $tx->period]);
            }

            $logs = $user->pocketLogs()->where('transaction_id', $tx->id)->whereNull('reverses_id')->orderBy('id')->get();
            $delta = [];
            foreach ($logs as $log) {
                if ($log->to_pocket_id) {
                    $delta[$log->to_pocket_id] = ($delta[$log->to_pocket_id] ?? 0) - (float) $log->amount;
                }
                if ($log->from_pocket_id) {
                    $delta[$log->from_pocket_id] = ($delta[$log->from_pocket_id] ?? 0) + (float) $log->amount;
                }
            }
            foreach ($delta as $pocketId => $change) {
                $pocket = $user->pockets()->find($pocketId);
                if ($change < 0 && $pocket && PocketBalance::of($user->id, $pocketId) + $change < -0.005) {
                    throw ValidationError::make('transaction', 'transaction.reverse_insufficient_balance', ['pocket' => $pocket->name]);
                }
            }

            foreach ($logs as $log) {
                Ledger::record($user->id, [
                    'event' => 'reversal',
                    'from_pocket_id' => $log->to_pocket_id,
                    'to_pocket_id' => $log->from_pocket_id,
                    'amount' => $log->amount,
                    ...LogReason::make('reversal', [
                        'original_reason' => $log->reason,
                        'original_key' => $log->reason_key,
                        'original_params' => $log->reason_params,
                    ], $log->reason_detail),
                    'reference' => $log->reference,
                    'need_id' => $log->need_id,
                    'reverses_id' => $log->id,
                    'transaction_id' => $tx->id,
                    'flags' => ['reversal' => true],
                ]);
            }
            $tx->reversed_at = now();
            $tx->save();

            return $tx;
        });

        return response()->json($tx);
    }

    private function validated(Request $request): array
    {
        return $request->validate([
            'type' => ['required', 'in:token,income,expense,transfer'],
            'need_id' => ['required_if:type,token', 'nullable', 'integer'],
            'tokens' => ['required_if:type,token', 'nullable', 'integer', 'min:1', 'max:100000'],
            'paid' => ['required_if:type,token', 'nullable', 'numeric', 'min:0', 'max:9999999999999.99'],
            'amount' => ['required_unless:type,token', 'nullable', 'numeric', 'gt:0', 'max:9999999999999.99'],
            'category_id' => ['nullable', 'integer'],
            'from_pocket_id' => ['required_if:type,transfer', 'nullable', 'integer'],
            'to_pocket_id' => ['required_if:type,transfer', 'nullable', 'integer', 'different:from_pocket_id'],
            'note' => ['nullable', 'string', 'max:200'],
            'occurred_on' => ['nullable', 'date_format:Y-m-d', 'before_or_equal:today'],
            'sources' => ['nullable', 'array', 'max:20'],
            'sources.*.pocket_id' => ['required', 'integer', 'distinct'],
            'sources.*.amount' => ['required', 'numeric', 'gt:0', 'max:9999999999999.99'],
        ]);
    }

    /** Computes every transaction figure on the server (hard constraint 1); writes nothing yet. */
    private function calculate(User $user, array $data): array
    {
        $type = $data['type'];
        $note = trim((string) ($data['note'] ?? ''));
        $calc = [
            'type' => $type, 'note' => $note === '' ? null : $note, 'need' => null, 'category' => null,
            'tokens' => null, 'used_tokens' => 0, 'extra_tokens' => 0, 'amount' => 0.0, 'paid' => 0.0,
            'from_jatah' => 0.0, 'from_main' => 0.0, 'change' => 0.0, 'shortfall' => 0.0,
            'include_utama' => false, 'occurred_on' => $data['occurred_on'] ?? null, 'pocket' => null, 'from' => null, 'to' => null,
        ];

        if ($type === 'token') {
            $need = $user->needs()->whereNull('archived_at')->find($data['need_id'])
                ?? throw ValidationError::make('need_id', 'transaction.need_not_found');
            if ($need->is_shortfall) {
                throw ValidationError::make('need_id', 'transaction.shortfall_pocket_not_direct');
            }
            $pocket = $user->pockets()->where('need_id', $need->id)->first()
                ?? throw ValidationError::make('need_id', 'transaction.need_pocket_missing');

            $value = (float) $need->token_value;
            $remaining = (int) floor(max(0.0, PocketBalance::of($user->id, $pocket->id)) / $value + 1e-9);
            $n = (int) $data['tokens'];
            $used = min($n, $remaining);
            $paid = round((float) $data['paid'], 2);
            $fromAllotment = round($used * $value, 2);

            $calc = array_merge($calc, [
                'need' => $need, 'pocket' => $pocket, 'tokens' => $n, 'used_tokens' => $used, 'extra_tokens' => $n - $used,
                'amount' => round($n * $value, 2), 'paid' => $paid, 'from_jatah' => $fromAllotment,
                'change' => max(0.0, round($fromAllotment - $paid, 2)),
                'shortfall' => max(0.0, round($paid - $fromAllotment, 2)),
                'include_utama' => true,
            ]);

            return $calc;
        }

        $amount = round((float) $data['amount'], 2);
        $calc['amount'] = $amount;
        $calc['paid'] = $amount;
        $bill = $type === 'expense' && ! empty($data['need_id']);
        if (! $bill) {
            $calc['category'] = $this->category($user, $type, $data['category_id'] ?? null, $calc['note']);
        }

        if ($type === 'expense') {
            if (! empty($data['need_id'])) {
                $need = $user->needs()->where('type', 'fixed')->where('pay_method', 'direct')->whereNull('archived_at')->find($data['need_id'])
                    ?? throw ValidationError::make('need_id', 'transaction.fixed_bill_not_found');
                $calc['need'] = $need;
                $calc['category'] = $user->categories()->find($need->category_id);
            }
            $main = $user->pockets()->where('kind', 'main')->firstOrFail();
            $calc['pocket'] = $main;
            $calc['from_main'] = min($amount, max(0.0, PocketBalance::of($user->id, $main->id)));
            $calc['shortfall'] = round($amount - $calc['from_main'], 2);
        } elseif ($type === 'income') {
            $calc['pocket'] = $user->pockets()->where('kind', 'main')->firstOrFail();
        } else {
            $from = $user->pockets()->whereNull('archived_at')->find($data['from_pocket_id'])
                ?? throw ValidationError::make('from_pocket_id', 'transaction.source_pocket_not_found');
            $to = $user->pockets()->whereNull('archived_at')->find($data['to_pocket_id'])
                ?? throw ValidationError::make('to_pocket_id', 'transaction.destination_pocket_not_found');
            if (PocketBalance::of($user->id, $from->id) + 0.005 < $amount) {
                throw ValidationError::make('amount', 'pocket.insufficient_balance', ['pocket' => $from->name]);
            }
            $calc['from'] = $from;
            $calc['to'] = $to;
        }

        return $calc;
    }

    private function category(User $user, string $type, ?int $id, ?string $note): Category
    {
        $category = $id === null
            ? $user->categories()->where('system_key', 'other')->firstOrFail()
            : $user->categories()->whereNull('archived_at')->find($id);
        if (! $category) {
            throw ValidationError::make('category_id', 'transaction.category_not_found');
        }
        if ($category->system_key === 'other') {
            if ($note === null) {
                throw ValidationError::make('note', 'transaction.other_note_required');
            }
        } elseif ($category->kind !== $type) {
            throw ValidationError::make('category_id', 'transaction.category_kind_mismatch');
        }

        return $category;
    }

    private function title(array $c): string
    {
        if ($c['type'] === 'expense' && $c['need']) {
            return $c['need']->name;
        }
        if ($c['type'] === 'token') {
            return $c['tokens'].' token '.$c['need']->name;
        }

        return Str::limit($c['note'] ?? $c['category']->name, 159, '…');
    }

    private function summary(User $user, array $c): array
    {
        $plan = $c['shortfall'] > 0
            ? ShortfallPlanner::plan($user, $c['shortfall'], $c['include_utama'])
            : ['plan' => [], 'uncovered' => 0.0, 'options' => []];
        $fmt = fn (float $v) => number_format($v, 2, '.', '');

        return [
            'title' => $this->title($c),
            'value' => $fmt($c['amount']),
            'paid' => $fmt($c['paid']),
            'used_tokens' => $c['used_tokens'],
            'extra_tokens' => $c['extra_tokens'],
            'change' => $fmt($c['change']),
            'from_main' => $fmt($c['from_main']),
            'shortfall' => $fmt($c['shortfall']),
            'plan' => $plan['plan'],
            'uncovered' => $fmt($plan['uncovered']),
            'options' => $plan['options'],
            'borrows' => collect($plan['plan'])->contains(fn ($r) => $r['kind'] === 'savings'),
            'loan_total' => $fmt(collect($plan['plan'])->where('kind', 'savings')->sum(fn ($r) => (float) $r['amount'])),
        ];
    }

    /** The owner's cover sources must exactly match the shortfall; each part is marked as suggested or the owner's own choice (#92). */
    private function checkedSources(User $user, array $c, array $given): array
    {
        $shortfall = $c['shortfall'];
        if ($shortfall <= 0) {
            return [];
        }
        if ($given === []) {
            throw ValidationError::make('sources', 'transaction.cover_required', ['shortfall' => $shortfall]);
        }

        $allowed = $c['include_utama'] ? ['shortfall', 'leftover', 'main', 'savings'] : ['shortfall', 'leftover', 'savings'];
        $rows = [];
        $sum = 0.0;
        foreach ($given as $s) {
            $pocket = $user->pockets()->whereNull('archived_at')->find($s['pocket_id']);
            if (! $pocket || ! in_array($pocket->kind, $allowed, true)) {
                throw ValidationError::make('sources', 'transaction.cover_source_not_allowed');
            }
            $amount = round((float) $s['amount'], 2);
            $balance = PocketBalance::of($user->id, $pocket->id);
            if ($pocket->kind !== 'savings' && $amount > $balance + 0.005) {
                throw ValidationError::make('sources', 'pocket.insufficient_balance', ['pocket' => $pocket->name]);
            }
            $rows[] = ['pocket' => $pocket, 'amount' => $amount, 'balance' => $balance];
            $sum += $amount;
        }
        if (abs($sum - $shortfall) > 0.005) {
            throw ValidationError::make('sources', 'transaction.cover_total_mismatch', ['shortfall' => $shortfall]);
        }

        $suggested = collect(ShortfallPlanner::plan($user, $shortfall, $c['include_utama'])['plan'])
            ->mapWithKeys(fn ($r) => [$r['pocket_id'] => round((float) $r['amount'], 2)]);
        $same = $suggested->count() === count($rows)
            && collect($rows)->every(fn ($r) => abs(($suggested[$r['pocket']->id] ?? -1) - $r['amount']) < 0.005);
        foreach ($rows as &$r) {
            $r['saran'] = $same;
        }

        return $rows;
    }

    private function persist(User $user, array $c, array $sources): Transaction
    {
        $today = Carbon::today();
        $on = Carbon::parse($c['occurred_on'] ?? $today->toDateString())->startOfDay();
        $backdated = $on->lt($today);

        $tx = new Transaction([
            'type' => $c['type'],
            'need_id' => $c['need']?->id,
            'category_id' => $c['category']?->id,
            'title' => $this->title($c),
            'note' => $c['note'],
            'tokens' => $c['tokens'],
            'extra_tokens' => $c['extra_tokens'],
            'amount' => $c['amount'],
            'paid' => $c['paid'],
            'change' => $c['change'],
            'shortfall' => $c['shortfall'],
            'occurred_on' => $on->toDateString(),
            'backdated' => $backdated,
            'period' => PeriodService::keyFor($user, now()),
        ]);
        $tx->user_id = $user->id;
        $tx->save();

        $base = ['transaction_id' => $tx->id, 'need_id' => $c['need']?->id];
        $flags = $backdated ? ['backdated' => true, 'original_date' => $on->toDateString()] : [];
        $flags += $c['bill_flags'] ?? [];
        $log = fn (array $a, array $extra = []) => Ledger::record($user->id, $a + $base + ['flags' => ($flags + $extra) ?: null]);

        switch ($c['type']) {
            case 'token':
                $paidFromAllotment = min($c['from_jatah'], $c['paid']);
                if ($paidFromAllotment > 0) {
                    $log(['event' => 'use_token', 'from_pocket_id' => $c['pocket']->id, 'to_pocket_id' => null, 'amount' => $paidFromAllotment,
                        ...LogReason::make('use_token', [], $tx->title), 'reference' => $c['need']->name], ['tokens' => $c['used_tokens']]);
                }
                if ($c['change'] > 0) {
                    $leftover = $user->pockets()->where('kind', 'leftover')->firstOrFail();
                    $log(['event' => 'change', 'from_pocket_id' => $c['pocket']->id, 'to_pocket_id' => $leftover->id, 'amount' => $c['change'],
                        ...LogReason::make('change', [], $tx->title), 'reference' => $c['need']->name]);
                }
                break;
            case 'income':
                $log(['event' => 'income', 'from_pocket_id' => null, 'to_pocket_id' => $c['pocket']->id, 'amount' => $c['amount'],
                    ...$this->reason($c), 'reference' => $c['category']->name]);
                break;
            case 'expense':
                if ($c['from_main'] > 0) {
                    $log(['event' => 'expense', 'from_pocket_id' => $c['pocket']->id, 'to_pocket_id' => null, 'amount' => $c['from_main'],
                        ...$this->reason($c), 'reference' => $c['category']->name]);
                }
                break;
            default:
                $log(['event' => 'transfer', 'from_pocket_id' => $c['from']->id, 'to_pocket_id' => $c['to']->id, 'amount' => $c['amount'],
                    ...$this->reason($c), 'reference' => $c['category']->name]);
        }

        foreach ($sources as $s) {
            $pocket = $s['pocket'];
            $extra = ['suggestion' => $s['saran'] ? 'accepted' : 'self_selected'];
            if ($c['extra_tokens'] > 0) {
                $extra += ['extra_token' => $c['extra_tokens'], 'not_from_allotment' => true];
            }
            if ($pocket->kind === 'savings') {
                $extra += ['loan' => true, 'negative' => $s['balance'] - $s['amount'] < 0];
            }
            if ($pocket->kind === 'leftover') {
                $extra += ['covered' => true];
            }
            $log(['event' => 'shortfall_close', 'from_pocket_id' => $pocket->id, 'to_pocket_id' => null, 'amount' => $s['amount'],
                ...LogReason::make('shortfall_close', ['title' => $tx->title, 'pocket' => $pocket->name]), 'reference' => $c['need']?->name ?? $c['category']?->name], $extra);
        }

        return $tx;
    }

    /** Money that will leave the Main Wallet; paying the bill itself does not trigger a reminder. */
    private function mainReduction(array $c, array $sources): float
    {
        $fromSources = collect($sources)->filter(fn ($s) => $s['pocket']->kind === 'main')->sum('amount');

        return match ($c['type']) {
            'token' => (float) $fromSources,
            'expense' => $c['need'] ? 0.0 : (float) $c['from_main'],
            'transfer' => $c['from']->kind === 'main' ? (float) $c['amount'] : 0.0,
            default => 0.0,
        };
    }

    private function reason(array $c): array
    {
        $note = $c['note'] ?: null;
        if ($c['type'] === 'expense' && $c['need']) {
            return LogReason::make('bill', ['need' => $c['need']->name], $note);
        }
        $label = $c['category']->system_key === 'other' ? 'Other' : $c['category']->name;

        return LogReason::make('category', ['name' => $label], $note);
    }
}
