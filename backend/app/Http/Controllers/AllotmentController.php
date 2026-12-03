<?php

namespace App\Http\Controllers;

use App\Models\Allotment;
use App\Models\AllotmentItem;
use App\Models\Need;
use App\Models\Pocket;
use App\Models\User;
use App\Services\Accounts\AccountDefaults;
use App\Services\Bills\BillFund;
use App\Services\Ledger\Ledger;
use App\Services\Ledger\PocketBalance;
use App\Services\Periods\PeriodService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

/** Jatah token bulanan (modul 03): draf, persetujuan, template, dan perubahan di tengah periode. */
class AllotmentController extends Controller
{
    public function current(Request $request): JsonResponse
    {
        $user = $request->user();
        AccountDefaults::ensure($user);
        $period = PeriodService::keyFor($user);
        $allotment = $user->allotments()->where('period', $period)->first();
        if ($allotment?->status === 'draft') {
            $this->refreshDraft($user, $allotment);
        }

        return response()->json($this->payload($user, $period, $allotment));
    }

    public function store(Request $request): JsonResponse
    {
        $user = $request->user();
        AccountDefaults::ensure($user);
        $data = $request->validate(['source' => ['required', 'in:blank,copy,template']]);
        $period = PeriodService::keyFor($user);

        if ($user->allotments()->where('period', $period)->exists()) {
            throw ValidationException::withMessages(['source' => 'Periode ini sudah punya jatah.']);
        }

        $rows = match ($data['source']) {
            'copy' => $this->previousRows($user, $period),
            'template' => $this->templateRows($user),
            default => [],
        };
        if ($data['source'] !== 'blank' && $rows === null) {
            throw ValidationException::withMessages(['source' => 'Sumber draf ini belum tersedia.']);
        }

        $allotment = DB::transaction(function () use ($user, $period, $data, $rows) {
            $allotment = new Allotment(['period' => $period, 'status' => 'draft', 'source' => $data['source']]);
            $allotment->user_id = $user->id;
            $allotment->save();
            foreach ($rows ?? [] as $row) {
                $this->makeItem($user, $allotment, $row);
            }

            return $allotment;
        });

        return response()->json($this->payload($user, $period, $allotment->refresh()), 201);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $user = $request->user();
        $allotment = $this->mine($user, $id);
        if ($allotment->status !== 'draft') {
            throw ValidationException::withMessages(['status' => 'Jatah yang sudah disetujui tidak bisa dibuang.']);
        }
        $allotment->delete();

        return response()->json($this->payload($user, $allotment->period, null));
    }

    public function addItem(Request $request, int $id): JsonResponse
    {
        $user = $request->user();
        $allotment = $this->mine($user, $id);
        $data = $request->validate([
            'need_id' => ['nullable', 'integer', 'required_without:pocket_id'],
            'pocket_id' => ['nullable', 'integer', 'required_without:need_id'],
            'tokens' => ['nullable', 'integer', 'min:1', 'max:100000', 'required_with:need_id'],
            'amount' => ['nullable', 'numeric', 'gt:0', 'max:9999999999999.99', 'required_with:pocket_id'],
            ...$this->freqRules(),
        ]);

        DB::transaction(function () use ($user, $request, $allotment, $data) {
            $row = isset($data['need_id'])
                ? ['kind' => 'token', 'need_id' => $data['need_id'], 'tokens' => $data['tokens']] + $this->freqRow($data)
                : ['kind' => 'savings', 'pocket_id' => $data['pocket_id'], 'amount' => $data['amount']];
            $item = $this->makeItem($user, $allotment, $row, strict: true);
            if ($allotment->status === 'approved') {
                $this->assertEnoughMain($user, (float) $item->amount);
                $this->billFlags = BillFund::guard($user, $request, (float) $item->amount);
                $this->moveIn($user, $allotment, $item, (float) $item->amount, 'ditambah');
            }
        });

        return response()->json($this->payload($user, $allotment->period, $allotment->refresh()));
    }

    public function updateItem(Request $request, int $id, int $itemId): JsonResponse
    {
        $user = $request->user();
        $allotment = $this->mine($user, $id);
        $item = $allotment->items()->findOrFail($itemId);
        $data = $request->validate(
            $item->kind === 'token'
                ? ['tokens' => ['required', 'integer', 'min:1', 'max:100000'], ...$this->freqRules()]
                : ['amount' => ['required', 'numeric', 'gt:0', 'max:9999999999999.99']],
        );

        DB::transaction(function () use ($user, $request, $allotment, $item, $data) {
            if ($item->kind === 'token') {
                $new = (int) $data['tokens'];
                $delta = $new - (int) $item->tokens;
                $value = (float) $item->token_value;
                if ($allotment->status === 'approved' && $delta > 0) {
                    $this->assertActive($item);
                    $this->assertEnoughMain($user, $delta * $value);
                    $this->billFlags = BillFund::guard($user, $request, $delta * $value);
                    $this->moveIn($user, $allotment, $item, $delta * $value, 'ditambah', $delta);
                } elseif ($allotment->status === 'approved' && $delta < 0) {
                    $this->moveOut($user, $allotment, $item, -$delta);
                }
                $item->update(['tokens' => $new, 'amount' => round($new * $value, 2)] + (array_key_exists('freq_times', $data) || array_key_exists('freq_unit', $data) ? $this->freqRow($data) : []));

                return;
            }

            $new = (float) $data['amount'];
            $diff = $new - (float) $item->amount;
            if ($allotment->status === 'approved') {
                if ($diff < 0) {
                    throw ValidationException::withMessages(['amount' => 'Baris tabungan tidak bisa dikurangi; gunakan Pindah di halaman Tabungan.']);
                }
                if ($diff > 0) {
                    $this->assertEnoughMain($user, $diff);
                    $this->billFlags = BillFund::guard($user, $request, $diff);
                    $this->moveIn($user, $allotment, $item, $diff, 'ditambah');
                }
            }
            $item->update(['amount' => $new]);
        });

        return response()->json($this->payload($user, $allotment->period, $allotment->refresh()));
    }

    public function destroyItem(Request $request, int $id, int $itemId): JsonResponse
    {
        $user = $request->user();
        $allotment = $this->mine($user, $id);
        $item = $allotment->items()->findOrFail($itemId);

        DB::transaction(function () use ($user, $allotment, $item) {
            if ($allotment->status === 'approved') {
                if ($item->kind !== 'token') {
                    throw ValidationException::withMessages(['item' => 'Baris tabungan yang sudah disetujui tidak bisa dihapus.']);
                }
                $this->moveOut($user, $allotment, $item, (int) $item->tokens);
            }
            $item->delete();
        });

        return response()->json($this->payload($user, $allotment->period, $allotment->refresh()));
    }

    public function approve(Request $request, int $id): JsonResponse
    {
        $user = $request->user();
        $allotment = $this->mine($user, $id);
        if ($allotment->status !== 'draft') {
            throw ValidationException::withMessages(['status' => 'Jatah ini sudah disetujui.']);
        }

        DB::transaction(function () use ($user, $request, $allotment) {
            $open = $user->allotments()
                ->where('status', 'approved')->whereNull('closed_at')->where('period', '<', $allotment->period)
                ->orderBy('period')->first();
            if ($open) {
                throw ValidationException::withMessages(['status' => 'Tutup bulan periode '.$open->period.' dulu sebelum menyetujui jatah baru.']);
            }

            $this->refreshDraft($user, $allotment);
            $items = $allotment->items()->get();
            if ($items->isEmpty()) {
                throw ValidationException::withMessages(['items' => 'Jatah masih kosong.']);
            }
            foreach ($items as $item) {
                if ($this->inactive($item)) {
                    throw ValidationException::withMessages(['items' => '"'.$item->name.'" sudah nonaktif; buang dari jatah dulu.']);
                }
            }

            $total = (float) $items->sum('amount');
            $balance = PocketBalance::of($user->id, $user->pockets()->where('kind', 'main')->value('id'));
            if ($total > $balance + 0.00001) {
                throw ValidationException::withMessages(['items' => 'Total jatah '.$this->rp($total).' melebihi saldo Dompet Utama '.$this->rp($balance).', kelebihan '.$this->rp($total - $balance).'.']);
            }

            $this->billFlags = BillFund::guard($user, $request, $total);
            foreach ($items as $item) {
                $this->moveIn($user, $allotment, $item, (float) $item->amount, 'disetujui', $item->tokens);
            }
            $allotment->update(['status' => 'approved', 'approved_at' => now()]);
        });

        return response()->json($this->payload($user, $allotment->period, $allotment->refresh()));
    }

    public function saveTemplate(Request $request, int $id): JsonResponse
    {
        $user = $request->user();
        $allotment = $this->mine($user, $id);
        $rows = $allotment->items()->get()->map(fn (AllotmentItem $i) => [
            'kind' => $i->kind, 'need_id' => $i->need_id, 'pocket_id' => $i->pocket_id,
            'tokens' => $i->tokens, 'amount' => $i->amount,
            'freq_times' => $i->freq_times, 'freq_every' => $i->freq_every, 'freq_unit' => $i->freq_unit,
        ])->all();
        if ($rows === []) {
            throw ValidationException::withMessages(['items' => 'Jatah masih kosong.']);
        }
        DB::table('allotment_templates')->updateOrInsert(
            ['user_id' => $user->id],
            ['items' => json_encode($rows), 'updated_at' => now(), 'created_at' => now()],
        );

        return response()->json($this->payload($user, $allotment->period, $allotment));
    }

    private function freqRules(): array
    {
        return [
            'freq_times' => ['nullable', 'required_with:freq_unit', 'integer', 'between:1,99'],
            'freq_every' => ['nullable', 'integer', 'between:1,99'],
            'freq_unit' => ['nullable', 'required_with:freq_times', Rule::in(['day', 'week', 'month'])],
        ];
    }

    /** Pengingat frekuensi opsional; kosong berarti dimatikan. */
    private function freqRow(array $data): array
    {
        $on = ! empty($data['freq_times']) && ! empty($data['freq_unit']);

        return [
            'freq_times' => $on ? (int) $data['freq_times'] : null,
            'freq_every' => $on ? (int) ($data['freq_every'] ?? 1) : null,
            'freq_unit' => $on ? $data['freq_unit'] : null,
        ];
    }

    private function mine(User $user, int $id): Allotment
    {
        return $user->allotments()->findOrFail($id);
    }

    /** Baris dari jatah periode lalu terbaru; null bila tidak ada. */
    private function previousRows(User $user, string $period): ?array
    {
        $prev = $user->allotments()->where('period', '<', $period)->orderByDesc('period')->first();
        if (! $prev || ! $prev->items()->exists()) {
            return null;
        }

        return $prev->items()->get()->map(fn (AllotmentItem $i) => [
            'kind' => $i->kind, 'need_id' => $i->need_id, 'pocket_id' => $i->pocket_id,
            'tokens' => $i->tokens, 'amount' => $i->amount,
            'freq_times' => $i->freq_times, 'freq_every' => $i->freq_every, 'freq_unit' => $i->freq_unit,
        ])->all();
    }

    private function templateRows(User $user): ?array
    {
        $row = DB::table('allotment_templates')->where('user_id', $user->id)->first();

        return $row ? json_decode($row->items, true) : null;
    }

    /** Membuat butir dengan salinan nilai master saat ini. Butir yang master-nya hilang dilewati (bukan strict). */
    private function makeItem(User $user, Allotment $allotment, array $row, bool $strict = false): ?AllotmentItem
    {
        $item = new AllotmentItem(['kind' => $row['kind']]);
        $item->allotment_id = $allotment->id;

        if ($row['kind'] === 'token') {
            $need = $user->needs()->with('category')->find($row['need_id']);
            if (! $need) {
                return null;
            }
            if ($strict && $need->archived_at) {
                throw ValidationException::withMessages(['need_id' => 'Kebutuhan ini nonaktif.']);
            }
            if ($allotment->items()->where('need_id', $need->id)->exists()) {
                throw ValidationException::withMessages(['need_id' => 'Kebutuhan ini sudah ada di jatah.']);
            }
            $this->fillFromNeed($item, $need, (int) $row['tokens']);
            $item->fill($this->freqRow($row));
        } else {
            $pocket = $user->pockets()->where('kind', 'savings')->find($row['pocket_id']);
            if (! $pocket) {
                return null;
            }
            if ($strict && $pocket->archived_at) {
                throw ValidationException::withMessages(['pocket_id' => 'Pecahan ini diarsipkan.']);
            }
            if ($allotment->items()->where('pocket_id', $pocket->id)->exists()) {
                throw ValidationException::withMessages(['pocket_id' => 'Pecahan ini sudah ada di jatah.']);
            }
            $item->pocket_id = $pocket->id;
            $item->name = $pocket->name;
            $item->amount = $row['amount'];
        }
        $item->save();

        return $item;
    }

    private function fillFromNeed(AllotmentItem $item, Need $need, int $tokens): void
    {
        $item->need_id = $need->id;
        $item->name = $need->name;
        $item->category_name = $need->category?->name;
        $item->token_value = $need->token_value;
        $item->tokens = $tokens;
        $item->amount = round($tokens * (float) $need->token_value, 2);
    }

    /** Draf mengikuti data master terkini; salinan baru dibekukan saat disetujui (#52). */
    private function refreshDraft(User $user, Allotment $allotment): void
    {
        foreach ($allotment->items()->get() as $item) {
            if ($item->kind === 'token') {
                $need = $user->needs()->with('category')->find($item->need_id);
                if ($need) {
                    $this->fillFromNeed($item, $need, (int) $item->tokens);
                    $item->save();
                }
            } elseif ($pocket = $user->pockets()->find($item->pocket_id)) {
                $item->update(['name' => $pocket->name]);
            }
        }
    }

    private function inactive(AllotmentItem $item): bool
    {
        if ($item->kind === 'token') {
            return Need::whereKey($item->need_id)->whereNotNull('archived_at')->exists();
        }

        return Pocket::whereKey($item->pocket_id)->whereNotNull('archived_at')->exists();
    }

    private function assertActive(AllotmentItem $item): void
    {
        if ($this->inactive($item)) {
            throw ValidationException::withMessages(['item' => '"'.$item->name.'" nonaktif, jatahnya tidak bisa ditambah.']);
        }
    }

    private function mainId(User $user): int
    {
        return (int) $user->pockets()->where('kind', 'main')->value('id');
    }

    private function targetPocketId(AllotmentItem $item): int
    {
        return $item->kind === 'token'
            ? (int) Pocket::where('need_id', $item->need_id)->value('id')
            : (int) $item->pocket_id;
    }

    private function assertEnoughMain(User $user, float $amount): void
    {
        $balance = PocketBalance::of($user->id, $this->mainId($user));
        if ($amount > $balance + 0.00001) {
            throw ValidationException::withMessages(['amount' => 'Saldo Dompet Utama '.$this->rp($balance).' tidak cukup untuk '.$this->rp($amount).'.']);
        }
    }

    private array $billFlags = [];

    private function moveIn(User $user, Allotment $allotment, AllotmentItem $item, float $amount, string $verb, ?int $tokens = null): void
    {
        $isToken = $item->kind === 'token';
        $detail = $isToken && $tokens ? $item->name." · {$tokens} token × ".$this->rp((float) $item->token_value) : $item->name;
        Ledger::record($user->id, [
            'event' => $isToken ? 'allotment' : 'transfer',
            'from_pocket_id' => $this->mainId($user),
            'to_pocket_id' => $this->targetPocketId($item),
            'amount' => round($amount, 2),
            'reason' => $isToken ? 'Jatah '.$verb : 'Nabung '.$verb.' (jatah)',
            'reason_detail' => $detail,
            'reference' => 'jatah:'.$allotment->id,
            'need_id' => $isToken ? $item->need_id : null,
            'flags' => $this->billFlags ?: null,
        ]);
    }

    /** Mengembalikan token yang masih utuh ke Dompet Utama (#32). */
    private function moveOut(User $user, Allotment $allotment, AllotmentItem $item, int $tokens): void
    {
        $max = $this->reducible($user, $item);
        if ($tokens > $max) {
            throw ValidationException::withMessages(['tokens' => 'Paling banyak bisa dikurangi '.$max.' token; sisanya sudah terpakai.']);
        }
        Ledger::record($user->id, [
            'event' => 'allotment',
            'from_pocket_id' => $this->targetPocketId($item),
            'to_pocket_id' => $this->mainId($user),
            'amount' => round($tokens * (float) $item->token_value, 2),
            'reason' => 'Jatah dikurangi',
            'reason_detail' => $item->name." · {$tokens} token × ".$this->rp((float) $item->token_value),
            'reference' => 'jatah:'.$allotment->id,
            'need_id' => $item->need_id,
        ]);
    }

    /** Token yang masih utuh di kantong: saldo kantong dibagi nilai token, paling banyak jumlah token jatah. */
    private function reducible(User $user, AllotmentItem $item): int
    {
        $value = (float) $item->token_value;
        if ($value <= 0) {
            return 0;
        }
        $balance = PocketBalance::of($user->id, $this->targetPocketId($item));

        return (int) max(0, min((int) $item->tokens, floor(($balance + 0.00001) / $value)));
    }

    private function payload(User $user, string $period, ?Allotment $allotment): array
    {
        $items = [];
        if ($allotment) {
            foreach ($allotment->items()->get() as $item) {
                $arr = $item->toArray();
                $arr['inactive'] = $this->inactive($item);
                if ($allotment->status === 'approved' && $item->kind === 'token') {
                    $arr['reducible'] = $this->reducible($user, $item);
                }
                $items[] = $arr;
            }
        }
        $previous = $user->allotments()->where('period', '<', $period)->orderByDesc('period')->first();
        $open = $user->allotments()
            ->where('status', 'approved')->whereNull('closed_at')->where('period', '<', $period)
            ->orderBy('period')->first();

        return [
            'period' => $period,
            'allotment' => $allotment ? array_merge($allotment->toArray(), [
                'items' => $items,
                'total' => number_format((float) array_sum(array_column($items, 'amount')), 2, '.', ''),
            ]) : null,
            'can_copy' => (bool) ($previous && $previous->items()->exists()),
            'previous_period' => $previous?->period,
            'has_template' => DB::table('allotment_templates')->where('user_id', $user->id)->exists(),
            'blocked_by' => $open?->period,
            'main_balance' => number_format(PocketBalance::of($user->id, $this->mainId($user)), 2, '.', ''),
        ];
    }

    private function rp(float $n): string
    {
        return 'Rp '.number_format($n, 0, ',', '.');
    }
}
