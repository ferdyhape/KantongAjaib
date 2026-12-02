<?php

use App\Models\Notification;
use App\Models\User;
use App\Services\NotificationEngine;
use App\Services\NotificationMailer;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Mail;

afterEach(fn () => Carbon::setTestNow());

it('membuat notifikasi token habis sekali per periode dan menandainya terbaca', function () {
    Carbon::setTestNow('2027-01-10 09:00:00');
    $user = User::factory()->create();
    $this->actingAs($user);
    [, , $makan] = jatahSiap($user, '1000000.00', 2);
    $this->postJson('/api/transactions', ['type' => 'token', 'need_id' => $makan, 'tokens' => 2, 'paid' => '30000'])->assertCreated();

    $res = $this->getJson('/api/notifications')->assertOk()->json();
    $types = collect($res['items'])->pluck('type_key');
    expect($types)->toContain('token_habis')->and($res['unread'])->toBeGreaterThan(0);

    $again = $this->getJson('/api/notifications')->json();
    expect(collect($again['items'])->where('type_key', 'token_habis'))->toHaveCount(1);

    $this->postJson('/api/notifications/read-all')->assertOk();
    expect($this->getJson('/api/notifications')->json('unread'))->toBe(0);
});

it('memberi pengingat jatuh tempo H-3 dan tidak mengulang di hari yang sama', function () {
    Carbon::setTestNow('2027-01-17 09:00:00');
    $user = User::factory()->create();
    $this->actingAs($user);
    tagihan('Kos', '20', '1500000');

    NotificationEngine::evaluate($user->fresh());
    NotificationEngine::evaluate($user->fresh());
    expect(Notification::where('type_key', 'jatuh_tempo')->count())->toBe(1);
});

it('menghormati pengaturan mati per jenis dan per grup', function () {
    Carbon::setTestNow('2027-01-17 09:00:00');
    $user = User::factory()->create();
    $this->actingAs($user);
    tagihan('Kos', '20', '1500000');
    $this->putJson('/api/notification-prefs', ['groups' => ['biaya_tetap' => ['mode' => 'mati']]])->assertOk();

    NotificationEngine::evaluate($user->fresh());
    expect(Notification::where('type_key', 'jatuh_tempo')->count())->toBe(0);

    $this->putJson('/api/notification-prefs', ['types' => ['jatuh_tempo' => ['mode' => 'app']]])->assertOk();
    NotificationEngine::evaluate($user->fresh());
    expect(Notification::where('type_key', 'jatuh_tempo')->count())->toBe(1);
});

it('mengirim email penting langsung dan sisanya ringkasan, hanya jika timezone terisi', function () {
    Mail::fake();
    Carbon::setTestNow('2027-01-17 02:00:00'); // 09:00 WIB
    $user = User::factory()->create();
    $this->actingAs($user);
    $user->settings()->create(['notification_email' => 'a@example.test', 'default_send_hour' => 9]);
    tagihan('Kos', '20', '1500000');

    NotificationEngine::evaluate($user->fresh());
    expect(NotificationMailer::send($user->fresh()))->toBe(0);

    $user->settings()->update(['timezone' => 'Asia/Jakarta']);
    expect(NotificationMailer::send($user->fresh()))->toBe(1)
        ->and(NotificationMailer::send($user->fresh()))->toBe(0);
});
