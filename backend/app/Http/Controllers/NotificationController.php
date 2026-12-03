<?php

namespace App\Http\Controllers;

use App\Models\Notification;
use App\Services\Notifications\NotificationEngine;
use App\Services\Notifications\NotificationText;
use App\Support\Errors\ApiException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class NotificationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user()->load('settings');
        NotificationEngine::evaluate($user);

        $rows = Notification::where('user_id', $user->id)->orderByDesc('id')->limit(100)->get();

        return response()->json([
            'unread' => Notification::where('user_id', $user->id)->whereNull('read_at')->count(),
            'items' => $rows,
        ]);
    }

    public function read(Request $request, int $id): JsonResponse
    {
        $n = Notification::where('user_id', $request->user()->id)->findOrFail($id);
        $n->update(['read_at' => $n->read_at ?? now()]);

        return response()->json($n);
    }

    public function readAll(Request $request): JsonResponse
    {
        Notification::where('user_id', $request->user()->id)->whereNull('read_at')->update(['read_at' => now()]);

        return response()->json(['ok' => true]);
    }

    public function prefs(Request $request): JsonResponse
    {
        $user = $request->user()->load('settings');
        $cfg = NotificationEngine::config($user);
        $own = DB::table('notification_prefs')->where('user_id', $user->id)->get()->groupBy('scope')->map(fn ($g) => $g->keyBy('key'));

        $groups = DB::table('notification_groups')->orderBy('sort_order')->get()->map(fn ($g) => [
            'key' => $g->key,
            'label' => NotificationText::label('group', $g->key) ?? $g->label,
            'mode' => $own['group'][$g->key]->mode ?? $g->default_mode,
            'types' => collect($cfg)->filter(fn ($c) => $c['type']->group_key === $g->key)->map(fn ($c) => [
                'key' => $c['type']->key,
                'label' => NotificationText::label('type', $c['type']->key, 'label') ?? $c['type']->label,
                'description' => NotificationText::label('type', $c['type']->key, 'description') ?? $c['type']->description,
                'mode' => $c['mode'],
                'custom_mode' => $own['type'][$c['type']->key]->mode ?? null,
                'important' => $c['important'],
                'send_hour' => $own['type'][$c['type']->key]->send_hour ?? null,
                'percent' => $c['percent'],
                'has_percent' => $c['type']->default_percent !== null,
            ])->values(),
        ]);

        return response()->json(['groups' => $groups]);
    }

    public function updatePrefs(Request $request): JsonResponse
    {
        $uid = $request->user()->id;
        $data = $request->validate([
            'groups' => ['sometimes', 'array'],
            'groups.*.mode' => ['required', Rule::in(['off', 'app', 'email'])],
            'types' => ['sometimes', 'array'],
            'types.*.mode' => ['nullable', Rule::in(['off', 'app', 'email'])],
            'types.*.important' => ['nullable', 'boolean'],
            'types.*.send_hour' => ['nullable', 'integer', 'between:0,23'],
            'types.*.percent' => ['nullable', 'integer', 'between:1,100'],
        ]);

        DB::transaction(function () use ($uid, $data) {
            foreach ($data['groups'] ?? [] as $key => $v) {
                if (! DB::table('notification_groups')->where('key', $key)->exists()) {
                    throw new ApiException(422, 'notification.unknown_group');
                }
                $this->store($uid, 'group', $key, ['mode' => $v['mode']]);
            }
            foreach ($data['types'] ?? [] as $key => $v) {
                if (! DB::table('notification_types')->where('key', $key)->exists()) {
                    throw new ApiException(422, 'notification.unknown_type');
                }
                $this->store($uid, 'type', $key, array_intersect_key($v, array_flip(['mode', 'important', 'send_hour', 'percent'])));
            }
        });

        return $this->prefs($request);
    }

    private function store(int $uid, string $scope, string $key, array $values): void
    {
        $row = DB::table('notification_prefs')->where(['user_id' => $uid, 'scope' => $scope, 'key' => $key])->first();
        if ($row) {
            DB::table('notification_prefs')->where('id', $row->id)->update($values + ['updated_at' => now()]);
        } else {
            DB::table('notification_prefs')->insert(['user_id' => $uid, 'scope' => $scope, 'key' => $key, 'created_at' => now(), 'updated_at' => now()] + $values);
        }
    }
}
