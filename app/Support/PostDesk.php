<?php

namespace App\Support;

use App\Models\Notice;
use App\Models\Post;
use App\Models\User;
use Illuminate\Support\Carbon;
use Illuminate\Validation\ValidationException;

/**
 * The way of a story to the site.
 *
 * The super admin publishes directly. News from admins and reporters waits
 * (`pending`) until the super admin approves it. When they change a story that
 * is already approved, the new text is kept in `revision` and the site keeps
 * showing the old one until the change is approved.
 */
class PostDesk
{
    /** `$action`: draft, or publish (which asks for approval unless the super admin does it). */
    public static function save(Post $post, array $data, User $user, string $action, ?Carbon $time): Post
    {
        if (! $post->exists) {
            $post->user_id = $user->id;
        }

        if ($user->isSuper()) {
            if ($action === 'draft' && $post->revision_status === 'pending') {
                throw ValidationException::withMessages(['title' => 'এই খবরের একটা এডিট অনুমোদনের অপেক্ষায় আছে। আগে সেটার সিদ্ধান্ত দিন।']);
            }
            $post->fill($data);
            if ($action === 'draft') {
                $post->fill(['status' => 'draft', 'published_at' => $time])->save();
            } else {
                self::publish($post, $user, $time);
            }

            return $post;
        }

        if ($post->isApproved()) {
            // A change of approved news always asks for approval; there is no draft of it
            $post->update([
                'revision' => $data, 'revision_status' => 'pending', 'revision_by' => $user->id,
                'review_note' => null, 'submitted_at' => now(),
            ]);
            self::tellSuper($post, $user, 'প্রকাশিত খবরে এডিট');

            return $post;
        }

        $post->fill($data);
        $post->published_at = $time;
        $post->status = $action === 'draft' ? 'draft' : 'pending';
        if ($action === 'publish') {
            $post->fill(['submitted_at' => now(), 'review_note' => null]);
        }
        $post->save();
        if ($action === 'publish') {
            self::tellSuper($post, $user, 'নতুন খবর অনুমোদনের অপেক্ষায়');
        }

        return $post;
    }

    /** Approve a waiting story, or the waiting edit of an approved one. */
    public static function approve(Post $post, User $user): void
    {
        if ($post->isApproved()) {
            $writer = $post->revision_by;
            $post->fill($post->revision)
                ->fill(['revision' => null, 'revision_status' => null, 'revision_by' => null, 'review_note' => null, 'reviewed_by' => $user->id])
                ->save();
            self::tell([$writer], $post, $user, 'approved', 'আপনার এডিট অনুমোদন হয়েছে');

            return;
        }
        self::publish($post, $user, $post->published_at);
    }

    /** Publish at once, whatever time was planned. */
    public static function publishNow(Post $post, User $user): void
    {
        self::publish($post, $user, now());
    }

    public static function reject(Post $post, User $user, string $note): void
    {
        if ($post->isApproved()) {
            $post->update(['revision_status' => 'rejected', 'review_note' => $note, 'reviewed_by' => $user->id]);
            self::tell([$post->revision_by], $post, $user, 'rejected', 'আপনার এডিট ফেরত এসেছে', $note);

            return;
        }
        $post->update(['status' => 'rejected', 'review_note' => $note, 'reviewed_by' => $user->id]);
        self::tell([$post->user_id, $post->reporter_id], $post, $user, 'rejected', 'আপনার খবর ফেরত এসেছে', $note);
    }

    private static function publish(Post $post, User $user, ?Carbon $time): void
    {
        $waiting = $post->status === 'pending';
        // No time chosen: an approved story keeps its time, a new one is published now.
        // A time that passed while the story waited also means now.
        if (! $time) {
            $time = $post->isApproved() && $post->published_at?->isPast() ? $post->published_at : now();
        } elseif ($waiting && $time->isPast()) {
            $time = now();
        }

        $post->status = $time->isFuture() ? 'scheduled' : 'published';
        $post->published_at = $time;
        $post->reviewed_by = $user->id;
        if (! $post->revision_status) {
            $post->review_note = null;
        }
        $post->save();

        if ($waiting) {
            self::tell([$post->user_id, $post->reporter_id], $post, $user, 'approved',
                $post->status === 'scheduled' ? 'খবর অনুমোদন হয়েছে, নির্ধারিত সময়ে প্রকাশ হবে' : 'আপনার খবর প্রকাশ হয়েছে');
        }
    }

    /** Approved news can be deleted by the super admin only. */
    public static function canDelete(User $user, Post $post): bool
    {
        return $user->isSuper() || ! $post->isApproved();
    }

    /** What the form says after saving. */
    public static function message(Post $post): string
    {
        return match (true) {
            $post->revision_status === 'pending' => 'এডিট অনুমোদনের জন্য পাঠানো হয়েছে। অনুমোদনের আগ পর্যন্ত সাইটে আগের লেখাই থাকবে।',
            $post->status === 'pending' => 'খবরটি অনুমোদনের জন্য পাঠানো হয়েছে।',
            $post->status === 'scheduled' => 'খবরটি '.Bangla::dateTime($post->published_at).' সময়ে নিজে থেকে প্রকাশ হবে।',
            $post->status === 'published' => 'খবরটি প্রকাশ হয়েছে।',
            default => 'খসড়া সেভ হয়েছে।',
        };
    }

    private static function tellSuper(Post $post, User $from, string $title): void
    {
        $super = User::superAdmin();
        $url = '/admin/approvals/'.$post->id;
        // One open notification per story is enough
        Notice::where('user_id', $super->id)->where('url', $url)->whereNull('read_at')->delete();
        Notice::create(['user_id' => $super->id, 'type' => 'submitted', 'title' => $title, 'text' => $from->name.': '.$post->title, 'url' => $url]);
    }

    /** Notify the writer, and the reporter whose byline it has. */
    private static function tell(array $people, Post $post, User $from, string $type, string $title, ?string $note = null): void
    {
        foreach (collect($people)->filter()->unique()->reject(fn ($id) => $id === $from->id) as $id) {
            Notice::create([
                'user_id' => $id,
                'type' => $type,
                'title' => $title,
                'text' => mb_substr($post->title.($note ? ' • কারণ: '.$note : ''), 0, 480),
                'url' => '/admin/posts/'.$post->id.'/edit',
            ]);
        }
    }
}
