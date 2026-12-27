<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Support\SiteSettings;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

/** Ad slots. A slot saved here replaces its default from config/site.php as a whole. */
class AdController extends Controller
{
    private const SLOTS = [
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
        'article_photo' => ['খবর: ছবির উপর নিচের দিকে', 'খবরের পাতা'],
        'article_inline' => ['খবর: লেখার মাঝে', 'খবরের পাতা'],
        'category_inline' => ['ক্যাটাগরি: তালিকার মাঝে', 'ক্যাটাগরি'],
        'category_sidebar' => ['ক্যাটাগরি: ডানে উপরে', 'ক্যাটাগরি'],
        'list_sidebar' => ['সার্চ ও আর্কাইভ: ডানে', 'অন্যান্য'],
    ];

    public function index(): Response
    {
        return Inertia::render('Admin/Ads', ['slots' => self::slots()]);
    }

    public function update(Request $request, string $slot): RedirectResponse
    {
        abort_unless(isset(self::SLOTS[$slot]), 404);
        $data = $request->validate([
            'type' => ['required', 'in:image,rotate,code'],
            'images' => ['array', 'max:10'],
            'images.*' => ['string', 'max:500', 'regex:#^(https?://|/(?!/))#'],
            'url' => ['nullable', 'string', 'max:1000', 'regex:#^(https?://|/(?!/))#'],
            'code' => ['nullable', 'string', 'max:20000'],
            'seconds' => ['nullable', 'integer', 'between:1,60'],
            'empty' => ['required', 'in:hide,house'],
            'from' => ['nullable', 'date_format:Y-m-d'],
            'to' => ['nullable', 'date_format:Y-m-d', 'after_or_equal:from'],
        ], ['url.regex' => 'লিংক https:// দিয়ে শুরু হবে।', 'to.after_or_equal' => 'শেষের তারিখ শুরুর পরে হবে।']);

        $images = $data['images'] ?? [];
        if ($data['type'] === 'rotate' && count($images) === 1) {
            throw ValidationException::withMessages(['images' => 'ঘোরানোর জন্য কমপক্ষে দুইটা ছবি দিন।']);
        }
        $url = $data['url'] ?? null;
        $this->save($slot, array_filter([
            'image' => $data['type'] === 'image' ? ($images[0] ?? null) : null,
            'images' => $data['type'] === 'rotate' ? array_map(fn ($i) => ['image' => $i], $images) : null,
            'interval' => $data['type'] === 'rotate' ? ($data['seconds'] ?? 3) * 1000 : null,
            'code' => $data['type'] === 'code' ? ($data['code'] ?? null) : null,
            'url' => $data['type'] === 'code' ? null : $url,
            'empty' => $data['empty'],
            'from' => $data['from'] ?? null,
            'to' => $data['to'] ?? null,
        ]) + ['active' => true]);

        return back()->with('success', 'বিজ্ঞাপন সেভ হয়েছে।');
    }

    public function toggle(Request $request, string $slot): RedirectResponse
    {
        abort_unless(isset(self::SLOTS[$slot]), 404);
        $active = $request->validate(['active' => ['required', 'boolean']])['active'];
        $ad = SiteSettings::raw()['ads'][$slot] ?? [];
        if ($active && ! self::type($ad)) {
            return back()->with('error', 'আগে "এডিট" থেকে বিজ্ঞাপন দিন, তারপর চালু করুন।');
        }
        $this->save($slot, [...$ad, 'active' => $active]);

        return back()->with('success', $active ? 'বিজ্ঞাপন চালু হয়েছে।' : 'বিজ্ঞাপন বন্ধ হয়েছে।');
    }

    private function save(string $slot, array $ad): void
    {
        // `saved` tells SiteSettings not to mix in the default ad
        SiteSettings::put(["ads.$slot" => [...$ad, 'size' => config("site.ads.$slot.size"), 'saved' => true]]);
    }

    private static function type(array $ad): ?string
    {
        return match (true) {
            ! empty($ad['code']) => 'code',
            ! empty($ad['images']) => 'rotate',
            ! empty($ad['image']) => 'image',
            default => null,
        };
    }

    public static function slots(): array
    {
        $raw = SiteSettings::raw()['ads'];
        $shown = SiteSettings::get('ads');

        return collect(self::SLOTS)->map(function ($meta, $key) use ($raw, $shown) {
            $ad = $raw[$key] ?? [];
            $type = self::type($ad);
            $on = $type !== null && ($ad['active'] ?? true) !== false;

            return [
                'key' => $key,
                'label' => $meta[0],
                'page' => $meta[1],
                'size' => $ad['size'] ?? '',
                'type' => $type,
                'on' => $on,
                // On, but outside its dates: not on the site now
                'active' => $on && ($shown[$key]['active'] ?? true) !== false,
                'empty' => $ad['empty'] ?? 'hide',
                'images' => isset($ad['image']) ? [$ad['image']] : array_column($ad['images'] ?? [], 'image'),
                'url' => $ad['url'] ?? '',
                'code' => $ad['code'] ?? '',
                'seconds' => (int) (($ad['interval'] ?? 3000) / 1000),
                'from' => $ad['from'] ?? '',
                'to' => $ad['to'] ?? '',
            ];
        })->values()->all();
    }
}
