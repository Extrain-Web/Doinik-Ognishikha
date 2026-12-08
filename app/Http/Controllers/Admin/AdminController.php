<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ContactMessage;
use App\Support\AdminDemo;
use App\Support\Bangla;
use App\Support\DemoContent;
use App\Support\EpaperDateline;
use App\Support\SiteSettings;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Admin panel pages. Lists and numbers come from demo data for now; forms
 * answer with a "demo mode" notice instead of saving (see demoSave).
 * Contact messages are real (contact_messages table).
 */
class AdminController extends Controller
{
    public const AD_SLOTS = [
        'home_hero' => ['হোম: ডানে উপরে (স্লাইডারের জায়গা)', 'হোমপেজ'],
        'home_top' => ['হোম: উপরের ব্যানার', 'হোমপেজ'],
        'home_sidebar' => ['হোম: জাতীয় সেকশনের পাশে', 'হোমপেজ'],
        'home_sidebar_2' => ['হোম: আন্তর্জাতিক সেকশনের পাশে', 'হোমপেজ'],
        'home_middle' => ['হোম: মাঝের ব্যানার', 'হোমপেজ'],
        'home_sports' => ['হোম: খেলা সেকশন', 'হোমপেজ'],
        'home_entertainment' => ['হোম: বিনোদন সেকশন', 'হোমপেজ'],
        'article_sidebar_top' => ['খবর: ডানে উপরে', 'খবরের পাতা'],
        'article_sidebar_bottom' => ['খবর: ডানে নিচে', 'খবরের পাতা'],
        'article_left' => ['খবর: বামে লম্বা', 'খবরের পাতা'],
        'article_inline' => ['খবর: লেখার মাঝে', 'খবরের পাতা'],
        'category_inline' => ['ক্যাটাগরি: তালিকার মাঝে', 'ক্যাটাগরি'],
        'category_sidebar' => ['ক্যাটাগরি: ডানে উপরে', 'ক্যাটাগরি'],
        'list_sidebar' => ['সার্চ ও আর্কাইভ: ডানে', 'অন্যান্য'],
    ];

    public function dashboard(): Response
    {
        $posts = AdminDemo::posts();
        $month = AdminDemo::summary(30);
        $daily = AdminDemo::daily(30);
        $today = end($daily);
        $yesterday = $daily[count($daily) - 2];

        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'visitors_today' => $today['visitors'],
                'visitors_today_change' => round(($today['visitors'] - $yesterday['visitors']) / $yesterday['visitors'] * 100, 1),
                'views_today' => $today['views'],
                'views_today_change' => round(($today['views'] - $yesterday['views']) / $yesterday['views'] * 100, 1),
                'online' => AdminDemo::online(),
                'posts_today' => 23,
                'posts_total' => count($posts),
                'messages_unread' => ContactMessage::whereNull('read_at')->count(),
            ],
            'month' => $month,
            'daily' => $daily,
            'topPosts' => array_slice($posts, 0, 6),
            'recentPosts' => collect($posts)->shuffle(7)->take(5)->values(),
            'categories' => array_slice(AdminDemo::categories(), 0, 6),
            'messages' => ContactMessage::latest()->take(4)->get()->map(fn ($m) => [
                'id' => $m->id, 'name' => $m->name, 'subject' => $m->subject, 'read' => (bool) $m->read_at,
                'time' => Bangla::dateTime($m->created_at),
            ]),
            'checks' => [
                ['label' => 'আজকের ই-পেপার', 'ok' => true, 'note' => 'অটো তৈরি হয়েছে'],
                ['label' => 'চালু বিজ্ঞাপন', 'ok' => true, 'note' => Bangla::digits((string) count($this->adSlots(true))).'টি জায়গায়'],
                ['label' => 'সোশ্যাল লিংক', 'ok' => false, 'note' => 'এখনো যোগ করা হয়নি'],
            ],
        ]);
    }

    public function analytics(Request $request): Response
    {
        $days = in_array((int) $request->query('days'), [7, 30, 90], true) ? (int) $request->query('days') : 30;
        $posts = AdminDemo::posts();

        return Inertia::render('Admin/Analytics', [
            'days' => $days,
            'summary' => AdminDemo::summary($days),
            'daily' => AdminDemo::daily($days),
            'hourly' => AdminDemo::hourly(),
            'online' => AdminDemo::online(),
            'posts' => array_slice($posts, 0, 15),
            'lowPosts' => array_slice(array_reverse($posts), 0, 5),
            'categories' => AdminDemo::categories(),
            'sources' => AdminDemo::sources(),
            'devices' => AdminDemo::devices(),
            'locations' => AdminDemo::locations(),
        ]);
    }

    public function posts(Request $request): Response
    {
        $q = trim((string) $request->query('q'));
        $category = (string) $request->query('category');
        $status = (string) $request->query('status');

        $posts = collect(AdminDemo::posts())
            ->when($q !== '', fn ($c) => $c->filter(fn ($p) => mb_stripos($p['title'], $q) !== false))
            ->when($category !== '', fn ($c) => $c->where('category', $category))
            ->when($status !== '', fn ($c) => $c->where('status', $status))
            ->sortByDesc('id')
            ->values();

        return Inertia::render('Admin/Posts', [
            'posts' => $posts,
            'filters' => compact('q', 'category', 'status'),
            'categories' => array_values(DemoContent::mainCategories()),
        ]);
    }

    public function postForm(?int $id = null): Response
    {
        $post = $id ? collect(AdminDemo::posts())->firstWhere('id', $id) : null;
        abort_if($id && ! $post, 404);

        return Inertia::render('Admin/PostForm', [
            'post' => $post ? [...$post, 'body' => DemoContent::body($id)] : null,
            'categories' => array_values(DemoContent::mainCategories()),
        ]);
    }

    public function breaking(): Response
    {
        return Inertia::render('Admin/Breaking', [
            'items' => collect(AdminDemo::posts())->take(5)->map(fn ($p, $i) => [
                'id' => $i + 1, 'text' => $p['title'], 'active' => $i < 3, 'until' => $i < 3 ? 'আজ রাত ১২টা' : 'শেষ',
            ]),
        ]);
    }

    public function categories(): Response
    {
        $views = collect(AdminDemo::categories())->keyBy('label');

        return Inertia::render('Admin/Categories', [
            'categories' => collect(DemoContent::CATEGORIES)->except('jobs')->map(fn ($c, $slug) => [
                'slug' => $slug,
                'label' => $c['label'],
                'parent' => isset($c['parent']) ? DemoContent::CATEGORIES[$c['parent']]['label'] : null,
                'posts' => $views[$c['label']]['posts'] ?? 0,
                'views' => $views[$c['label']]['views'] ?? 0,
                'menu' => collect(config('site.menu'))->contains(fn ($m) => str_ends_with($m['url'] ?? '', "/$slug")),
            ])->values(),
        ]);
    }

    public function tags(): Response
    {
        return Inertia::render('Admin/Tags', [
            'trending' => DemoContent::home()['trending'] ?? [],
            'tags' => collect(['নির্বাচন', 'বাজেট', 'ডেঙ্গু', 'শীত', 'ক্রিকেট', 'স্বর্ণের দাম', 'বিদ্যুৎ', 'রপ্তানি', 'শিক্ষা', 'বন্যা', 'মেট্রোরেল', 'রেমিট্যান্স', 'ফুটবল', 'চাকরি', 'আবহাওয়া'])
                ->map(fn ($t, $i) => ['name' => $t, 'posts' => 6 + ($i * 7) % 31]),
        ]);
    }

    public function epaper(): Response
    {
        $date = now()->startOfDay();

        return Inertia::render('Admin/Epaper', [
            'mode' => 'auto',
            'date' => $date->toDateString(),
            'dateLabel' => Bangla::longDate($date),
            'pages' => $pages = DemoContent::epaper($date),
            'dateline' => EpaperDateline::for($date, count($pages)),
            'editions' => collect(range(0, 6))->map(fn ($d) => [
                'date' => now()->subDays($d)->toDateString(),
                'label' => Bangla::longDate(now()->subDays($d)),
                'pages' => 8,
                'type' => 'অটো',
            ]),
        ]);
    }

    public function ads(): Response
    {
        return Inertia::render('Admin/Ads', ['slots' => $this->adSlots()]);
    }

    public function media(): Response
    {
        return Inertia::render('Admin/Media', [
            'files' => collect(AdminDemo::posts())->take(24)->map(fn ($p) => [
                'id' => $p['id'], 'url' => $p['image'], 'name' => "news-{$p['id']}.jpg", 'size' => (120 + $p['id'] % 380).' KB', 'date' => $p['date'],
            ]),
        ]);
    }

    public function pages(): Response
    {
        return Inertia::render('Admin/Pages', [
            'pages' => collect(config('pages'))->map(fn ($p, $key) => [
                'key' => $key, 'title' => $p['title'], 'intro' => $p['intro'] ?? '',
                'sections' => count($p['sections'] ?? []),
            ])->values(),
        ]);
    }

    public function messages(): Response
    {
        return Inertia::render('Admin/Messages', [
            'messages' => ContactMessage::latest()->get()->map(fn ($m) => [
                'id' => $m->id, 'name' => $m->name, 'email' => $m->email, 'phone' => $m->phone,
                'subject' => $m->subject, 'message' => $m->message, 'read' => (bool) $m->read_at,
                'time' => Bangla::dateTime($m->created_at),
            ]),
        ]);
    }

    public function readMessage(ContactMessage $message): RedirectResponse
    {
        $message->update(['read_at' => $message->read_at ?? now()]);

        return back();
    }

    public function settings(): Response
    {
        return Inertia::render('Admin/Settings', ['settings' => SiteSettings::all()]);
    }

    /** Forms in the demo admin: nothing is stored yet. */
    public function demoSave(): RedirectResponse
    {
        return back()->with('success', 'ডেমো মোড: ডিজাইন দেখার জন্য, পরিবর্তন এখনো সেভ হয় না।');
    }

    private function adSlots(bool $activeOnly = false): array
    {
        $ads = SiteSettings::get('ads') ?? [];

        return collect(self::AD_SLOTS)
            ->map(function ($meta, $key) use ($ads) {
                $a = $ads[$key] ?? [];
                $type = isset($a['code']) ? 'code' : (isset($a['images']) ? 'rotate' : (isset($a['image']) ? 'image' : null));

                return [
                    'key' => $key,
                    'label' => $meta[0],
                    'page' => $meta[1],
                    'size' => $a['size'] ?? '',
                    'type' => $type,
                    'active' => $type !== null && ($a['active'] ?? true) !== false,
                    'empty' => $a['empty'] ?? 'hide',
                    'preview' => $a['image'] ?? ($a['images'][0]['image'] ?? null),
                    'url' => $a['url'] ?? '',
                ];
            })
            ->when($activeOnly, fn ($c) => $c->where('active', true))
            ->values()
            ->all();
    }
}
