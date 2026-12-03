<?php

use App\Mail\KodeVerifikasi;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;

/** Payload pendaftaran valid. */
function daftar(array $over = []): array
{
    return $over + ['name' => 'Rina', 'email' => 'rina@example.test', 'password' => 'rahasia123', 'password_confirmation' => 'rahasia123'];
}

/** Kode OTP dari email verifikasi yang terkirim (Mail::fake harus aktif). */
function kodeTerkirim(): string
{
    Mail::assertSent(KodeVerifikasi::class);
    $kode = null;
    Mail::assertSent(KodeVerifikasi::class, function (KodeVerifikasi $m) use (&$kode) {
        $kode = $m->kode;

        return true;
    });

    return $kode;
}

function needPayload(array $over = []): array
{
    return array_merge([
        'name' => 'Listrik', 'category_id' => null, 'token_value' => '50000',
        'type' => 'fixed', 'pay_method' => 'token', 'due_day' => 20,
    ], $over);
}

/** Isi Dompet Utama lewat log saldo awal; mengembalikan [id utama, id sisa]. */
function fundUtama(User $user, string $amount = '500000.00'): array
{
    $pockets = collect(test()->getJson('/api/pockets')->json());
    $utama = $pockets->firstWhere('kind', 'main')['id'];
    $sisa = $pockets->firstWhere('kind', 'leftover')['id'];
    DB::table('pocket_logs')->insert([
        'user_id' => $user->id, 'event' => 'opening_balance', 'to_pocket_id' => $utama, 'reason' => 'uji',
        'amount' => $amount, 'period' => '2026-12', 'occurred_at' => now(), 'created_at' => now(),
    ]);

    return [$utama, $sisa];
}

function balanceOf(int $id): string
{
    return collect(test()->getJson('/api/pockets')->json())->firstWhere('id', $id)['balance'];
}

function makeNeed(string $name, string $value, string $category = 'Makan'): int
{
    $cat = collect(test()->getJson('/api/categories')->json())->firstWhere('name', $category)['id'];

    return test()->postJson('/api/needs', ['name' => $name, 'category_id' => $cat, 'token_value' => $value, 'type' => 'flexible'])->assertCreated()->json('id');
}

function needPocket(int $needId): int
{
    return collect(test()->getJson('/api/pockets')->json())->firstWhere('need_id', $needId)['id'];
}

/** Bandingkan data dengan fixture golden; tulis ulang bila belum ada atau UPDATE_GOLDEN=1. */
function assertGolden(string $name, array $actual): void
{
    $file = __DIR__.'/Fixtures/golden/'.$name.'.json';
    $json = json_encode($actual, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)."\n";
    if (! file_exists($file) || getenv('UPDATE_GOLDEN')) {
        @mkdir(dirname($file), 0777, true);
        file_put_contents($file, $json);
    }
    expect($json)->toBe(file_get_contents($file));
}

/** Ambil banyak endpoint GET menjadi satu larik status + isi (CSV sebagai teks). */
function fetchEndpoints(array $urls): array
{
    $out = [];
    foreach ($urls as $url) {
        $res = test()->getJson($url);
        $body = str_contains((string) $res->headers->get('content-type'), 'json')
            ? $res->json()
            : ($res->baseResponse instanceof \Symfony\Component\HttpFoundation\StreamedResponse ? $res->streamedContent() : $res->getContent());
        $out[$url] = ['status' => $res->getStatusCode(), 'body' => $body];
    }

    return $out;
}

/** Siapkan akun: Dompet Utama terisi, satu kebutuhan Makan 20.000 dengan jatah $tokens token yang sudah disetujui. */
function jatahSiap(User $user, string $utama = '1000000.00', int $tokens = 5): array
{
    [$u, $sisa] = fundUtama($user, $utama);
    $makan = makeNeed('Makan harian', '20000');
    if ($tokens > 0) {
        $a = test()->postJson('/api/allotments', ['source' => 'blank'])->json('allotment');
        test()->postJson("/api/allotments/{$a['id']}/items", ['need_id' => $makan, 'tokens' => $tokens])->assertOk();
        test()->postJson("/api/allotments/{$a['id']}/approve")->assertOk();
    }

    return [$u, $sisa, $makan, needPocket($makan)];
}

function addBalance(User $user, int $pocketId, string $amount): void
{
    DB::table('pocket_logs')->insert([
        'user_id' => $user->id, 'event' => 'opening_balance', 'to_pocket_id' => $pocketId, 'reason' => 'uji',
        'amount' => $amount, 'period' => '2026-12', 'occurred_at' => now(), 'created_at' => now(),
    ]);
}

function tagihan(string $name, string $day, ?string $estimate, string $method = 'direct'): int
{
    $cat = collect(test()->getJson('/api/categories')->json())->firstWhere('name', 'Makan')['id'];
    $body = ['name' => $name, 'category_id' => $cat, 'token_value' => $estimate ?? '100000', 'type' => 'fixed', 'pay_method' => $method, 'due_day' => $day];
    if ($method === 'direct' && $estimate) {
        $body['estimate'] = $estimate;
    }

    return test()->postJson('/api/needs', $body)->assertCreated()->json('id');
}
