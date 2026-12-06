<?php

namespace App\Support;

use Carbon\CarbonInterface;
use Illuminate\Support\Carbon;

/**
 * Demo numbers for the admin panel until real tracking exists.
 *
 * Everything is derived from the date with a fixed seed, so the same day
 * always shows the same figures (no jumping numbers on reload).
 */
class AdminDemo
{
    /** Stable pseudo-random 0..1 from a key. */
    private static function rand(string $key): float
    {
        return (crc32($key) % 10000) / 10000;
    }

    /** Visitors of one day: weekly rhythm, slow growth, some noise. */
    public static function visitors(CarbonInterface $day): int
    {
        $weekly = [0.92, 1.0, 1.04, 1.02, 0.98, 0.84, 0.88][$day->dayOfWeekIso - 1];
        $trend = 1 + ($day->diffInDays(Carbon::create(2026, 1, 1), true) / 365) * 0.35;
        $noise = 0.85 + self::rand('v'.$day->toDateString()) * 0.3;

        return (int) round(14200 * $weekly * $trend * $noise);
    }

    /** One point per day, oldest first. */
    public static function daily(int $days, ?CarbonInterface $end = null): array
    {
        $end = ($end ?? now())->copy()->startOfDay();

        return collect(range($days - 1, 0))->map(function ($ago) use ($end) {
            $day = $end->copy()->subDays($ago);
            $visitors = self::visitors($day);

            return [
                'date' => $day->toDateString(),
                'label' => Bangla::digits($day->format('j')).' '.self::month($day),
                'visitors' => $visitors,
                'views' => (int) round($visitors * (2.2 + self::rand('p'.$day->toDateString()) * 0.6)),
            ];
        })->all();
    }

    public static function month(CarbonInterface $day): string
    {
        return ['জানু', 'ফেব্রু', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টে', 'অক্টো', 'নভে', 'ডিসে'][$day->month - 1];
    }

    /** Totals for a range and the change against the range before it. */
    public static function summary(int $days): array
    {
        $now = self::daily($days);
        $before = self::daily($days, now()->subDays($days));
        $sum = fn ($rows, $key) => array_sum(array_column($rows, $key));
        $change = fn ($a, $b) => $b ? round(($a - $b) / $b * 100, 1) : 0;

        return [
            'visitors' => $sum($now, 'visitors'),
            'visitors_change' => $change($sum($now, 'visitors'), $sum($before, 'visitors')),
            'views' => $sum($now, 'views'),
            'views_change' => $change($sum($now, 'views'), $sum($before, 'views')),
            'previous' => array_column($before, 'visitors'),
        ];
    }

    /** Visitors by hour today (0..23), up to the current hour. */
    public static function hourly(): array
    {
        $shape = [18, 12, 8, 6, 5, 7, 14, 28, 46, 58, 62, 64, 66, 63, 60, 58, 57, 60, 66, 74, 80, 72, 52, 32];

        return collect($shape)->map(fn ($v, $h) => [
            'hour' => $h,
            'label' => Bangla::digits((string) $h),
            'visitors' => $h <= now()->hour ? (int) round($v * 9 * (0.85 + self::rand('h'.$h.now()->toDateString()) * 0.3)) : null,
        ])->all();
    }

    /** Demo articles with views, most viewed first. */
    public static function posts(): array
    {
        return collect(DemoContent::all())
            ->map(function ($item) {
                $r = self::rand('a'.$item['id']);
                $views = (int) round(400 + pow($r, 3) * 48000);

                return [
                    ...$item,
                    'views' => $views,
                    'views_today' => (int) round($views * (0.05 + self::rand('t'.$item['id']) * 0.2)),
                    'status' => $r > 0.93 ? 'draft' : ($r > 0.88 ? 'scheduled' : 'published'),
                    'author' => ['নিজস্ব প্রতিবেদক', 'স্টাফ রিপোর্টার', 'অনলাইন ডেস্ক', 'জেলা প্রতিনিধি'][$item['id'] % 4],
                    'avg_time' => 40 + (int) round(self::rand('s'.$item['id']) * 150),
                ];
            })
            ->sortByDesc('views')
            ->values()
            ->all();
    }

    /** Views per category. */
    public static function categories(): array
    {
        return collect(self::posts())
            ->groupBy('category')
            ->map(fn ($items, $label) => ['label' => $label, 'views' => $items->sum('views'), 'posts' => $items->count()])
            ->sortByDesc('views')
            ->values()
            ->all();
    }

    public static function sources(): array
    {
        return [
            ['label' => 'ফেসবুক', 'share' => 46],
            ['label' => 'গুগল সার্চ', 'share' => 27],
            ['label' => 'সরাসরি', 'share' => 15],
            ['label' => 'ইউটিউব', 'share' => 6],
            ['label' => 'অন্যান্য', 'share' => 6],
        ];
    }

    public static function devices(): array
    {
        return [
            ['label' => 'মোবাইল', 'share' => 74],
            ['label' => 'ডেস্কটপ', 'share' => 21],
            ['label' => 'ট্যাবলেট', 'share' => 5],
        ];
    }

    public static function locations(): array
    {
        return [
            ['label' => 'ঢাকা', 'share' => 41], ['label' => 'চট্টগ্রাম', 'share' => 17], ['label' => 'সিলেট', 'share' => 8],
            ['label' => 'রাজশাহী', 'share' => 8], ['label' => 'খুলনা', 'share' => 7], ['label' => 'প্রবাস', 'share' => 12],
            ['label' => 'অন্যান্য', 'share' => 7],
        ];
    }

    /** "Online now": changes slowly through the day. */
    public static function online(): int
    {
        return 180 + (int) round(self::rand('o'.now()->format('Y-m-d-H-i')) * 120) + now()->hour * 9;
    }
}
