<?php

use App\Models\Notification;
use App\Models\Pocket;
use App\Models\User;
use App\Services\Accounts\AccountDefaults;
use App\Services\Ledger\Ledger;
use App\Services\Notifications\NotificationEngine;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Support\Carbon;

/** R1/T10: jenis notifikasi selain token_depleted dan bill_due (sudah dijaga NotificationsTest). */
afterEach(fn () => Carbon::setTestNow());

function evaluatedTypes(User $user): array
{
    NotificationEngine::evaluate($user->fresh());

    return Notification::where('user_id', $user->id)->pluck('type_key')->unique()->values()->all();
}

function setSettings(User $user, array $values): void
{
    $user->settings()->updateOrCreate([], $values);
}

function userWithDefaults(): array
{
    $user = User::factory()->create();
    AccountDefaults::ensure($user);

    return [$user, $user->pockets()->where('kind', 'main')->first(), $user->pockets()->where('kind', 'leftover')->first()];
}

function logIn(User $user, Pocket $to, string $amount, string $event = 'masuk', ?Pocket $from = null): void
{
    Ledger::record($user->id, ['reason' => 'uji', 'event' => $event, 'to_pocket_id' => $to->id, 'from_pocket_id' => $from?->id, 'amount' => $amount]);
}

it('mengingatkan Tutup Bulan hanya di akhir periode', function () {
    Carbon::setTestNow('2027-01-10 09:00:00');
    $user = User::factory()->create();
    $this->actingAs($user);
    allotmentReady($user);

    expect(evaluatedTypes($user))->not->toContain('period_close_due');

    Carbon::setTestNow('2027-01-31 09:00:00');
    expect(evaluatedTypes($user))->toContain('period_close_due');
});

it('mengingatkan jatah baru belum dibuat setelah periode lama ditutup', function () {
    Carbon::setTestNow('2027-01-10 09:00:00');
    $user = User::factory()->create();
    $this->actingAs($user);
    [, $leftover] = allotmentReady($user);

    Carbon::setTestNow('2027-02-02 09:00:00');
    $this->postJson('/api/period/close', ['main_split' => []])->assertCreated();

    expect(evaluatedTypes($user))->toContain('allotment_missing');
});

it('mengingatkan gaji pada tanggal gaji dengan batas hari terakhir bulan', function () {
    Carbon::setTestNow('2027-02-28 09:00:00');
    [$user] = userWithDefaults();
    setSettings($user, ['salary_day' => 31]);

    expect(evaluatedTypes($user))->toContain('salary_reminder');

    Carbon::setTestNow('2027-02-27 09:00:00');
    Notification::query()->delete();
    expect(evaluatedTypes($user))->not->toContain('salary_reminder');
});

it('memberi tahu Kantong Sisa menumpuk hanya bila melewati ambang', function () {
    Carbon::setTestNow('2027-01-10 09:00:00');
    [$user, , $leftover] = userWithDefaults();
    setSettings($user, ['leftover_threshold' => '100000']);
    logIn($user, $leftover, '100000');
    expect(evaluatedTypes($user))->not->toContain('leftover_accumulating');

    logIn($user, $leftover, '1');
    expect(evaluatedTypes($user))->toContain('leftover_accumulating');
});

it('menandai Dompet Utama rendah bila di bawah 10 persen perkiraan gaji', function () {
    Carbon::setTestNow('2027-01-10 09:00:00');
    [$user, $main] = userWithDefaults();
    setSettings($user, ['salary_estimate' => '5000000']);
    logIn($user, $main, '500000');
    expect(evaluatedTypes($user))->not->toContain('main_balance_low');

    Ledger::record($user->id, ['reason' => 'uji', 'event' => 'keluar', 'from_pocket_id' => $main->id, 'amount' => '1']);
    expect(evaluatedTypes($user))->toContain('main_balance_low');
});

it('memberi tahu pinjaman belum lunas saat kantong tabungan bersaldo minus', function () {
    Carbon::setTestNow('2027-01-10 09:00:00');
    [$user, $main] = userWithDefaults();
    $savings = $user->pockets()->save(new Pocket(['kind' => 'savings', 'name' => 'Dana Uji']));
    expect(evaluatedTypes($user))->not->toContain('loan_outstanding');

    Ledger::record($user->id, ['reason' => 'uji', 'event' => 'pindah', 'from_pocket_id' => $savings->id, 'to_pocket_id' => $main->id, 'amount' => '75000']);
    expect(evaluatedTypes($user))->toContain('loan_outstanding');
    expect(Notification::where('type_key', 'loan_outstanding')->value('amount'))->toEqual(75000);
});

it('memberi tahu Kantong Sisa menalangi kekurangan dalam 3 hari terakhir', function () {
    Carbon::setTestNow('2027-01-10 09:00:00');
    [$user, , $leftover] = userWithDefaults();
    logIn($user, $leftover, '50000');
    Ledger::record($user->id, ['reason' => 'uji', 'event' => 'tutup_kekurangan', 'from_pocket_id' => $leftover->id, 'amount' => '20000']);

    expect(evaluatedTypes($user))->toContain('leftover_covering_shortfall');
});

it('memberi tahu token tinggal sedikit lalu habis, dengan tautan ke kebutuhannya', function () {
    Carbon::setTestNow('2027-01-10 09:00:00');
    $user = User::factory()->create();
    $this->actingAs($user);
    [, , $meals] = allotmentReady($user, '1000000.00', 5);
    $this->postJson('/api/transactions', ['type' => 'token', 'need_id' => $meals, 'tokens' => 4, 'paid' => '80000'])->assertCreated();

    expect(evaluatedTypes($user))->toContain('token_low')->not->toContain('token_depleted');
    expect(Notification::where('type_key', 'token_low')->value('link'))->toBe("/needs/$meals");
});

it('memberi tahu Kantong Tekor menipis dan habis dengan jenis tersendiri', function () {
    Carbon::setTestNow('2027-01-10 09:00:00');
    $user = User::factory()->create();
    $this->actingAs($user);
    [$main] = fundMain($user, '1000000.00');
    $cat = collect($this->getJson('/api/categories')->json())->firstWhere('name', 'Makan')['id'];
    $need = $this->postJson('/api/needs', ['name' => 'Jajan', 'category_id' => $cat, 'token_value' => '10000', 'type' => 'flexible', 'is_shortfall' => true])->assertCreated()->json('id');
    $a = $this->postJson('/api/allotments', ['source' => 'blank'])->json('allotment');
    $this->postJson("/api/allotments/{$a['id']}/items", ['need_id' => $need, 'tokens' => 10])->assertOk();
    $this->postJson("/api/allotments/{$a['id']}/approve")->assertOk();
    $pocket = needPocket($need);

    Ledger::record($user->id, ['reason' => 'uji', 'event' => 'keluar', 'from_pocket_id' => $pocket, 'amount' => '85000']);
    expect(evaluatedTypes($user))->toContain('shortfall_pocket_low')->not->toContain('shortfall_pocket_depleted');

    Ledger::record($user->id, ['reason' => 'uji', 'event' => 'keluar', 'from_pocket_id' => $pocket, 'amount' => '15000']);
    expect(evaluatedTypes($user))->toContain('shortfall_pocket_depleted');
});

/** R1/T7: tautan yang tersimpan di notifikasi harus tetap valid sampai R9; daftar ini mencerminkan routes.test.tsx. */
it('hanya menghasilkan tautan notifikasi dari daftar kontrak rute', function () {
    Carbon::setTestNow('2027-01-31 09:00:00');
    $user = User::factory()->create();
    $this->actingAs($user);
    [, , $meals] = allotmentReady($user, '1000000.00', 5);
    $this->postJson('/api/transactions', ['type' => 'token', 'need_id' => $meals, 'tokens' => 5, 'paid' => '100000'])->assertCreated();
    makeBill('Kos', '2', '1500000');
    setSettings($user, ['salary_day' => 31, 'leftover_threshold' => '1']);

    NotificationEngine::evaluate($user->fresh());
    $links = Notification::where('user_id', $user->id)->pluck('link')->unique();

    expect($links)->not->toBeEmpty();
    foreach ($links as $link) {
        expect($link)->toMatch('#^(/|/\?record=1|/savings\?repay=1|/bills\?pay=\d+|/needs/\d+|/history/\d+|/pockets/(main|leftover)|/period-close|/allotment)$#');
    }
});

it('membuat tautan reset kata sandi ke /reset-password dengan token dan email', function () {
    config(['app.frontend_url' => 'https://app.example.test/']);
    Illuminate\Support\Facades\Notification::fake();
    $user = User::factory()->create();
    $this->postJson('/api/forgot-password', ['email' => $user->email])->assertOk();

    Illuminate\Support\Facades\Notification::assertSentTo($user, ResetPassword::class, function ($n) use ($user) {
        $url = $n->toMail($user)->actionUrl;

        return str_starts_with($url, 'https://app.example.test/reset-password?token=') && str_contains($url, 'email='.urlencode($user->email));
    });
});
