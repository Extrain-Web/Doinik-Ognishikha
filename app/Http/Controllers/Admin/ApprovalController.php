<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Post;
use App\Models\User;
use App\Support\Bangla;
use App\Support\NewsHtml;
use App\Support\PostDesk;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/** The super admin's desk: news from admins and reporters waiting to be published. */
class ApprovalController extends Controller
{
    private const LABELS = [
        'title' => 'শিরোনাম', 'kicker' => 'উপ-শিরোনাম', 'excerpt' => 'সারসংক্ষেপ', 'body' => 'বিস্তারিত', 'image' => 'ছবি',
        'caption' => 'ক্যাপশন', 'video_url' => 'ভিডিও', 'category_id' => 'ক্যাটাগরি', 'division' => 'বিভাগ', 'district' => 'জেলা',
        'tags' => 'ট্যাগ', 'reporter_id' => 'রিপোর্টার', 'author' => 'লেখক', 'is_lead' => 'লিড নিউজ', 'in_slider' => 'স্লাইডার',
        'is_breaking' => 'ব্রেকিং', 'meta_title' => 'মেটা শিরোনাম', 'meta_description' => 'মেটা বিবরণ',
    ];

    public function index(): Response
    {
        return Inertia::render('Admin/Approvals', [
            'posts' => Post::waiting()->with('category', 'writer', 'revisionWriter', 'reporter')->orderBy('submitted_at')->get()
                ->map(fn ($p) => $this->row($p)),
        ]);
    }

    public function show(int $id): Response|RedirectResponse
    {
        $post = Post::with('category', 'writer', 'revisionWriter', 'reporter')->findOrFail($id);
        if ($gone = $this->notWaiting($post)) {
            return $gone;
        }

        // The story as it will be after approval
        $edit = $post->revision_status === 'pending';
        $view = clone $post;
        $changed = [];
        if ($edit) {
            foreach (self::LABELS as $field => $label) {
                if (array_key_exists($field, $post->revision) && $post->revision[$field] != $post->$field) {
                    $changed[] = $label;
                }
            }
            $view->fill($post->revision);
            $view->setRelation('category', Category::find($view->category_id) ?? $post->category);
            $view->setRelation('reporter', $view->reporter_id ? User::find($view->reporter_id) : null);
        }

        return Inertia::render('Admin/Approval', ['post' => [
            ...$this->row($post),
            'title' => $view->title,
            'kicker' => $view->kicker,
            'excerpt' => $view->excerpt,
            'body' => NewsHtml::blocks($view->body),
            'image' => $view->photo(),
            'caption' => $view->caption,
            'video_url' => $view->video_url,
            'tags' => $view->tags ?? [],
            'category' => $view->category->label,
            'district' => $view->district,
            'author' => $view->byline(),
            'flags' => array_values(array_filter([$view->is_lead ? 'লিড নিউজ' : null, $view->in_slider ? 'স্লাইডার' : null, $view->is_breaking ? 'ব্রেকিং' : null])),
            'planned' => ! $edit && $post->published_at?->isFuture() ? Bangla::dateTime($post->published_at) : null,
            'changed' => $changed,
            'old' => $edit ? ['title' => $post->title, 'body' => NewsHtml::blocks($post->body)] : null,
            'stamp' => $this->stamp($post),
        ]]);
    }

    public function approve(Request $request, int $id): RedirectResponse
    {
        $post = Post::findOrFail($id);
        if ($stop = $this->notWaiting($post) ?? $this->changed($request, $post)) {
            return $stop;
        }
        PostDesk::approve($post, $request->user());

        return redirect()->route('admin.approvals')->with('success', 'অনুমোদন হয়েছে। '.PostDesk::message($post));
    }

    public function reject(Request $request, int $id): RedirectResponse
    {
        $data = $request->validate(['note' => ['required', 'string', 'max:1000']], ['note.required' => 'কেন ফেরত দিচ্ছেন লিখুন, লেখক দেখতে পাবেন।']);
        $post = Post::findOrFail($id);
        if ($stop = $this->notWaiting($post) ?? $this->changed($request, $post)) {
            return $stop;
        }
        PostDesk::reject($post, $request->user(), $data['note']);

        return redirect()->route('admin.approvals')->with('success', 'খবরটি কারণসহ লেখকের কাছে ফেরত গেছে।');
    }

    private function notWaiting(Post $post): ?RedirectResponse
    {
        return $post->status === 'pending' || $post->revision_status === 'pending' ? null
            : redirect()->route('admin.approvals')->with('error', 'এই খবরটি আর অনুমোদনের অপেক্ষায় নেই।');
    }

    /** The writer may have changed the story after it was opened here: never approve a text nobody read. */
    private function changed(Request $request, Post $post): ?RedirectResponse
    {
        return $request->input('stamp') === $this->stamp($post) ? null
            : redirect()->route('admin.approvals.show', $post->id)->with('error', 'লেখক এইমাত্র খবরটি বদলেছেন। নতুন লেখাটা দেখে আবার সিদ্ধান্ত দিন।');
    }

    private function stamp(Post $post): string
    {
        return md5(json_encode([$post->only(Post::CONTENT), $post->revision, $post->published_at]));
    }

    private function row(Post $post): array
    {
        $edit = $post->revision_status === 'pending';
        $writer = $edit ? $post->revisionWriter : $post->writer;

        return [
            'id' => $post->id,
            'title' => $edit ? ($post->revision['title'] ?? $post->title) : $post->title,
            'image' => $post->photo(),
            'category' => $post->category->label,
            'writer' => $writer?->name,
            'role' => $writer?->roleLabel(),
            'reporter' => $post->reporter?->name,
            'edit' => $edit,
            'time' => $post->submitted_at ? Bangla::ago($post->submitted_at) : '',
        ];
    }
}
