<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ContactMessage;
use App\Models\Post;
use App\Support\Bangla;
use App\Support\EpaperBuilder;
use App\Support\SiteSettings;
use App\Support\Stats;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/** Dashboard, analytics and contact messages. */
class AdminController extends Controller
{
    public function dashboard(Request $request): Response
    {
        // A reporter's dashboard is their own report
        $user = $request->user();
        if ($user->isReporter()) {
            return app(StaffController::class)->show($request, $user->id);
        }

        $daily = Stats::daily(30);
        $today = end($daily);
        $yesterday = $daily[count($daily) - 2];
        $perDay = Post::published()->where('published_at', '>=', now()->startOfDay()->subDays(13))->pluck('published_at')
            ->countBy(fn ($d) => $d->toDateString());

        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'visitors_today' => $today['visitors'],
                'visitors_today_change' => Stats::change($today['visitors'], $yesterday['visitors']),
                'views_today' => $today['views'],
                'views_today_change' => Stats::change($today['views'], $yesterday['views']),
                'online' => Stats::online(),
                'posts_today' => $perDay[now()->toDateString()] ?? 0,
                'posts_total' => Post::published()->count(),
                'posts_daily' => collect(range(13, 0))->map(fn ($d) => $perDay[now()->subDays($d)->toDateString()] ?? 0),
            ],
            'month' => Stats::summary(30),
            'daily' => $daily,
            'topPosts' => Stats::posts(30, 6),
            'recentPosts' => Post::with('category')->orderByDesc('updated_at')->orderByDesc('published_at')->take(5)->get()->map(fn ($p) => [
                'id' => $p->id, 'title' => $p->title, 'category' => $p->category->label, 'status' => $p->shownStatus(),
                'views' => $p->views, 'time' => Bangla::dateTime($p->published_at ?? $p->created_at),
            ]),
            'categories' => array_slice(Stats::categories(30), 0, 6),
            'messages' => ContactMessage::latest()->take(4)->get()->map(fn ($m) => [
                'id' => $m->id, 'name' => $m->name, 'subject' => $m->subject, 'read' => (bool) $m->read_at,
            ]),
            'checks' => $this->checks(),
        ]);
    }

    private function checks(): array
    {
        $pages = count(EpaperBuilder::pages(now()));
        $ads = collect(AdController::slots())->where('active', true)->count();
        $social = collect(SiteSettings::get('social'))->filter(fn ($u) => $u && $u !== '#')->count();
        $demo = Post::where('is_demo', true)->count();

        return [
            ['label' => 'আজকের ই-পেপার', 'ok' => $pages > 0, 'note' => $pages ? Bangla::digits($pages).' পাতা তৈরি' : 'খবর কম, তৈরি হয়নি'],
            ['label' => 'চালু বিজ্ঞাপন', 'ok' => $ads > 0, 'note' => Bangla::digits($ads).'টি জায়গায়'],
            ['label' => 'সোশ্যাল লিংক', 'ok' => $social > 0, 'note' => $social ? Bangla::digits($social).'টি যোগ করা' : 'এখনো যোগ করা হয়নি'],
            ['label' => 'নমুনা খবর', 'ok' => $demo === 0, 'note' => $demo ? Bangla::digits($demo).'টি এখনো সাইটে' : 'নেই'],
        ];
    }

    public function analytics(Request $request): Response
    {
        $days = Stats::range($request->query('days'));

        return Inertia::render('Admin/Analytics', [
            'days' => $days,
            'summary' => Stats::summary($days),
            'daily' => Stats::daily($days),
            'hourly' => Stats::hourly(),
            'online' => Stats::online(),
            'posts' => Stats::posts($days, 15),
            'lowPosts' => Stats::posts($days, 5, least: true),
            'categories' => Stats::categories($days),
            'sources' => Stats::sources($days),
            'devices' => Stats::devices($days),
            'divisions' => Stats::divisions($days),
        ]);
    }

    public function messages(): Response
    {
        return Inertia::render('Admin/Messages', [
            'messages' => ContactMessage::latest()->limit(200)->get()->map(fn ($m) => [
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

    public function deleteMessage(ContactMessage $message): RedirectResponse
    {
        $message->delete();

        return back()->with('success', 'মেসেজটি মুছে ফেলা হয়েছে।');
    }
}
