<?php

use App\Models\User;
use App\Support\Errors\ApiErrorRenderer;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Route;
use Illuminate\Validation\ValidationException;

/** R10: setiap galat API berbentuk {message, code}; 422 memuat errors; produksi (APP_DEBUG=false) tidak membocorkan apa pun. */
beforeEach(function () {
    config(['app.debug' => false]);
    Route::middleware('api')->prefix('api/_t')->group(function () {
        Route::get('boom', fn () => throw new RuntimeException('SQLSTATE[HY000] select * from secrets where password = hunter2'));
        Route::get('forbidden', fn () => abort(403, 'rahasia internal'));
        Route::get('model', fn () => User::query()->findOrFail(987654));
        Route::get('expired', fn () => abort(419));
        Route::get('unavailable', fn () => abort(503, 'db host 10.0.0.5 down'));
        Route::post('invalid', fn () => throw ValidationException::withMessages(['name' => ['bad name']]));
        Route::get('limited', fn () => 'ok')->middleware('throttle:1,1');
    });
});

function expectUniform($response, int $status, string $code): array
{
    $response->assertStatus($status)->assertJsonPath('code', $code)->assertJsonStructure(['message', 'code']);
    $body = $response->json();
    expect($body['message'])->toBeString()->not->toBe('')->not->toBe($code);

    return $body;
}

function expectNoLeak($response): void
{
    $raw = $response->getContent();
    foreach (['hunter2', 'SQLSTATE', 'secrets', 'RuntimeException', 'trace', 'vendor', 'exception', '10.0.0.5', 'rahasia internal', 'kantong', 'Kantong-Ajaib'] as $needle) {
        expect(stripos($raw, $needle))->toBeFalse("bocor: {$needle}");
    }
}

it('401: belum masuk', function () {
    expectUniform($this->getJson('/api/me'), 401, 'auth.unauthenticated');
});

it('401 tanpa header JSON pada alamat api tetap JSON', function () {
    expectUniform($this->get('/api/me'), 401, 'auth.unauthenticated');
});

it('403: ditolak, teks internal tidak dikirim', function () {
    $r = $this->getJson('/api/_t/forbidden');
    expectUniform($r, 403, 'auth.forbidden');
    expectNoLeak($r);
});

it('403: izin tidak dimiliki memakai kode auth.forbidden', function () {
    $this->actingAs(User::factory()->create());
    expectUniform($this->getJson('/api/backup/csv'), 403, 'auth.forbidden');
});

it('404: rute tidak ada', function () {
    expectUniform($this->getJson('/api/tidak-ada'), 404, 'route.not_found');
});

it('404: model tidak ditemukan', function () {
    $r = $this->getJson('/api/_t/model');
    expectUniform($r, 404, 'resource.not_found');
    expectNoLeak($r);
});

it('405: metode salah', function () {
    expectUniform($this->postJson('/api/health'), 405, 'route.method_not_allowed');
});

it('419: sesi/CSRF kedaluwarsa', function () {
    expectUniform($this->getJson('/api/_t/expired'), 419, 'csrf.token_mismatch');
});

it('422: validasi memuat errors per kolom dan kode', function () {
    $body = expectUniform($this->postJson('/api/_t/invalid'), 422, 'validation.failed');
    expect($body['errors'])->toBe(['name' => ['bad name']]);
});

it('422: galat validasi bawaan Laravel dari endpoint nyata memakai kode dan teks terjemahan', function () {
    $body = expectUniform($this->withHeaders(['Accept-Language' => 'id'])->postJson('/api/login', []), 422, 'validation.failed');
    expect($body['errors']['email'][0])->toBe('email wajib diisi.');
});

it('429: throttle memuat retry_after dan header Retry-After', function () {
    $this->getJson('/api/_t/limited')->assertOk();
    $r = $this->getJson('/api/_t/limited');
    $body = expectUniform($r, 429, 'rate.too_many_requests');
    expect($body['retry_after'])->toBeInt()->toBeGreaterThan(0)->and($body['params']['seconds'])->toBe($body['retry_after']);
    $r->assertHeader('Retry-After');
});

it('500: galat tak terduga tanpa jejak, kelas, SQL, atau path', function () {
    $r = $this->getJson('/api/_t/boom');
    expectUniform($r, 500, 'server.error');
    expectNoLeak($r);
    expect(array_keys($r->json()))->toBe(['message', 'code']);
});

it('503 HttpException tidak membocorkan pesannya', function () {
    $r = $this->getJson('/api/_t/unavailable');
    expectUniform($r, 503, 'server.error');
    expectNoLeak($r);
});

it('teks mengikuti bahasa permintaan, termasuk pada rute yang tidak ada', function () {
    $this->withHeaders(['Accept-Language' => 'id'])->getJson('/api/tidak-ada')->assertJsonPath('message', 'Halaman atau alamat yang diminta tidak ditemukan.');
    $this->withHeaders(['Accept-Language' => 'en'])->getJson('/api/tidak-ada')->assertJsonPath('message', 'The requested page or endpoint was not found.');
});

it('APP_DEBUG=false adalah bawaan: config/app.php dan .env.example', function () {
    expect(file_get_contents(config_path('app.php')))->toContain("env('APP_DEBUG', false)");
    expect(preg_match('/^APP_DEBUG=(\S*)/m', file_get_contents(base_path('.env.example')), $m))->toBe(1)
        ->and($m[1])->toBe('false');
});

it('semua kode galat sistem ada di katalog id dan en', function () {
    foreach (['id', 'en'] as $locale) {
        $catalog = require base_path("lang/{$locale}/errors.php");
        foreach (ApiErrorRenderer::CODES as $code) {
            [$group, $key] = explode('.', $code);
            expect($catalog[$group][$key] ?? null)->toBeString("{$locale}: {$code}");
        }
    }
});

it('lang/id/validation.php punya kunci yang sama dengan lang/en/validation.php', function () {
    $keys = fn (string $l) => array_keys(Arr::dot(array_diff_key(require base_path("lang/{$l}/validation.php"), ['attributes' => 1, 'custom' => 1])));
    expect($keys('id'))->toEqualCanonicalizing($keys('en'));
});
