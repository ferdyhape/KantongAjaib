<?php

use App\Mail\VerificationCode;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Symfony\Component\HttpFoundation\StreamedResponse;

/** Payload pendaftaran valid. */
function registrationPayload(array $over = []): array
{
    return $over + ['name' => 'Rina', 'email' => 'rina@example.test', 'password' => 'rahasia123', 'password_confirmation' => 'rahasia123'];
}

/** OTP code from the sent verification email (Mail::fake must be active). */
function sentCode(): string
{
    Mail::assertSent(VerificationCode::class);
    $code = null;
    Mail::assertSent(VerificationCode::class, function (VerificationCode $m) use (&$code) {
        $code = $m->code;

        return true;
    });

    return $code;
}

function needPayload(array $over = []): array
{
    return array_merge([
        'name' => 'Listrik', 'category_id' => null, 'token_value' => '50000',
        'type' => 'fixed', 'pay_method' => 'token', 'due_day' => 20,
    ], $over);
}

/** Fills the Main Wallet via the opening-balance log; returns [main id, remainder id]. */
function fundMain(User $user, string $amount = '500000.00'): array
{
    $pockets = collect(test()->getJson('/api/pockets')->json());
    $main = $pockets->firstWhere('kind', 'main')['id'];
    $leftover = $pockets->firstWhere('kind', 'leftover')['id'];
    DB::table('pocket_logs')->insert([
        'user_id' => $user->id, 'event' => 'opening_balance', 'to_pocket_id' => $main, 'reason' => 'uji',
        'amount' => $amount, 'period' => '2026-12', 'occurred_at' => now(), 'created_at' => now(),
    ]);

    return [$main, $leftover];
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

/** Compares data with the golden fixture; rewrites it if missing or UPDATE_GOLDEN=1. */
function assertGolden(string $name, array $actual): void
{
    $file = __DIR__.'/Fixtures/golden/'.$name.'.json';
    $json = json_encode($actual, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)."\n";
    if (! file_exists($file) || getenv('UPDATE_GOLDEN')) {
        @mkdir(dirname($file), 0777, true);
        file_put_contents($file, $json);
    }
    if (DB::getDriverName() === 'sqlite') {
        expect($json)->toBe(file_get_contents($file));

        return;
    }
    // MySQL: JSON columns reorder keys and auto-increment ids are not reset between tests.
    $encode = fn (array $d) => json_encode(canonicalizeGolden($d), JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    expect($encode($actual))->toBe($encode(json_decode(file_get_contents($file), true)));
}

/** Sorts associative keys and renumbers *id values per field class by order of appearance (ids only; numeric values untouched). */
function canonicalizeGolden(array $data): array
{
    $maps = [];
    $walk = function ($node, string $class) use (&$walk, &$maps) {
        if (! is_array($node)) {
            return $node;
        }
        if (! array_is_list($node)) {
            ksort($node);
        }
        $out = [];
        foreach ($node as $k => $v) {
            $key = is_string($k) ? preg_replace('/(?<=\/)\d+/', '#', $k) : $k;
            $sub = $class.'/'.(is_int($k) ? '*' : $key);
            if (is_int($v) && is_string($k) && preg_match('/(^|_)id$/', $k)) {
                $maps[$sub][$v] ??= count($maps[$sub] ?? []) + 1;
                $v = $maps[$sub][$v];
            } elseif (is_string($v) && is_string($k) && $k === 'reference' && preg_match('/^(\w+):(\d+)$/', $v, $m)) {
                $maps[$sub][$m[2]] ??= count($maps[$sub] ?? []) + 1;
                $v = $m[1].':'.$maps[$sub][$m[2]];
            } else {
                $v = $walk($v, $sub);
            }
            $out[$key] = $v;
        }

        return $out;
    };

    return $walk($data, '');
}

function pocketLogTriggerCount(): int
{
    return DB::getDriverName() === 'sqlite'
        ? DB::table('sqlite_master')->where('type', 'trigger')->whereIn('name', ['pocket_logs_no_update', 'pocket_logs_no_delete'])->count()
        : (int) DB::selectOne("select count(*) as c from information_schema.triggers where event_object_schema = ? and event_object_table = 'pocket_logs' and trigger_name in ('pocket_logs_no_update', 'pocket_logs_no_delete')", [DB::getDatabaseName()])->c;
}

/** Fetches many GET endpoints into one array of status + body (CSV as text). */
function fetchEndpoints(array $urls): array
{
    $out = [];
    foreach ($urls as $url) {
        $res = test()->getJson($url);
        $body = str_contains((string) $res->headers->get('content-type'), 'json')
            ? $res->json()
            : ($res->baseResponse instanceof StreamedResponse ? $res->streamedContent() : $res->getContent());
        $out[$url] = ['status' => $res->getStatusCode(), 'body' => $body];
    }

    return $out;
}

/** Sets up an account: funded Main Wallet, one Makan need of 20.000 with an approved allotment of $tokens tokens. */
function allotmentReady(User $user, string $main = '1000000.00', int $tokens = 5): array
{
    [$u, $leftover] = fundMain($user, $main);
    $meals = makeNeed('Makan harian', '20000');
    if ($tokens > 0) {
        $a = test()->postJson('/api/allotments', ['source' => 'blank'])->json('allotment');
        test()->postJson("/api/allotments/{$a['id']}/items", ['need_id' => $meals, 'tokens' => $tokens])->assertOk();
        test()->postJson("/api/allotments/{$a['id']}/approve")->assertOk();
    }

    return [$u, $leftover, $meals, needPocket($meals)];
}

function addBalance(User $user, int $pocketId, string $amount): void
{
    DB::table('pocket_logs')->insert([
        'user_id' => $user->id, 'event' => 'opening_balance', 'to_pocket_id' => $pocketId, 'reason' => 'uji',
        'amount' => $amount, 'period' => '2026-12', 'occurred_at' => now(), 'created_at' => now(),
    ]);
}

function makeBill(string $name, string $day, ?string $estimate, string $method = 'direct'): int
{
    $cat = collect(test()->getJson('/api/categories')->json())->firstWhere('name', 'Makan')['id'];
    $body = ['name' => $name, 'category_id' => $cat, 'token_value' => $estimate ?? '100000', 'type' => 'fixed', 'pay_method' => $method, 'due_day' => $day];
    if ($method === 'direct' && $estimate) {
        $body['estimate'] = $estimate;
    }

    return test()->postJson('/api/needs', $body)->assertCreated()->json('id');
}
