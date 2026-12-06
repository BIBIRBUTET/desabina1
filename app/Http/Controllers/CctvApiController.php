<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\Camera;
use App\Models\SystemSetting;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;

class CctvApiController extends Controller
{
    public function bootstrap(): JsonResponse
    {
        $cameras = Camera::orderBy('id')->get();
        $activities = ActivityLog::orderByDesc('id')->limit(50)->get();

        $cameraSettings = [];
        foreach ($cameras as $cam) {
            $cameraSettings[$cam->slug] = [
                'quality' => $cam->quality,
                'recordingMode' => $cam->recording_mode,
                'motionDetection' => (bool) $cam->motion_detection,
                'nightVision' => (bool) $cam->night_vision,
                'motionSensitivity' => (int) $cam->motion_sensitivity,
            ];
        }

        return response()->json([
            'authenticated' => Auth::check(),
            'user' => Auth::user() ? [
                'name' => Auth::user()->name,
                'email' => Auth::user()->email,
            ] : null,
            'csrfToken' => csrf_token(),
            'cameras' => $cameras->map(fn (Camera $c) => $c->toFrontendArray())->values(),
            'cameraSettings' => $cameraSettings,
            'activities' => $activities->map(fn (ActivityLog $a) => $a->toFrontendArray())->values(),
            'unreadCount' => ActivityLog::where('is_read', false)->count(),
            'settings' => [
                'recordingEnabled' => SystemSetting::getBool('recording_enabled', true),
                'notificationsEnabled' => SystemSetting::getBool('notifications_enabled', true),
            ],
        ]);
    }

    public function login(Request $request): JsonResponse
    {
        $data = $request->validate([
            'username' => ['required', 'string', 'max:120'],
            'password' => ['required', 'string', 'max:120'],
        ]);

        $input = trim($data['username']);
        $user = User::where('email', $input)
            ->orWhereRaw('LOWER(name) = ?', [strtolower($input)])
            ->first();

        if (! $user || ! Hash::check($data['password'], $user->password)) {
            return response()->json([
                'message' => 'Nama pengguna atau kata sandi salah. Gunakan Admin / cipetir123.',
            ], 422);
        }

        Auth::login($user, true);
        $request->session()->regenerate();

        return response()->json([
            'authenticated' => true,
            'user' => [
                'name' => $user->name,
                'email' => $user->email,
            ],
            'csrfToken' => csrf_token(),
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json([
            'authenticated' => false,
            'csrfToken' => csrf_token(),
        ]);
    }

    public function updateCamera(Request $request, string $slug): JsonResponse
    {
        $camera = Camera::where('slug', $slug)->firstOrFail();

        $validated = $request->validate([
            'name' => ['sometimes', 'string', 'max:120'],
            'location' => ['sometimes', 'string', 'max:180'],
            'sourceUrl' => ['sometimes', 'url', 'max:1000'],
            'quality' => ['sometimes', 'string', 'in:720p,1080p,4K'],
            'recordingMode' => ['sometimes', 'string', 'max:80'],
            'motionDetection' => ['sometimes', 'boolean'],
            'nightVision' => ['sometimes', 'boolean'],
            'motionSensitivity' => ['sometimes', 'integer', 'min:10', 'max:100'],
        ]);

        $urlChanged = isset($validated['sourceUrl']) && $validated['sourceUrl'] !== $camera->source_url;

        $camera->fill([
            'name' => $validated['name'] ?? $camera->name,
            'location' => $validated['location'] ?? $camera->location,
            'source_url' => $validated['sourceUrl'] ?? $camera->source_url,
            'quality' => $validated['quality'] ?? $camera->quality,
            'recording_mode' => $validated['recordingMode'] ?? $camera->recording_mode,
            'motion_detection' => $validated['motionDetection'] ?? $camera->motion_detection,
            'night_vision' => $validated['nightVision'] ?? $camera->night_vision,
            'motion_sensitivity' => $validated['motionSensitivity'] ?? $camera->motion_sensitivity,
        ])->save();

        if ($urlChanged) {
            DvrProxyController::resetCameraBuffer($camera->slug);
        }

        return response()->json([
            'camera' => $camera->toFrontendArray(),
            'urlChanged' => $urlChanged,
        ]);
    }

    public function toggleCamera(Request $request, string $slug): JsonResponse
    {
        $camera = Camera::where('slug', $slug)->firstOrFail();
        $forceOnline = $request->boolean('forceOnline', false);

        if ($forceOnline) {
            $camera->is_online = true;
            $camera->last_seen = 'Baru saja';
        } else {
            $camera->is_online = ! $camera->is_online;
            $camera->last_seen = $camera->is_online ? 'Baru saja' : now('Asia/Jakarta')->format('H:i') . ' WIB';
        }
        $camera->save();

        return response()->json([
            'camera' => $camera->toFrontendArray(),
        ]);
    }

    public function storeActivity(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'cameraSlug' => ['nullable', 'string', 'max:60'],
            'title' => ['required', 'string', 'max:255'],
            'snapshot' => ['nullable', 'string'],
        ]);

        $camera = isset($validated['cameraSlug'])
            ? Camera::where('slug', $validated['cameraSlug'])->first()
            : null;

        $cameraName = $camera ? $camera->name : 'Semua';

        $log = ActivityLog::create([
            'camera_id' => $camera?->id,
            'icon' => 'note',
            'title' => trim($validated['title']),
            'detail' => "{$cameraName} • Catatan Admin",
            'camera_name' => $cameraName,
            'type' => 'catatan',
            'color' => 'bg-[#15803D]/12 text-[#064E3B] dark:bg-[#15803D]/25 dark:text-emerald-300',
            'snapshot_data' => $validated['snapshot'] ?? null,
            'is_read' => false,
            'occurred_time' => now('Asia/Jakarta')->format('H:i'),
        ]);

        return response()->json([
            'activity' => $log->toFrontendArray(),
            'unreadCount' => ActivityLog::where('is_read', false)->count(),
        ], 201);
    }

    public function markActivitiesRead(): JsonResponse
    {
        ActivityLog::where('is_read', false)->update(['is_read' => true]);

        return response()->json([
            'unreadCount' => 0,
        ]);
    }

    public function updateSettings(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'recordingEnabled' => ['sometimes', 'boolean'],
            'notificationsEnabled' => ['sometimes', 'boolean'],
        ]);

        if (array_key_exists('recordingEnabled', $validated)) {
            SystemSetting::setBool('recording_enabled', (bool) $validated['recordingEnabled']);
        }
        if (array_key_exists('notificationsEnabled', $validated)) {
            SystemSetting::setBool('notifications_enabled', (bool) $validated['notificationsEnabled']);
        }

        return response()->json([
            'recordingEnabled' => SystemSetting::getBool('recording_enabled', true),
            'notificationsEnabled' => SystemSetting::getBool('notifications_enabled', true),
        ]);
    }
}
