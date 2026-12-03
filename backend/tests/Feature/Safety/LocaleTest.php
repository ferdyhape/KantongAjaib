<?php

use App\Mail\DailySummary;
use App\Mail\NotificationMail;
use App\Mail\VerificationCode;
use App\Models\Category;
use App\Models\Pocket;
use App\Models\User;
use App\Services\Periods\SnapshotVocab;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Schema;

function userIn(string $locale): User
{
    $user = User::factory()->create();
    $user->settings()->create(['locale' => $locale]);

    return $user;
}

it('setiap kunci di lang/id ada di lang/en dan sebaliknya', function () {
    foreach (glob(base_path('lang/id/*.php')) as $file) {
        $name = basename($file);
        expect(file_exists(base_path("lang/en/$name")))->toBeTrue("lang/en/$name hilang");
        $id = array_keys(Arr::dot(require $file));
        $en = array_keys(Arr::dot(require base_path("lang/en/$name")));
        expect(array_values(array_diff($id, $en)))->toBe([], "$name: kunci id tanpa en")
            ->and(array_values(array_diff($en, $id)))->toBe([], "$name: kunci en tanpa id");
    }
    foreach (glob(base_path('lang/en/*.php')) as $file) {
        expect(file_exists(base_path('lang/id/'.basename($file))))->toBeTrue('lang/id/'.basename($file).' hilang');
    }
});

it('pengaturan menyimpan dan mengembalikan locale serta menolak nilai tak dikenal', function () {
    $this->actingAs(userIn('id'));
    $this->getJson('/api/settings')->assertOk()->assertJsonPath('locale', 'id');
    $this->putJson('/api/settings', ['period_start_day' => 1, 'locale' => 'en'])->assertOk()->assertJsonPath('locale', 'en');
    $this->getJson('/api/settings')->assertJsonPath('locale', 'en');
    $this->putJson('/api/settings', ['period_start_day' => 1, 'locale' => 'fr'])->assertUnprocessable()->assertJsonValidationErrors('locale');
    $this->putJson('/api/settings', ['period_start_day' => 1, 'locale' => null])->assertUnprocessable();
});

it('/api/me menyertakan locale pengguna', function () {
    $this->actingAs(userIn('en'))->getJson('/api/me')->assertOk()->assertJsonPath('locale', 'en');
});

it('pendaftaran menerima locale, menolak yang tak dikenal, dan menyemai data awal dalam bahasa itu', function () {
    Mail::fake();
    $payload = ['name' => 'Rina', 'email' => 'rina@example.test', 'password' => 'rahasia123', 'password_confirmation' => 'rahasia123'];
    $this->postJson('/api/register', $payload + ['period_start_day' => 1, 'locale' => 'fr'])->assertUnprocessable()->assertJsonValidationErrors('locale');

    $this->postJson('/api/register', $payload + ['locale' => 'id'])->assertStatus(202);
    $user = User::where('email', 'rina@example.test')->firstOrFail();
    expect($user->settings->locale)->toBe('id')
        ->and(Category::where('user_id', $user->id)->pluck('name'))->toContain('Makan')
        ->and(Pocket::where('user_id', $user->id)->pluck('name'))->toContain('Dompet Utama');
    Mail::assertSent(VerificationCode::class, fn ($m) => str_contains($m->envelope()->subject, 'Kantong Ajaib') && $m->locale === 'id');
});

it('pendaftaran tanpa locale memakai bahasa permintaan (default en) untuk data awal', function () {
    Mail::fake();
    $payload = ['name' => 'Rina', 'email' => 'rina@example.test', 'password' => 'rahasia123', 'password_confirmation' => 'rahasia123'];
    $this->postJson('/api/register', $payload)->assertStatus(202);
    $user = User::where('email', 'rina@example.test')->firstOrFail();
    expect($user->settings->locale)->toBe('en')
        ->and(Category::where('user_id', $user->id)->pluck('name'))->toContain('Food')
        ->and(Pocket::where('user_id', $user->id)->pluck('name'))->toContain('Main Wallet');
});

it('Accept-Language dipakai untuk tamu dengan cadangan en', function () {
    $msg = fn (?string $h) => $this->withHeaders($h ? ['Accept-Language' => $h] : [])->postJson('/api/login', ['email' => 'x@example.test', 'password' => 'salah'])->json('message');
    $en = $msg('en-US,en;q=0.9');
    $id = $msg('id-ID,id;q=0.9,en;q=0.5');

    expect($msg('fr-FR'))->toBe($en)->and($msg(null))->toBe($en)
        ->and($id)->not->toBe($en)
        ->and($en)->toBe(__('errors.auth.invalid_credentials', [], 'en'))
        ->and($id)->toBe(__('errors.auth.invalid_credentials', [], 'id'));
});

it('pesan galat diterjemahkan sesuai locale pengguna, bukan Accept-Language', function () {
    foreach (['en' => ['Allotment total', 'Food'], 'id' => ['Total jatah', 'Makan']] as $locale => [$prefix, $cat]) {
        $user = userIn($locale);
        $this->actingAs($user);
        fundMain($user, '100000.00');
        $meals = makeNeed('Item', '20000', $cat);
        $a = $this->postJson('/api/allotments', ['source' => 'blank'])->json('allotment');
        $this->postJson("/api/allotments/{$a['id']}/items", ['need_id' => $meals, 'tokens' => 8])->assertOk();
        $this->withHeader('Accept-Language', 'en')->postJson("/api/allotments/{$a['id']}/approve")->assertUnprocessable()
            ->assertJsonPath('code', 'allotment.exceeds_main_balance')
            ->assertJson(fn ($j) => $j->where('message', fn ($m) => str_starts_with($m, $prefix))->etc());
    }
});

it('email dirender per bahasa', function () {
    $en = (new VerificationCode('123456', 10, 'en'))->render();
    $id = (new VerificationCode('123456', 10, 'id'))->render();
    expect($en)->toContain('Your email verification code')->and($en)->toContain('123456')
        ->and($id)->toContain('Kode verifikasi email')->and($id)->not->toContain('Your email');

    $n = (new NotificationMail('Judul', 'Isi', 'http://x.test/a', 'id'))->render();
    expect($n)->toContain('Buka di Kantong Ajaib')->and((new NotificationMail('T', 'B', 'http://x.test/a', 'en'))->render())->toContain('Open in Kantong Ajaib');

    $items = [['line' => 'Satu', 'url' => 'http://x.test/a']];
    expect((new DailySummary($items, 'id'))->render())->toContain('Ringkasan')
        ->and((new DailySummary($items, 'en'))->render())->toContain('summary');
    expect((new DailySummary($items, 'en'))->envelope()->subject)->toBe('Daily summary (1)')
        ->and((new DailySummary($items, 'id'))->envelope()->subject)->toBe(__('mail.summary.subject', ['count' => 1], 'id'));
});

it('email reset kata sandi memakai bahasa pengguna', function () {
    $mail = fn (string $l) => (new ResetPassword('tok'))->toMail(userIn($l));
    $en = $mail('en');
    $id = $mail('id');
    expect($en->subject)->toBe(__('mail.reset.subject', [], 'en'))
        ->and($id->subject)->toBe(__('mail.reset.subject', [], 'id'))
        ->and($en->subject)->not->toBe($id->subject);
});

it('potret lama dengan note terbaca lewat note_key dan potret baru menyimpan kunci', function () {
    $old = SnapshotVocab::modernize(['unpaid_token_bills' => [['need_id' => 3, 'note' => 'belum dibayar saat periode ditutup']]]);
    expect($old['unpaid_token_bills'][0]['note_key'])->toBe(SnapshotVocab::UNPAID_NOTE_KEY);
});

it('kolom label notifikasi sudah dihapus dari basis data', function () {
    expect(Schema::hasColumn('notification_groups', 'label'))->toBeFalse()
        ->and(Schema::hasColumn('notification_types', 'label'))->toBeFalse()
        ->and(Schema::hasColumn('notification_types', 'description'))->toBeFalse()
        ->and(Schema::hasColumn('user_settings', 'locale'))->toBeTrue();
});
