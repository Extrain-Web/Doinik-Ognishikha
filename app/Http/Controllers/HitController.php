<?php

namespace App\Http\Controllers;

use App\Http\Middleware\AdminAuth;
use App\Models\Post;
use App\Models\Visit;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

/** Counts readers. Called by the page itself (tracker.js), so most robots are not counted. */
class HitController extends Controller
{
    private const BOTS = '/bot|crawl|spider|slurp|preview|facebookexternalhit|headless|lighthouse|curl|wget|python/i';

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'visitor' => ['required', 'string', 'regex:/^[a-f0-9]{32}$/'],
            'path' => ['required', 'string', 'max:200', 'starts_with:/'],
            'post' => ['nullable', 'integer'],
            'landing' => ['boolean'],
            'referrer' => ['nullable', 'string', 'max:500'],
        ]);

        // The newsroom's own visits do not count
        $agent = (string) $request->userAgent();
        if ($agent === '' || preg_match(self::BOTS, $agent) || AdminAuth::user($request)) {
            return response()->json(['id' => null]);
        }

        $post = empty($data['post']) ? null : Post::published()->find($data['post']);
        // Reloading the same story within half an hour is one view
        $again = $post && Visit::where('visitor', $data['visitor'])->where('post_id', $post->id)
            ->where('created_at', '>=', now()->subMinutes(30))->exists();

        $visit = Visit::create([
            'visitor' => $data['visitor'],
            'post_id' => $again ? null : $post?->id,
            'path' => $data['path'],
            'source' => ($data['landing'] ?? false) ? $this->source($data['referrer'] ?? '', $request) : null,
            'device' => $this->device($agent),
            'created_at' => now(),
        ]);
        if ($post && ! $again) {
            Post::whereKey($post->id)->toBase()->increment('views');
        }

        return response()->json(['id' => $visit->id]);
    }

    /** Reading time, sent when the reader leaves the page. */
    public function leave(Request $request, int $id): Response
    {
        $data = $request->validate([
            'visitor' => ['required', 'string', 'size:32'],
            'seconds' => ['required', 'integer', 'min:1', 'max:1800'],
        ]);
        Visit::whereKey($id)->where('visitor', $data['visitor'])->where('created_at', '>=', now()->subHours(12))
            ->where('seconds', '<', $data['seconds'])->update(['seconds' => $data['seconds']]);

        return response()->noContent();
    }

    private function source(string $referrer, Request $request): string
    {
        $host = strtolower((string) parse_url($referrer, PHP_URL_HOST));

        return match (true) {
            $host === '' || $host === $request->getHost() => 'direct',
            (bool) preg_match('/(^|\.)(facebook\.com|fb\.com|fb\.me|messenger\.com)$/', $host) => 'facebook',
            (bool) preg_match('/(^|\.)google\./', $host) => 'google',
            (bool) preg_match('/(^|\.)(youtube\.com|youtu\.be)$/', $host) => 'youtube',
            (bool) preg_match('/(^|\.)(whatsapp\.com|wa\.me)$/', $host) => 'whatsapp',
            default => 'other',
        };
    }

    private function device(string $agent): string
    {
        return match (true) {
            (bool) preg_match('/iPad|Tablet|Android(?!.*Mobile)/i', $agent) => 'tablet',
            (bool) preg_match('/Mobi|iPhone|Android/i', $agent) => 'mobile',
            default => 'desktop',
        };
    }
}
