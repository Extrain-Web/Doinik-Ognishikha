<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Post;
use App\Models\User;
use App\Support\Bangla;
use App\Support\EditLock;
use App\Support\News;
use App\Support\NewsHtml;
use App\Support\PostDesk;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Carbon;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

/** News list and editor. What happens to a saved story (publish, approval) is in PostDesk. */
class PostController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $filters = [
            'q' => trim($request->string('q')->toString()),
            'category' => (int) $request->query('category') ?: '',
            'status' => $request->string('status')->toString(),
            'reporter' => (int) $request->query('reporter') ?: '',
        ];

        $query = Post::for($user)
            ->when($filters['q'] !== '', fn ($q) => News::matching($q, $filters['q']))
            ->when($filters['category'], fn ($q, $id) => $q->inCategories([$id]))
            ->when($filters['reporter'], fn ($q, $id) => $q->where('reporter_id', $id));
        $counts = (clone $query)->toBase()->selectRaw('status, count(*) as n')->groupBy('status')->pluck('n', 'status');
        $posts = $query
            ->when($filters['status'] !== '', fn ($q) => $q->where('status', $filters['status']))
            ->with('category', 'reporter')
            ->orderByRaw('coalesce(published_at, created_at) desc')->orderByDesc('id')
            ->paginate(15)->withQueryString();

        [$lead, $breaking] = self::places();
        $labels = Category::pluck('label', 'id');

        return Inertia::render('Admin/Posts', [
            'posts' => $posts->through(fn ($p) => [
                'id' => $p->id, 'title' => $p->title, 'image' => $p->photo(), 'url' => $p->url(),
                'category' => $labels->only($p->categoryIds())->sortBy(fn ($l, $id) => $id !== $p->category_id)->implode(', '),
                'author' => $p->byline(), 'status' => $p->shownStatus(), 'revision' => $p->revision_status, 'views' => $p->views,
                'time' => Bangla::dateTime($p->published_at ?? $p->created_at), 'date' => Bangla::date($p->published_at ?? $p->created_at),
                'live' => $p->isLive(), 'lead' => $p->id === $lead, 'breaking' => in_array($p->id, $breaking, true),
                'demo' => $p->is_demo, 'can_delete' => PostDesk::canDelete($user, $p), 'editing' => EditLock::other($p, $user),
            ]),
            'counts' => $counts,
            'filters' => $filters,
            'categories' => self::categoryOptions(),
            'reporters' => $user->isReporter() ? [] : User::whereHas('bylines')->orderBy('name')->get(['id', 'name']),
            'demoCount' => $user->isSuper() ? Post::where('is_demo', true)->count() : 0,
        ]);
    }

    /** News card designs, with the newsroom's stories to put in them. */
    public function cards(Request $request): Response
    {
        $q = trim($request->string('q')->toString());
        $posts = Post::for($request->user())
            ->when($q !== '', fn ($query) => News::matching($query, $q))
            ->with('category')
            ->orderByRaw('coalesce(published_at, created_at) desc')->orderByDesc('id')
            ->paginate(8)->withQueryString();

        return Inertia::render('Admin/NewsCards', [
            'posts' => $posts->through(fn ($p) => [
                'id' => $p->id, 'title' => $p->title, 'image' => $p->photo(), 'category' => $p->category->label,
                'date' => Bangla::date($p->published_at ?? $p->created_at),
            ]),
            'q' => $q,
        ]);
    }

    public function create(Request $request): Response
    {
        return $this->form($request, null);
    }

    public function edit(Request $request, int $id): Response
    {
        return $this->form($request, $this->find($request, $id));
    }

    private function form(Request $request, ?Post $post): Response
    {
        $user = $request->user();
        // The writer goes on with the unapproved edit; the super admin sees the live text
        $revision = $post?->revision && ! $user->isSuper() ? $post->revision : [];
        $returned = $post && ($post->status === 'rejected' || $post->revision_status === 'rejected');

        // The super admin's switches show what is on the site now
        $places = [];
        if ($post?->isLive() && $user->isSuper()) {
            [$lead, $breaking] = self::places();
            $places = ['is_lead' => $post->id === $lead, 'is_breaking' => in_array($post->id, $breaking, true)];
        }

        return Inertia::render('Admin/PostForm', [
            'post' => $post ? [
                ...$post->only(Post::CONTENT),
                ...$places,
                ...$revision,
                'id' => $post->id,
                'url' => $post->url(),
                'status' => $post->shownStatus(),
                'approved' => $post->isApproved(),
                'views' => $post->views,
                'time' => Bangla::dateTime($post->published_at ?? $post->created_at),
                'publish_at' => $post->published_at?->format('Y-m-d\TH:i'),
                'revision_status' => $post->revision_status,
                'review_note' => $returned ? $post->review_note : null,
                'stamp' => $post->stamp(),
            ] : null,
            // Name of someone else who has the story open. The form polls this, which also keeps its own lock alive
            'editing' => $post ? EditLock::hold($post, $user) : null,
            'categories' => self::categoryOptions(),
            'reporters' => $user->isReporter() ? [] : User::where('role', 'reporter')
                ->where(fn ($q) => $q->where('active', true)->orWhere('id', $post?->reporter_id))
                ->orderBy('name')->get(['id', 'name', 'designation']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $post = PostDesk::save(new Post, $this->data($request), $request->user(), $this->action($request), $this->time($request));

        return redirect()->route('admin.posts.edit', $post->id)->with('success', PostDesk::message($post));
    }

    public function update(Request $request, int $id): RedirectResponse
    {
        $post = $this->find($request, $id);
        if ($name = EditLock::other($post, $request->user())) {
            throw ValidationException::withMessages(['title' => $name.' এখন এই খবরে কাজ করছেন, তাই সেভ হয়নি।']);
        }
        // Someone else saved after this form was opened: their text must not be lost
        if ($request->filled('stamp') && $request->input('stamp') !== $post->stamp()) {
            throw ValidationException::withMessages(['title' => 'আপনি খোলার পর খবরটি অন্য কেউ বদলেছেন, তাই সেভ হয়নি। নিজের লেখা কপি করে রেখে পাতাটা আবার খুলুন।']);
        }
        $post = PostDesk::save($post, $this->data($request), $request->user(), $this->action($request), $this->time($request));

        return back()->with('success', PostDesk::message($post));
    }

    /** Go on with a story that someone else has open: only the super admin may. */
    public function takeOver(Request $request, int $id): RedirectResponse
    {
        abort_unless($request->user()->isSuper(), 403);
        EditLock::takeOver($this->find($request, $id), $request->user());

        return back();
    }

    /** The form was closed. */
    public function release(Request $request, int $id): HttpResponse
    {
        EditLock::release($this->find($request, $id), $request->user());

        return response()->noContent();
    }

    /** Lead and breaking buttons of the list. */
    public function place(Request $request, int $id): RedirectResponse
    {
        $data = $request->validate(['place' => ['required', 'in:lead,breaking'], 'on' => ['required', 'boolean']]);
        $post = $this->find($request, $id);
        if (! $post->isLive()) {
            return back()->with('error', 'খবরটি আগে প্রকাশ করুন।');
        }
        $on = (bool) $data['on'];
        $post->mark('is_'.$data['place'], $on);

        return back()->with('success', match (true) {
            $data['place'] === 'lead' => $on ? 'এটাই এখন হোমপেজের বড় হেডিং।' : 'লিড থেকে সরানো হয়েছে। এখন সবচেয়ে নতুন খবর উপরে থাকবে।',
            default => $on ? 'ব্রেকিং লাইনে ২৪ ঘণ্টা চলবে।' : 'ব্রেকিং লাইন থেকে সরানো হয়েছে।',
        });
    }

    /** What is on the homepage now: the lead's id and the ids in the breaking line. */
    private static function places(): array
    {
        return [Post::lead()?->id, Post::breaking()->pluck('id')->all()];
    }

    /** Throw away an edit of a live story that was not approved. */
    public function discard(Request $request, int $id): RedirectResponse
    {
        $this->find($request, $id)->update(['revision' => null, 'revision_status' => null, 'revision_by' => null, 'review_note' => null]);

        return back()->with('success', 'এডিটটি বাতিল হয়েছে। সাইটের খবর আগের মতোই আছে।');
    }

    public function destroy(Request $request, int $id): RedirectResponse
    {
        $post = $this->find($request, $id);
        abort_unless(PostDesk::canDelete($request->user(), $post), 403);
        if (self::blocked($post, $request->user())) {
            return back()->with('error', EditLock::other($post, $request->user()).' এখন এই খবরে কাজ করছেন, তাই মোছা যায়নি।');
        }
        $post->delete();

        return redirect()->route('admin.posts')->with('success', 'খবরটি মুছে ফেলা হয়েছে।');
    }

    /** Publish or delete the ticked posts. */
    public function bulk(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'ids' => ['required', 'array', 'max:100'],
            'ids.*' => ['integer'],
            'action' => ['required', 'in:publish,delete'],
        ]);
        $user = $request->user();
        $done = 0;
        foreach (Post::for($user)->findMany($data['ids']) as $post) {
            if ($data['action'] === 'delete' && PostDesk::canDelete($user, $post) && ! self::blocked($post, $user)) {
                $post->delete();
                $done++;
            } elseif ($data['action'] === 'publish' && $user->isSuper() && ! $post->isLive() && $post->body !== '') {
                PostDesk::publishNow($post, $user);
                $done++;
            }
        }

        return back()->with($done ? 'success' : 'error', $done
            ? Bangla::digits($done).'টি খবর '.($data['action'] === 'delete' ? 'মুছে ফেলা হয়েছে।' : 'প্রকাশ হয়েছে।')
            : 'বাছাই করা খবরে এই কাজ করা যায়নি।');
    }

    /** Delete all sample news at once, when the newsroom starts. */
    public function clearDemo(): RedirectResponse
    {
        $count = Post::where('is_demo', true)->count();
        Post::where('is_demo', true)->delete();

        return redirect()->route('admin.posts')->with('success', Bangla::digits($count).'টি নমুনা খবর মুছে ফেলা হয়েছে।');
    }

    /** Open at someone else. The super admin may still delete it. */
    private static function blocked(Post $post, User $user): bool
    {
        return ! $user->isSuper() && EditLock::other($post, $user) !== null;
    }

    private function find(Request $request, int $id): Post
    {
        return Post::for($request->user())->findOrFail($id);
    }

    private function action(Request $request): string
    {
        return $request->validate(['action' => ['required', 'in:draft,publish']])['action'];
    }

    private function time(Request $request): ?Carbon
    {
        $value = $request->validate(['publish_at' => ['nullable', 'date']], ['date' => 'সঠিক সময় দিন।'])['publish_at'] ?? null;

        return $value ? Carbon::parse($value) : null;
    }

    private function data(Request $request): array
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:250'],
            'kicker' => ['nullable', 'string', 'max:100'],
            'excerpt' => ['nullable', 'string', 'max:600'],
            'body' => ['nullable', 'string', 'max:500000'],
            'image' => ['nullable', 'string', 'max:500', 'regex:#^(https?://|/(?!/))#'],
            'caption' => ['nullable', 'string', 'max:250'],
            'video_url' => ['nullable', 'url:http,https', 'max:300'],
            'category_id' => ['required', 'integer', 'exists:categories,id'],
            'more_categories' => ['array', 'max:30'],
            'more_categories.*' => ['integer'],
            'division' => ['nullable', 'string', 'max:40'],
            'district' => ['nullable', 'string', 'max:60'],
            'tags' => ['array', 'max:15'],
            'tags.*' => ['string', 'max:50'],
            'reporter_id' => ['nullable', 'integer', Rule::exists('users', 'id')->whereNot('role', 'super_admin')],
            'author' => ['nullable', 'string', 'max:100'],
            'is_lead' => ['boolean'],
            'in_slider' => ['boolean'],
            'is_breaking' => ['boolean'],
            'meta_title' => ['nullable', 'string', 'max:250'],
            'meta_description' => ['nullable', 'string', 'max:300'],
        ], [
            'title.required' => 'শিরোনাম লিখুন।',
            'category_id.*' => 'ক্যাটাগরি বাছাই করুন।',
            'video_url.url' => 'ভিডিওর পুরো লিংক দিন, https:// সহ।',
            'tags.max' => 'সর্বোচ্চ ১৫টি ট্যাগ দেওয়া যায়।',
            'max' => 'লেখাটা বেশি বড় হয়ে গেছে।',
        ]);

        $data += array_fill_keys(['kicker', 'excerpt', 'image', 'caption', 'video_url', 'division', 'district', 'reporter_id', 'author', 'meta_title', 'meta_description'], null)
            + array_fill_keys(['is_lead', 'in_slider', 'is_breaking'], false);
        $data['body'] = NewsHtml::clean($data['body'] ?? '');
        if ($request->input('action') === 'publish' && $data['body'] === '') {
            throw ValidationException::withMessages(['body' => 'বিস্তারিত খবর লিখুন।']);
        }
        $data['tags'] = array_values(array_unique(array_filter(array_map('trim', $data['tags'] ?? []))));
        // Without the main one, and without any deleted in the meantime
        $data['more_categories'] = Category::whereKey($data['more_categories'] ?? [])->whereKeyNot($data['category_id'])->orderBy('id')->pluck('id')->all();
        if (! $data['division']) {
            $data['district'] = null;
        }
        // A reporter's news is always under their own name
        if ($request->user()->isReporter()) {
            $data['reporter_id'] = $request->user()->id;
            $data['author'] = null;
        }

        return $data;
    }

    /** Main categories with their sub-categories under them. */
    public static function categoryOptions(): array
    {
        return Category::with('children')->whereNull('parent_id')->orderBy('position')->get()
            ->flatMap(fn ($c) => [
                ['id' => $c->id, 'label' => $c->label],
                ...$c->children->map(fn ($s) => ['id' => $s->id, 'label' => $c->label.' › '.$s->label]),
            ])->all();
    }
}
