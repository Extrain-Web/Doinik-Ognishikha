<?php

namespace App\Support;

use App\Models\Post;
use App\Models\Visit;
use Carbon\CarbonInterface;
use Illuminate\Database\Query\Builder;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

/** Visitor numbers for the panel, counted from the `visits` table. */
class Stats
{
    private const SOURCES = [
        'facebook' => 'ফেসবুক', 'google' => 'গুগল সার্চ', 'youtube' => 'ইউটিউব', 'whatsapp' => 'হোয়াটসঅ্যাপ',
        'direct' => 'সরাসরি', 'other' => 'অন্যান্য',
    ];

    private const DEVICES = ['mobile' => 'মোবাইল', 'desktop' => 'ডেস্কটপ', 'tablet' => 'ট্যাবলেট'];

    private const MONTHS = ['জানু', 'ফেব্রু', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টে', 'অক্টো', 'নভে', 'ডিসে'];

    /** Visitors and page views of one day. A finished day never changes, so it is counted once. */
    private static function day(CarbonInterface $day): array
    {
        $count = function () use ($day) {
            $row = Visit::whereBetween('created_at', [$day->copy()->startOfDay(), $day->copy()->endOfDay()])
                ->selectRaw('count(distinct visitor) as visitors, count(*) as views')->first();

            return ['visitors' => (int) $row->visitors, 'views' => (int) $row->views];
        };

        return $day->isToday() ? $count() : Cache::remember('stats:'.$day->toDateString(), now()->addDays(200), $count);
    }

    /** One point per day, oldest first. */
    public static function daily(int $days, ?CarbonInterface $end = null): array
    {
        $end = ($end ?? now())->copy()->startOfDay();

        return collect(range($days - 1, 0))->map(function ($ago) use ($end) {
            $day = $end->copy()->subDays($ago);

            return ['date' => $day->toDateString(), 'label' => Bangla::digits($day->format('j')).' '.self::MONTHS[$day->month - 1], ...self::day($day)];
        })->all();
    }

    /** A range the panel offers: 7, 30 or 90 days. */
    public static function range(mixed $days): int
    {
        return in_array((int) $days, [7, 30, 90], true) ? (int) $days : 30;
    }

    /** Change in percent; null when there is nothing to compare with. */
    public static function change(int $now, int $before): ?float
    {
        return $before > 0 ? round(($now - $before) / $before * 100, 1) : null;
    }

    /**
     * Totals of a range and the change against the range before it. `visitors` are
     * different people in the whole range, so less than the daily numbers added up.
     */
    public static function summary(int $days): array
    {
        $before = self::daily($days, now()->subDays($days));
        $people = fn ($from, $to) => Visit::whereBetween('created_at', [$from, $to])->distinct()->count('visitor');
        $start = now()->startOfDay()->subDays($days - 1);
        $visitors = $people($start, now());
        $visitorsBefore = $people($start->copy()->subDays($days), $start->copy()->subSecond());
        $views = array_sum(array_column(self::daily($days), 'views'));

        return [
            'visitors' => $visitors,
            'visitors_change' => self::change($visitors, $visitorsBefore),
            'views' => $views,
            'views_change' => self::change($views, array_sum(array_column($before, 'views'))),
            'previous' => array_column($before, 'visitors'),
            'avg_time' => (int) round((float) Visit::where('created_at', '>=', $start)->whereNotNull('post_id')->where('seconds', '>', 0)->avg('seconds')),
        ];
    }

    /** Visitors by hour today (0..23), up to the current hour. */
    public static function hourly(): array
    {
        $rows = Visit::where('created_at', '>=', now()->startOfDay())
            ->selectRaw('substr(created_at, 12, 2) as hour, count(distinct visitor) as visitors')->groupByRaw('substr(created_at, 12, 2)')->pluck('visitors', 'hour');

        return collect(range(0, 23))->map(fn ($h) => [
            'hour' => $h,
            'label' => Bangla::digits((string) $h),
            'visitors' => $h <= now()->hour ? (int) ($rows[sprintf('%02d', $h)] ?? 0) : null,
        ])->all();
    }

    /** People seen in the last five minutes. */
    public static function online(): int
    {
        return Visit::where('created_at', '>=', now()->subMinutes(5))->distinct()->count('visitor');
    }

    /** Live posts by views in a range (or by reporter), with total views and reading time. */
    public static function posts(int $days, int $limit, bool $least = false, ?int $reporter = null): array
    {
        $start = now()->startOfDay()->subDays($days - 1);
        $visits = Visit::where('created_at', '>=', $start)->whereNotNull('post_id')->groupBy('post_id')
            ->selectRaw('post_id, count(*) as range_views, sum(case when created_at >= ? then 1 else 0 end) as today_views, avg(case when seconds > 0 then seconds end) as avg_time', [now()->startOfDay()]);

        return Post::published()->with('category', 'reporter')
            ->leftJoinSub($visits, 'v', 'v.post_id', '=', 'posts.id')
            ->when($reporter, fn ($q) => $q->where('reporter_id', $reporter))
            ->select('posts.*', 'v.range_views', 'v.today_views', 'v.avg_time')
            ->orderByRaw('coalesce(v.range_views, 0) '.($least ? 'asc' : 'desc'))
            ->orderBy('posts.views', $least ? 'asc' : 'desc')->orderByDesc('published_at')
            ->limit($limit)->get()
            ->map(fn ($p) => [
                'id' => $p->id, 'title' => $p->title, 'image' => $p->photo(), 'url' => $p->url(), 'category' => $p->category->label,
                'author' => $p->byline(), 'time' => Bangla::dateTime($p->published_at),
                'views' => (int) $p->views, 'views_range' => (int) $p->range_views, 'views_today' => (int) $p->today_views,
                'avg_time' => (int) round((float) $p->avg_time),
            ])->all();
    }

    private static function reporterVisits(int $reporter, int $days): Builder
    {
        return DB::table('visits')->join('posts', 'posts.id', '=', 'visits.post_id')->where('posts.reporter_id', $reporter)
            ->where('visits.created_at', '>=', now()->startOfDay()->subDays($days - 1));
    }

    public static function reporterViews(int $reporter, int $days): int
    {
        return self::reporterVisits($reporter, $days)->count();
    }

    /** Views and published posts of a reporter, one point per day. */
    public static function reporterDaily(int $reporter, int $days): array
    {
        $views = self::reporterVisits($reporter, $days)->selectRaw('substr(visits.created_at, 1, 10) as day, count(*) as n')
            ->groupByRaw('substr(visits.created_at, 1, 10)')->pluck('n', 'day');
        $posts = Post::published()->where('reporter_id', $reporter)->where('published_at', '>=', now()->startOfDay()->subDays($days - 1))
            ->pluck('published_at')->countBy(fn ($d) => $d->toDateString());

        return collect(range($days - 1, 0))->map(function ($ago) use ($views, $posts) {
            $day = now()->subDays($ago);

            return [
                'label' => Bangla::digits($day->format('j')).' '.self::MONTHS[$day->month - 1],
                'views' => (int) ($views[$day->toDateString()] ?? 0),
                'posts' => (int) ($posts[$day->toDateString()] ?? 0),
            ];
        })->all();
    }

    /** All news of a reporter by category, with total views. */
    public static function reporterCategories(int $reporter): array
    {
        return Post::published()->toBase()->join('categories', 'categories.id', '=', 'posts.category_id')->where('reporter_id', $reporter)
            ->groupBy('categories.label')->selectRaw('categories.label as label, count(*) as posts, sum(posts.views) as views')
            ->orderByDesc('posts')->get()->map(fn ($r) => ['label' => $r->label, 'posts' => (int) $r->posts, 'views' => (int) $r->views])->all();
    }

    /** Views per category in a range. */
    public static function categories(int $days): array
    {
        return self::byPost($days, 'categories.label', fn ($q) => $q->join('categories', 'categories.id', '=', 'posts.category_id'));
    }

    /** Views of news about each division. */
    public static function divisions(int $days): array
    {
        return self::byPost($days, 'categories.label', fn ($q) => $q->join('categories', 'categories.slug', '=', 'posts.division'));
    }

    private static function byPost(int $days, string $label, callable $join): array
    {
        $query = DB::table('visits')->join('posts', 'posts.id', '=', 'visits.post_id')
            ->where('visits.created_at', '>=', now()->startOfDay()->subDays($days - 1));

        return $join($query)->groupBy($label)->selectRaw("$label as label, count(*) as views")->orderByDesc('views')->limit(8)->get()
            ->map(fn ($r) => ['label' => $r->label, 'views' => (int) $r->views])->all();
    }

    public static function sources(int $days): array
    {
        return self::shares($days, 'source', self::SOURCES);
    }

    public static function devices(int $days): array
    {
        return self::shares($days, 'device', self::DEVICES);
    }

    /** Percent of each value among the visits' first pages. */
    private static function shares(int $days, string $column, array $labels): array
    {
        $rows = Visit::where('created_at', '>=', now()->startOfDay()->subDays($days - 1))->whereNotNull('source')
            ->groupBy($column)->selectRaw("$column as name, count(*) as n")->orderByDesc('n')->pluck('n', 'name');
        $total = $rows->sum();

        return $rows->map(fn ($n, $name) => ['label' => $labels[$name] ?? $labels['other'] ?? $name, 'share' => (int) round($n / $total * 100)])->values()->all();
    }
}
