<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Controllers\PageController;
use App\Models\BreakingNews;
use App\Models\Notice;
use App\Models\Post;
use App\Support\Bangla;
use App\Support\SiteSettings;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/** Breaking news, trending words, information pages, settings and notifications. */
class SiteController extends Controller
{
    /* ---------- Breaking news ---------- */

    public function breaking(): Response
    {
        return Inertia::render('Admin/Breaking', [
            'items' => BreakingNews::orderBy('position')->orderByDesc('id')->get()->map(fn ($b) => [
                'id' => $b->id, 'text' => $b->text, 'url' => $b->url, 'active' => $b->active,
                'ended' => $b->ends_at?->isPast() ?? false,
                'until' => $b->ends_at ? Bangla::dateTime($b->ends_at) : 'নিজে বন্ধ না করা পর্যন্ত',
            ]),
            'posts' => Post::breaking()->get(['id', 'title']),
        ]);
    }

    public function addBreaking(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'text' => ['required', 'string', 'max:300'],
            'url' => ['nullable', 'string', 'max:500', 'regex:#^(https?://|/(?!/))#'],
            'for' => ['required', 'in:1h,6h,today,manual'],
        ], ['text.required' => 'ব্রেকিং খবরের লেখা দিন।', 'url.regex' => 'লিংক https:// বা / দিয়ে শুরু হবে।']);

        BreakingNews::create([
            'text' => $data['text'],
            'url' => $data['url'] ?? null,
            'ends_at' => $this->until($data['for']),
            'position' => 0,
        ]);

        return back()->with('success', 'ব্রেকিং নিউজ সাইটে চালু হয়েছে।');
    }

    public function updateBreaking(Request $request, BreakingNews $item): RedirectResponse
    {
        $active = $request->validate(['active' => ['required', 'boolean']])['active'];
        // Switching on one whose time is over: run it until midnight
        $item->update(['active' => $active, 'ends_at' => $active && $item->ends_at?->isPast() ? $this->until('today') : $item->ends_at]);

        return back()->with('success', $active ? 'চালু হয়েছে।' : 'বন্ধ হয়েছে।');
    }

    public function deleteBreaking(BreakingNews $item): RedirectResponse
    {
        $item->delete();

        return back()->with('success', 'মুছে ফেলা হয়েছে।');
    }

    private function until(string $for): mixed
    {
        return match ($for) {
            '1h' => now()->addHour(),
            '6h' => now()->addHours(6),
            'today' => now()->endOfDay(),
            default => null,
        };
    }

    /* ---------- Tags and trending ---------- */

    public function tags(): Response
    {
        return Inertia::render('Admin/Tags', [
            'trending' => SiteSettings::get('trending', []),
            'tags' => Post::published()->whereNotNull('tags')->latest('published_at')->limit(2000)->pluck('tags')->flatten()->countBy()
                ->sortDesc()->take(60)->map(fn ($n, $name) => ['name' => (string) $name, 'posts' => $n])->values(),
        ]);
    }

    public function saveTrending(Request $request): RedirectResponse
    {
        $data = $request->validate(['trending' => ['required', 'array', 'min:1', 'max:20'], 'trending.*' => ['string', 'max:40']], ['trending.*' => 'কমপক্ষে একটি শব্দ রাখুন।']);
        SiteSettings::put(['trending' => array_values(array_unique($data['trending']))]);

        return back()->with('success', 'হোমপেজের ট্রেন্ডিং বদলেছে।');
    }

    /* ---------- Information pages ---------- */

    public function pages(): Response
    {
        return Inertia::render('Admin/Pages', [
            'pages' => collect(PageController::PAGES)->map(fn ($path, $key) => [
                'key' => $key,
                'url' => '/'.$path,
                ...collect(PageController::content($key))->only(['title', 'intro']),
                // One text per section: paragraphs on their own lines, list items start with "- "
                'sections' => collect(PageController::content($key)['sections'] ?? [])->map(fn ($s) => [
                    'heading' => $s['heading'],
                    'text' => implode("\n", [...($s['body'] ?? []), ...array_map(fn ($li) => '- '.$li, $s['list'] ?? [])]),
                ]),
            ])->values(),
        ]);
    }

    public function savePage(Request $request, string $key): RedirectResponse
    {
        abort_unless(isset(PageController::PAGES[$key]), 404);
        $data = $request->validate([
            'title' => ['required', 'string', 'max:150'],
            'intro' => ['nullable', 'string', 'max:2000'],
            'sections' => ['array', 'max:30'],
            'sections.*.heading' => ['required', 'string', 'max:200'],
            'sections.*.text' => ['nullable', 'string', 'max:10000'],
        ], ['title.required' => 'শিরোনাম লিখুন।', 'sections.*.heading.required' => 'প্রতিটি অংশের শিরোনাম লিখুন।']);

        $sections = array_map(function ($s) {
            $lines = array_values(array_filter(array_map('trim', preg_split('/\R/u', $s['text'] ?? '')), fn ($l) => $l !== ''));
            $isItem = fn ($l) => (bool) preg_match('/^[-•]\s*/u', $l);

            return [
                'heading' => $s['heading'],
                'body' => array_values(array_filter($lines, fn ($l) => ! $isItem($l))),
                'list' => array_values(array_map(fn ($l) => preg_replace('/^[-•]\s*/u', '', $l), array_filter($lines, $isItem))),
            ];
        }, $data['sections'] ?? []);
        SiteSettings::put(["pages.$key" => ['title' => $data['title'], 'intro' => $data['intro'] ?? '', 'sections' => $sections]]);

        return back()->with('success', 'পাতাটি সেভ হয়েছে।');
    }

    /* ---------- Settings ---------- */

    public function settings(): Response
    {
        return Inertia::render('Admin/Settings', [
            'settings' => collect(SiteSettings::raw())->only(['name', 'tagline', 'copyright', 'logo', 'logo_footer', 'favicon', 'theme', 'contact', 'social', 'seo', 'epaper']),
        ]);
    }

    public function saveSettings(Request $request): RedirectResponse
    {
        $image = ['nullable', 'string', 'max:300', 'regex:#^(https?://|/(?!/)|images/)#'];
        $link = ['nullable', 'url:http,https', 'max:300'];
        $text = ['nullable', 'string', 'max:300'];
        $rules = [
            'general' => ['name' => ['required', 'string', 'max:100'], 'tagline' => $text, 'copyright' => $text],
            'brand' => ['logo' => $image, 'logo_footer' => $image, 'favicon' => $image, 'theme.primary' => ['required', 'regex:/^#[0-9a-f]{6}$/i']],
            'contact' => array_fill_keys(array_map(fn ($k) => "contact.$k", ['editor', 'publisher', 'address', 'phone', 'ad_phone']), $text)
                + ['contact.email' => ['nullable', 'email', 'max:150'], 'contact.ad_email' => ['nullable', 'email', 'max:150']],
            'social' => array_fill_keys(array_map(fn ($k) => "social.$k", array_keys(config('site.social'))), $link),
            'epaper' => ['epaper.logo' => $image, 'epaper.hijri_offset' => ['required', 'integer', 'between:-2,2']]
                + array_fill_keys(array_map(fn ($k) => "epaper.$k", ['website', 'city', 'registration', 'price']), $text),
            'seo' => [
                'seo.description' => $text,
                'seo.google_analytics' => ['nullable', 'regex:/^[A-Z]{1,3}-[A-Z0-9-]{4,20}$/'],
                'seo.facebook_pixel' => ['nullable', 'regex:/^\d{6,20}$/'],
                'seo.google_verification' => ['nullable', 'regex:/^[\w-]{10,100}$/'],
            ],
        ];
        $tab = $request->validate(['tab' => ['required', 'in:'.implode(',', array_keys($rules))]])['tab'];
        $data = $request->validate($rules[$tab], [
            'name.required' => 'সাইটের নাম লিখুন।',
            'url' => 'পুরো লিংক দিন, https:// সহ।',
            'email' => 'সঠিক ইমেইল লিখুন।',
            'theme.primary.*' => 'রঙের কোড #c4161c এর মতো হবে।',
            'seo.google_analytics.regex' => 'আইডি G-XXXXXXX এর মতো হবে।',
            'seo.facebook_pixel.regex' => 'পিক্সেল আইডি শুধু সংখ্যা।',
            'seo.google_verification.regex' => 'শুধু কোডটা দিন, পুরো ট্যাগ না।',
            'max' => 'লেখাটা বেশি বড়।',
        ]);

        $values = collect(array_keys($rules[$tab]))->mapWithKeys(fn ($key) => [$key => data_get($data, $key)])->all();
        if ($tab === 'brand') {
            $values['theme.primary_dark'] = $this->darker($values['theme.primary']);
        }
        SiteSettings::put($values);

        return back()->with('success', 'সেটিংস সেভ হয়েছে, সাইটে বদলে গেছে।');
    }

    /** The colour of pressed and hovered buttons. */
    private function darker(string $hex): string
    {
        return '#'.implode('', array_map(fn ($part) => sprintf('%02x', (int) round(hexdec($part) * 0.8)), str_split(substr($hex, 1), 2)));
    }

    /* ---------- Notifications ---------- */

    /** Opening a notification marks it read and goes to its page. */
    public function openNotice(Request $request, int $id): RedirectResponse
    {
        $notice = Notice::where('user_id', $request->user()->id)->findOrFail($id);
        $notice->update(['read_at' => $notice->read_at ?? now()]);

        return redirect($notice->url);
    }

    public function readNotices(Request $request): RedirectResponse
    {
        Notice::where('user_id', $request->user()->id)->whereNull('read_at')->update(['read_at' => now()]);

        return back();
    }
}
