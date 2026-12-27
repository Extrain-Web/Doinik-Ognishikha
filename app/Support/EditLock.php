<?php

namespace App\Support;

use App\Models\Post;
use App\Models\User;
use Illuminate\Support\Facades\Cache;

/**
 * One person at a time edits a story. The open form renews the lock with its poll;
 * without that it ends by itself, so a crashed browser does not block the story.
 */
class EditLock
{
    // Browsers slow the timers of a hidden tab down to one a minute
    private const SECONDS = 150;

    /** Take or renew the lock. Returns the name of the other person who has it, or null. */
    public static function hold(Post $post, User $user): ?string
    {
        $mine = ['id' => $user->id, 'name' => $user->name];
        if (Cache::add(self::key($post), $mine, self::SECONDS)) {
            return null;
        }
        if ($other = self::other($post, $user)) {
            return $other;
        }
        Cache::put(self::key($post), $mine, self::SECONDS);

        return null;
    }

    /** Name of someone else who is editing the story now. */
    public static function other(Post $post, User $user): ?string
    {
        $holder = Cache::get(self::key($post));

        return $holder && $holder['id'] !== $user->id ? $holder['name'] : null;
    }

    public static function takeOver(Post $post, User $user): void
    {
        Cache::put(self::key($post), ['id' => $user->id, 'name' => $user->name], self::SECONDS);
    }

    public static function release(Post $post, User $user): void
    {
        if (! self::other($post, $user)) {
            Cache::forget(self::key($post));
        }
    }

    private static function key(Post $post): string
    {
        return 'post-editing:'.$post->id;
    }
}
