<?php

use App\Models\Notification;
use App\Models\Pocket;
use App\Models\User;
use App\Services\AkunDefaults;
use App\Services\Ledger;
use App\Services\NotificationEngine;
use Illuminate\Support\Carbon;

/** R1/T10: jenis notifikasi selain token_habis dan jatuh_tempo (sudah dijaga Fase9NotifikasiTest). */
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
    AkunDefaults::ensure($user);

    return [$user, $user->pockets()->where('kind', 'utama')->first(), $user->pockets()->where('kind', 'sisa')->first()];
}

function logIn(User $user, Pocket $to, string $amount, string $event = 'masuk', ?Pocket $from = null): void
{
    Ledger::record($user->id, ['reason' => 'uji', 'event' => $event, 'to_pocket_id' => $to->id, 'from_pocket_id' => $from?->id, 'amount' => $amount]);
}

it('mengingatkan Tutup Bulan hanya di akhir periode', function () {
    Carbon::setTestNow('2027-01-10 09:00:00');
    $user = User::factory()->create();
    $this->actingAs($user);
    jatahSiap($user);

    expect(evaluatedTypes($user))->not->toContain('tutup_bulan');

    Carbon::setTestNow('2027-01-31 09:00:00');
    expect(evaluatedTypes($user))->toContain('tutup_bulan');
});

it('mengingatkan jatah baru belum dibuat setelah periode lama ditutup', function () {
    Carbon::setTestNow('2027-01-10 09:00:00');
    $user = User::factory()->create();
    $this->actingAs($user);
    [, $sisa] = jatahSiap($user);

    Carbon::setTestNow('2027-02-02 09:00:00');
    $this->postJson('/api/period/close', ['utama_split' => []])->assertCreated();

    expect(evaluatedTypes($user))->toContain('jatah_belum_dibuat');
});

it('mengingatkan gaji pada tanggal gaji dengan batas hari terakhir bulan', function () {
    Carbon::setTestNow('2027-02-28 09:00:00');
    [$user] = userWithDefaults();
    setSettings($user, ['salary_day' => 31]);

    expect(evaluatedTypes($user))->toContain('gaji');

    Carbon::setTestNow('2027-02-27 09:00:00');
    Notification::query()->delete();
    expect(evaluatedTypes($user))->not->toContain('gaji');
});

it('memberi tahu Kantong Sisa menumpuk hanya bila melewati ambang', function () {
    Carbon::setTestNow('2027-01-10 09:00:00');
    [$user, , $sisa] = userWithDefaults();
    setSettings($user, ['kantong_sisa_threshold' => '100000']);
    logIn($user, $sisa, '100000');
    expect(evaluatedTypes($user))->not->toContain('kantong_sisa_menumpuk');

    logIn($user, $sisa, '1');
    expect(evaluatedTypes($user))->toContain('kantong_sisa_menumpuk');
});

it('menandai Dompet Utama rendah bila di bawah 10 persen perkiraan gaji', function () {
    Carbon::setTestNow('2027-01-10 09:00:00');
    [$user, $utama] = userWithDefaults();
    setSettings($user, ['salary_estimate' => '5000000']);
    logIn($user, $utama, '500000');
    expect(evaluatedTypes($user))->not->toContain('utama_rendah');

    Ledger::record($user->id, ['reason' => 'uji', 'event' => 'keluar', 'from_pocket_id' => $utama->id, 'amount' => '1']);
    expect(evaluatedTypes($user))->toContain('utama_rendah');
});

it('memberi tahu pinjaman belum lunas saat kantong tabungan bersaldo minus', function () {
    Carbon::setTestNow('2027-01-10 09:00:00');
    [$user, $utama] = userWithDefaults();
    $tabungan = $user->pockets()->save(new Pocket(['kind' => 'tabungan', 'name' => 'Dana Uji']));
    expect(evaluatedTypes($user))->not->toContain('pinjaman_belum_lunas');

    Ledger::record($user->id, ['reason' => 'uji', 'event' => 'pindah', 'from_pocket_id' => $tabungan->id, 'to_pocket_id' => $utama->id, 'amount' => '75000']);
    expect(evaluatedTypes($user))->toContain('pinjaman_belum_lunas');
    expect(Notification::where('type_key', 'pinjaman_belum_lunas')->value('amount'))->toEqual(75000);
});

it('memberi tahu Kantong Sisa menalangi kekurangan dalam 3 hari terakhir', function () {
    Carbon::setTestNow('2027-01-10 09:00:00');
    [$user, , $sisa] = userWithDefaults();
    logIn($user, $sisa, '50000');
    Ledger::record($user->id, ['reason' => 'uji', 'event' => 'tutup_kekurangan', 'from_pocket_id' => $sisa->id, 'amount' => '20000']);

    expect(evaluatedTypes($user))->toContain('sisa_menalangi_tekor');
});
