<?php

use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;

/*
 * R11: cross-account data isolation sweep.
 * - Every api route with an ID parameter must be registered in ID_ROUTES (or EXEMPT with a reason); a new route forces a decision.
 * - Account A calls each route with an ID owned by account B: must be 404, the response identical to a nonexistent ID
 *   (does not leak existence), and the database is unchanged.
 * - A foreign ID in the body is rejected (404/422) with no effect.
 * - Guests get 401 on all protected routes.
 */

/** Rute terbuka (tanpa login). */
const OPEN_ROUTES = ['GET api/health', 'POST api/login', 'POST api/register', 'POST api/verify-email', 'POST api/verify-email/resend', 'POST api/forgot-password', 'POST api/reset-password'];

/** ID routes covered by the sweep; the key is "METHOD uri". Value: B's resource key for each parameter. */
const ID_ROUTES = [
    'POST api/notifications/{id}/read' => ['id' => 'notification'],
    'PUT api/categories/{id}' => ['id' => 'category'],
    'POST api/categories/{id}/archive' => ['id' => 'category'],
    'POST api/categories/{id}/restore' => ['id' => 'category'],
    'PUT api/needs/{id}' => ['id' => 'need'],
    'POST api/needs/{id}/archive' => ['id' => 'need'],
    'POST api/needs/{id}/restore' => ['id' => 'need'],
    'GET api/pockets/{id}/logs' => ['id' => 'pocket'],
    'PUT api/pockets/{id}' => ['id' => 'pocket'],
    'POST api/pockets/{id}/archive' => ['id' => 'pocket'],
    'POST api/pockets/{id}/restore' => ['id' => 'pocket'],
    'POST api/pockets/{id}/withdraw' => ['id' => 'leftover'],
    'DELETE api/allotments/{id}' => ['id' => 'allotment'],
    'POST api/allotments/{id}/items' => ['id' => 'allotment'],
    'PUT api/allotments/{id}/items/{itemId}' => ['id' => 'allotment', 'itemId' => 'allotment_item'],
    'DELETE api/allotments/{id}/items/{itemId}' => ['id' => 'allotment', 'itemId' => 'allotment_item'],
    'POST api/allotments/{id}/approve' => ['id' => 'allotment'],
    'POST api/allotments/{id}/template' => ['id' => 'allotment'],
    'GET api/transactions/{id}' => ['id' => 'transaction'],
    'POST api/transactions/{id}/reverse' => ['id' => 'transaction'],
    'PUT api/bills/{needId}/due' => ['needId' => 'bill'],
    'GET api/period/closings/{id}' => ['id' => 'closing'],
    'GET api/period/closings/{id}/csv' => ['id' => 'closing'],
    'GET api/log/{id}' => ['id' => 'log'],
];

/** Exceptions (ID routes that need not 404 for another account) with reasons. Empty: none. */
const EXEMPT = [];

const MISSING_ID = 999999999;

/** A "valid enough" body so validation is not the reason for rejection; the IDs in it belong to B. */
function sweepBody(array $b): array
{
    return [
        'name' => 'Ubah', 'kind' => 'expense', 'amount' => '1000', 'tokens' => 2, 'paid' => '1000', 'type' => 'flexible',
        'token_value' => '10000', 'category_id' => $b['category'], 'need_id' => $b['need'], 'pocket_id' => $b['pocket'],
        'due_on' => now()->toDateString(), 'source' => 'blank', 'note' => 'uji',
    ];
}

/** Account B's world: one example of each user-owned resource. */
function seedOwnerB(User $b): array
{
    test()->actingAs($b);
    [$main, $leftover, $need] = allotmentReady($b);
    $category = collect(test()->getJson('/api/categories')->json())->firstWhere('kind', 'expense')['id'];
    $pocket = test()->postJson('/api/pockets', ['name' => 'Rahasia-B'])->assertCreated()->json('id');
    addBalance($b, $pocket, '50000.00');
    $bill = makeBill('Kos-B', '20', '1500000');
    $tx = test()->postJson('/api/transactions', ['type' => 'income', 'amount' => '10000', 'category_id' => collect(test()->getJson('/api/categories')->json())->firstWhere('kind', 'income')['id']])->assertCreated()->json('id');
    $allotment = DB::table('allotments')->where('user_id', $b->id)->value('id');
    $item = DB::table('allotment_items')->where('allotment_id', $allotment)->value('id');
    $log = DB::table('pocket_logs')->where('user_id', $b->id)->value('id');
    $closing = DB::table('period_closings')->insertGetId([
        'user_id' => $b->id, 'period' => '2020-01', 'allotment_id' => $allotment, 'closed_at' => now(), 'created_at' => now(), 'updated_at' => now(),
        'summary' => json_encode(['period' => '2020-01', 'income' => '0.00', 'spending_total' => '0.00']),
    ]);
    $notification = DB::table('notifications')->insertGetId([
        'user_id' => $b->id, 'type_key' => 'uji', 'dedupe_key' => 'uji-b', 'title' => 'Rahasia-B', 'body' => 'Rahasia-B',
        'mode' => 'app', 'important' => false, 'created_at' => now(), 'updated_at' => now(),
    ]);

    return [
        'main' => $main, 'leftover' => $leftover, 'need' => $need, 'category' => $category, 'pocket' => $pocket, 'bill' => $bill,
        'transaction' => $tx, 'allotment' => $allotment, 'allotment_item' => $item, 'log' => $log, 'closing' => $closing,
        'notification' => $notification,
    ];
}

/** Snapshot of all data tables (excluding session/cache/token tables), to prove there is no effect. */
function dataSnapshot(): array
{
    $skip = ['migrations', 'sessions', 'cache', 'cache_locks', 'jobs', 'job_batches', 'failed_jobs', 'personal_access_tokens', 'password_reset_tokens'];
    $snap = [];
    $tables = DB::getDriverName() === 'sqlite'
        ? DB::select("select name from sqlite_master where type = 'table'")
        : DB::select("select table_name as name from information_schema.tables where table_schema = ? and table_type = 'BASE TABLE'", [DB::getDatabaseName()]);
    foreach ($tables as $t) {
        if (! in_array($t->name, $skip, true) && ! str_starts_with($t->name, 'sqlite_')) {
            $snap[$t->name] = DB::table($t->name)->get()->map(fn ($r) => (array) $r)->all();
        }
    }

    return $snap;
}

/** Rute api terdaftar, kunci "METHOD uri" => Route. */
function apiRoutes(): array
{
    $out = [];
    foreach (Route::getRoutes()->getRoutes() as $route) {
        if (! str_starts_with($route->uri(), 'api/')) {
            continue;
        }
        foreach (array_diff($route->methods(), ['HEAD', 'OPTIONS']) as $method) {
            $out[$method.' '.$route->uri()] = $route;
        }
    }

    return $out;
}

function fillUri(string $uri, array $ids): string
{
    return '/'.preg_replace_callback('/\{(\w+)\}/', fn ($m) => $ids[$m[1]], $uri);
}

beforeEach(function () {
    $this->a = User::factory()->create(['email' => 'a@isolasi.test']);
    $this->b = User::factory()->create(['email' => 'b@isolasi.test']);
});

it('menolak rute ber-ID yang belum terdaftar di sapuan isolasi', function () {
    $idRoutes = array_keys(array_filter(apiRoutes(), fn ($r) => str_contains($r->uri(), '{')));
    $covered = array_merge(array_keys(ID_ROUTES), array_keys(EXEMPT));

    expect(array_values(array_diff($idRoutes, $covered)))->toBe([], 'Rute ber-ID baru harus masuk ID_ROUTES (atau EXEMPT dengan alasan) di IsolationSweepTest')
        ->and(array_values(array_diff($covered, $idRoutes)))->toBe([], 'Entri sapuan tanpa rute yang sesuai (rute dihapus/diubah)');
});

it('akun A mendapat 404 identik untuk ID milik B di setiap rute ber-ID, tanpa efek pada data', function () {
    $ids = seedOwnerB($this->b);
    $this->actingAs($this->a);
    $body = sweepBody($ids);
    $before = dataSnapshot();
    $failures = [];

    foreach (ID_ROUTES as $key => $params) {
        [$method, $uri] = explode(' ', $key, 2);
        $foreign = fillUri($uri, array_map(fn ($res) => $ids[$res], $params));
        $missing = fillUri($uri, array_map(fn () => MISSING_ID, $params));

        $withBody = in_array($method, ['POST', 'PUT', 'DELETE'], true) ? $body : [];
        $res = $this->json($method, $foreign, $withBody);
        $ref = $this->json($method, $missing, $withBody);

        if ($res->getStatusCode() !== 404) {
            $failures[] = "$key => {$res->getStatusCode()} (harus 404)";
        } elseif ($res->getContent() !== $ref->getContent()) {
            $failures[] = "$key => jawaban berbeda dari ID yang tidak ada (membocorkan keberadaan)";
        } elseif (str_contains($res->getContent(), 'Rahasia-B') || str_contains($res->getContent(), 'Kos-B')) {
            $failures[] = "$key => memuat data B";
        }
    }

    expect($failures)->toBe([])->and(dataSnapshot())->toBe($before);
});

it('ID milik B di body ditolak (404/422) tanpa efek, dan jawabannya sama dengan ID yang tidak ada', function () {
    $ids = seedOwnerB($this->b);
    $this->actingAs($this->a);
    $draft = $this->postJson('/api/allotments', ['source' => 'blank'])->assertCreated()->json('allotment.id');
    $ownNeed = makeNeed('Milik A', '10000');
    $ownPocket = $this->postJson('/api/pockets', ['name' => 'Tabungan A'])->assertCreated()->json('id');
    $ownCategory = collect($this->getJson('/api/categories')->json())->firstWhere('kind', 'expense')['id'];
    $ownMain = collect($this->getJson('/api/pockets')->json())->firstWhere('kind', 'main')['id'];
    $ownLeftover = collect($this->getJson('/api/pockets')->json())->firstWhere('kind', 'leftover')['id'];

    // Each case takes an ID (B's or nonexistent) and returns [method, url, body].
    $cases = [
        'transfer from' => fn ($x) => ['POST', '/api/transfers', ['from_pocket_id' => $x['pocket'], 'to_pocket_id' => $ownPocket, 'amount' => '1000']],
        'transfer to' => fn ($x) => ['POST', '/api/transfers', ['from_pocket_id' => $ownMain, 'to_pocket_id' => $x['pocket'], 'amount' => '1000']],
        'withdraw category' => fn ($x) => ['POST', "/api/pockets/$ownLeftover/withdraw", ['category_id' => $x['category'], 'amount' => '1000']],
        'loan repay' => fn ($x) => ['POST', '/api/loans/repay', ['pocket_id' => $x['pocket'], 'amount' => '1000']],
        'tx token need' => fn ($x) => ['POST', '/api/transactions', ['type' => 'token', 'need_id' => $x['need'], 'tokens' => 1, 'paid' => '10000']],
        'tx preview need' => fn ($x) => ['POST', '/api/transactions/preview', ['type' => 'token', 'need_id' => $x['need'], 'tokens' => 1, 'paid' => '10000']],
        'tx expense category' => fn ($x) => ['POST', '/api/transactions', ['type' => 'expense', 'amount' => '1000', 'category_id' => $x['category']]],
        'tx income category' => fn ($x) => ['POST', '/api/transactions', ['type' => 'income', 'amount' => '1000', 'category_id' => $x['category']]],
        'tx bill need' => fn ($x) => ['POST', '/api/transactions', ['type' => 'expense', 'amount' => '1000', 'need_id' => $x['bill']]],
        'tx transfer from' => fn ($x) => ['POST', '/api/transactions', ['type' => 'transfer', 'amount' => '1000', 'from_pocket_id' => $x['pocket'], 'to_pocket_id' => $ownPocket]],
        'tx transfer to' => fn ($x) => ['POST', '/api/transactions', ['type' => 'transfer', 'amount' => '1000', 'from_pocket_id' => $ownMain, 'to_pocket_id' => $x['pocket']]],
        'tx cover source' => fn ($x) => ['POST', '/api/transactions', ['type' => 'expense', 'amount' => '9000000', 'category_id' => $ownCategory, 'sources' => [['pocket_id' => $x['pocket'], 'amount' => '9000000']]]],
        'need category (create)' => fn ($x) => ['POST', '/api/needs', needPayload(['name' => 'Baru', 'category_id' => $x['category'], 'type' => 'flexible', 'pay_method' => null, 'due_day' => null])],
        'need category (update)' => fn ($x) => ['PUT', "/api/needs/$ownNeed", needPayload(['name' => 'Ubah', 'category_id' => $x['category'], 'type' => 'flexible', 'pay_method' => null, 'due_day' => null])],
        'allotment item need' => fn ($x) => ['POST', "/api/allotments/$draft/items", ['need_id' => $x['need'], 'tokens' => 1]],
        'allotment item pocket' => fn ($x) => ['POST', "/api/allotments/$draft/items", ['pocket_id' => $x['pocket'], 'amount' => '1000']],
        'period split pocket' => fn ($x) => ['POST', '/api/period/close', ['main_split' => [['pocket_id' => $x['pocket'], 'amount' => '1000']]]],
        'log filter pocket' => fn ($x) => ['GET', '/api/log?pocket_id='.$x['pocket'], []],
        'tx filter need' => fn ($x) => ['GET', '/api/transactions?page=1&need_id='.$x['need'], []],
    ];
    $missing = array_fill_keys(['pocket', 'category', 'need', 'bill'], MISSING_ID);
    $before = dataSnapshot();
    $failures = [];

    foreach ($cases as $label => $make) {
        [$method, $url, $payload] = $make($ids);
        [, $refUrl, $refPayload] = $make($missing);
        $res = $this->json($method, $url, $payload);
        $ref = $this->json($method, $refUrl, $refPayload);

        if (! in_array($res->getStatusCode(), [404, 422], true)) {
            $failures[] = "$label => {$res->getStatusCode()} (harus 404/422)";
        } elseif ($res->getStatusCode() !== $ref->getStatusCode() || $res->json('code') !== $ref->json('code') || $res->json('errors') !== $ref->json('errors')) {
            $failures[] = "$label => jawaban berbeda dari ID yang tidak ada";
        } elseif (str_contains($res->getContent(), 'Rahasia-B') || str_contains($res->getContent(), 'Kos-B')) {
            $failures[] = "$label => memuat data B";
        }
    }

    expect($failures)->toBe([])->and(dataSnapshot())->toBe($before);
});

it('tamu mendapat 401 di semua rute terlindungi', function () {
    $failures = [];
    foreach (apiRoutes() as $key => $route) {
        if (in_array($key, OPEN_ROUTES, true)) {
            continue;
        }
        $uri = '/'.preg_replace('/\{\w+\}/', '1', $route->uri());
        $status = $this->json(explode(' ', $key)[0], $uri)->getStatusCode();
        if ($status !== 401) {
            $failures[] = "$key => $status (harus 401)";
        }
    }

    expect($failures)->toBe([]);
});
