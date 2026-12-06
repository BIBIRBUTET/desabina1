<?php

namespace App\Http\Controllers;

use App\Models\Camera;
use App\Models\SystemSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Http;
use Symfony\Component\HttpFoundation\StreamedResponse;

class DvrProxyController extends Controller
{
    private const MAX_BUFFER_SEC = 600;

    private static function camDir(string $slug): string
    {
        $dir = storage_path('app/cctv-dvr/' . preg_replace('/[^a-zA-Z0-9_-]/', '', $slug));
        if (! is_dir($dir)) {
            mkdir($dir, 0775, true);
        }
        return $dir;
    }

    private static function loadManifest(string $slug): array
    {
        $path = self::camDir($slug) . DIRECTORY_SEPARATOR . 'manifest.json';
        if (! is_file($path)) {
            return ['segments' => [], 'seen' => []];
        }
        $data = json_decode((string) file_get_contents($path), true);
        if (! is_array($data)) {
            return ['segments' => [], 'seen' => []];
        }
        return [
            'segments' => $data['segments'] ?? [],
            'seen' => $data['seen'] ?? [],
        ];
    }

    private static function saveManifest(string $slug, array $manifest): void
    {
        $path = self::camDir($slug) . DIRECTORY_SEPARATOR . 'manifest.json';
        file_put_contents($path, json_encode($manifest));
    }

    public static function resetCameraBuffer(string $slug): void
    {
        $dir = self::camDir($slug);
        if (is_dir($dir)) {
            File::cleanDirectory($dir);
        }
    }

    private static function resolveUrl(string $baseUrl, string $relative): string
    {
        if (preg_match('/^https?:\/\//i', $relative)) {
            return $relative;
        }
        $parsed = parse_url($baseUrl);
        $scheme = $parsed['scheme'] ?? 'https';
        $host = $parsed['host'] ?? '';
        $port = isset($parsed['port']) ? ':' . $parsed['port'] : '';
        if (str_starts_with($relative, '/')) {
            return "{$scheme}://{$host}{$port}{$relative}";
        }
        $basePath = $parsed['path'] ?? '/';
        $dir = substr($basePath, 0, (int) strrpos($basePath, '/') + 1);
        return "{$scheme}://{$host}{$port}{$dir}{$relative}";
    }

    public function status(): JsonResponse
    {
        $cameras = Camera::orderBy('id')->get();
        $out = [];

        foreach ($cameras as $cam) {
            $manifest = self::loadManifest($cam->slug);
            $segments = $manifest['segments'];
            $totalSec = 0.0;
            foreach ($segments as $seg) {
                $totalSec += (float) ($seg['duration'] ?? 0);
            }
            $first = $segments[0] ?? null;
            $last = count($segments) > 0 ? $segments[count($segments) - 1] : null;

            $out[$cam->slug] = [
                'durationSec' => (int) round($totalSec),
                'maxSec' => self::MAX_BUFFER_SEC,
                'segmentCount' => count($segments),
                'startTime' => $first['timestamp'] ?? null,
                'endTime' => $last ? ((int) $last['timestamp'] + (int) round(((float) $last['duration']) * 1000)) : null,
            ];
        }

        return response()->json($out);
    }

    public function config(Request $request): JsonResponse
    {
        if ($request->has('recordingEnabled')) {
            SystemSetting::setBool('recording_enabled', (bool) $request->boolean('recordingEnabled'));
        }
        if ($request->filled('camId') && $request->filled('url')) {
            $cam = Camera::where('slug', $request->string('camId'))->first();
            if ($cam) {
                $cam->source_url = (string) $request->string('url');
                $cam->save();
                self::resetCameraBuffer($cam->slug);
            }
        }
        return response()->json(['ok' => true]);
    }

    public function livePlaylist(string $slug): Response
    {
        $camera = Camera::where('slug', $slug)->first();
        if (! $camera || ! $camera->source_url) {
            return response('Camera not found', 404);
        }

        try {
            $upstream = Http::withoutVerifying()->timeout(8)->get($camera->source_url);
            if (! $upstream->successful()) {
                return response('Upstream stream unavailable', 502);
            }
        } catch (\Throwable) {
            return response('Upstream stream error', 502);
        }

        $body = $upstream->body();
        $lines = preg_split('/\r?\n/', $body) ?: [];
        $rewritten = [];
        $lastDuration = 4.0;
        $newSegmentsToRecord = [];

        foreach ($lines as $line) {
            $trimmed = trim($line);
            if ($trimmed === '') {
                $rewritten[] = $line;
                continue;
            }
            if (str_starts_with($trimmed, '#EXTINF:')) {
                if (preg_match('/#EXTINF:([0-9.]+)/', $trimmed, $m)) {
                    $lastDuration = (float) $m[1];
                }
                $rewritten[] = $line;
                continue;
            }
            if (str_starts_with($trimmed, '#')) {
                $rewritten[] = $line;
                continue;
            }

            $absUrl = self::resolveUrl($camera->source_url, $trimmed);
            $rewritten[] = "/cctv-dvr/{$slug}/asset?u=" . urlencode($absUrl) . "&d=" . urlencode((string) $lastDuration);
            if (preg_match('/\.ts(\?|$)/i', $absUrl)) {
                $newSegmentsToRecord[] = ['url' => $absUrl, 'duration' => $lastDuration];
            }
        }

        return response(implode("\n", $rewritten), 200, [
            'Content-Type' => 'application/vnd.apple.mpegurl',
            'Cache-Control' => 'no-store',
        ]);
    }

    public function proxyAsset(Request $request, string $slug): Response
    {
        $url = (string) $request->query('u', '');
        $duration = (float) $request->query('d', 4.0);
        if (! preg_match('/^https?:\/\//i', $url)) {
            return response('Invalid URL', 400);
        }

        try {
            $upstream = Http::withoutVerifying()->timeout(10)->get($url);
            if (! $upstream->successful()) {
                return response('Asset fetch failed', 502);
            }
        } catch (\Throwable) {
            return response('Asset error', 502);
        }

        $bytes = $upstream->body();
        $contentType = $upstream->header('Content-Type') ?: 'application/octet-stream';

        // If nested m3u8 playlist, rewrite its URLs too
        if (str_contains(strtolower($url), '.m3u8') || str_contains(strtolower($contentType), 'mpegurl')) {
            $lines = preg_split('/\r?\n/', $bytes) ?: [];
            $rewritten = [];
            $segDur = 4.0;
            foreach ($lines as $line) {
                $trimmed = trim($line);
                if ($trimmed === '' || str_starts_with($trimmed, '#')) {
                    if (preg_match('/#EXTINF:([0-9.]+)/', $trimmed, $m)) {
                        $segDur = (float) $m[1];
                    }
                    $rewritten[] = $line;
                    continue;
                }
                $absUrl = self::resolveUrl($url, $trimmed);
                $rewritten[] = "/cctv-dvr/{$slug}/asset?u=" . urlencode($absUrl) . "&d=" . urlencode((string) $segDur);
            }
            return response(implode("\n", $rewritten), 200, [
                'Content-Type' => 'application/vnd.apple.mpegurl',
                'Cache-Control' => 'no-store',
            ]);
        }

        // Record .ts segment into rolling 10-minute DVR buffer if recording is enabled
        if (SystemSetting::getBool('recording_enabled', true) && strlen($bytes) > 1024) {
            $this->recordSegment($slug, $url, $duration > 0 ? $duration : 4.0, $bytes);
        }

        return response($bytes, 200, [
            'Content-Type' => 'video/mp2t',
            'Cache-Control' => 'no-store',
        ]);
    }

    private function recordSegment(string $slug, string $url, float $duration, string $bytes): void
    {
        $manifest = self::loadManifest($slug);
        // Hash isi video (bukan URL) karena stream HLS ring-buffer memakai ulang nama 0.ts..6.ts
        $hash = md5($bytes);
        if (in_array($hash, $manifest['seen'], true)) {
            return;
        }

        $dir = self::camDir($slug);
        $filename = 'seg-' . (int) (microtime(true) * 1000) . '-' . substr($hash, 0, 6) . '.ts';
        file_put_contents($dir . DIRECTORY_SEPARATOR . $filename, $bytes);

        $manifest['segments'][] = [
            'file' => $filename,
            'duration' => $duration,
            'timestamp' => (int) round(microtime(true) * 1000),
        ];
        $manifest['seen'][] = $hash;
        if (count($manifest['seen']) > 400) {
            $manifest['seen'] = array_slice($manifest['seen'], -250);
        }

        $totalSec = array_sum(array_map(fn ($s) => (float) ($s['duration'] ?? 0), $manifest['segments']));
        while ($totalSec > self::MAX_BUFFER_SEC && count($manifest['segments']) > 1) {
            $oldest = array_shift($manifest['segments']);
            $totalSec -= (float) ($oldest['duration'] ?? 0);
            $oldPath = $dir . DIRECTORY_SEPARATOR . $oldest['file'];
            if (is_file($oldPath)) {
                @unlink($oldPath);
            }
        }

        self::saveManifest($slug, $manifest);
    }

    public function vodPlaylist(string $slug): Response
    {
        $manifest = self::loadManifest($slug);
        $segments = $manifest['segments'];
        $maxDur = 6;
        foreach ($segments as $s) {
            $maxDur = max($maxDur, (int) ceil((float) ($s['duration'] ?? 4)));
        }

        $lines = [
            '#EXTM3U',
            '#EXT-X-VERSION:3',
            '#EXT-X-PLAYLIST-TYPE:VOD',
            "#EXT-X-TARGETDURATION:{$maxDur}",
            '#EXT-X-MEDIA-SEQUENCE:0',
        ];
        foreach ($segments as $s) {
            $dur = number_format((float) ($s['duration'] ?? 4), 3, '.', '');
            $lines[] = "#EXTINF:{$dur},";
            $lines[] = "/cctv-dvr/{$slug}/seg/{$s['file']}";
        }
        $lines[] = '#EXT-X-ENDLIST';

        return response(implode("\n", $lines), 200, [
            'Content-Type' => 'application/vnd.apple.mpegurl',
            'Cache-Control' => 'no-store',
        ]);
    }

    public function serveSegment(string $slug, string $file): Response
    {
        $safe = basename($file);
        $path = self::camDir($slug) . DIRECTORY_SEPARATOR . $safe;
        if (! is_file($path)) {
            return response('Segment not found', 404);
        }
        return response((string) file_get_contents($path), 200, [
            'Content-Type' => 'video/mp2t',
            'Cache-Control' => 'public, max-age=60',
        ]);
    }

    public function download(string $slug): StreamedResponse|Response
    {
        $manifest = self::loadManifest($slug);
        $segments = $manifest['segments'];
        if (count($segments) === 0) {
            return response('Belum ada rekaman tersimpan', 404);
        }

        $dir = self::camDir($slug);
        return response()->streamDownload(function () use ($dir, $segments) {
            foreach ($segments as $seg) {
                $path = $dir . DIRECTORY_SEPARATOR . basename($seg['file']);
                if (is_file($path)) {
                    readfile($path);
                }
            }
        }, "rekaman-{$slug}.ts", [
            'Content-Type' => 'video/mp2t',
        ]);
    }
}
