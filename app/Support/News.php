<?php

namespace App\Support;

use App\Models\BreakingNews;
use App\Models\Category;
use App\Models\Post;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Builder;

/** News for the public pages. Everything here is published. */
class News
{
    /** Homepage blocks: prop name => [category slug, how many]. Home.jsx decides the design. */
    private const HOME = [
        'national' => 5, 'international' => 7, 'politics' => 5, 'country' => 6, 'economy' => 5, 'sports' => 8, 'religion' => 5,
        'entertainment' => 8, 'video' => 5, 'education' => 7, 'health' => 5, 'tech' => 7, 'probash' => 5,
    ];

    private static function query(): Builder
    {
        return Post::published()->with('category', 'reporter')->orderByDesc('published_at')->orderByDesc('id');
    }

    private static function cards(iterable $posts): array
    {
        return collect($posts)->map(fn (Post $p) => $p->card())->values()->all();
    }

    public static function latest(int $count = 10): array
    {
        return self::cards(self::query()->limit($count)->get());
    }

    /** Most read of the last seven days; older news fills the rest. */
    public static function popular(int $count = 10): array
    {
        return self::cards(Post::published()->with('category', 'reporter')
            ->orderByRaw('case when published_at >= ? then 0 else 1 end', [now()->subDays(7)])
            ->orderByDesc('views')->orderByDesc('published_at')->limit($count)->get());
    }

    public static function sidebar(): array
    {
        return ['latest' => self::latest(), 'popular' => self::popular()];
    }

    /** Red line under the header: items typed in the panel, then posts marked breaking in the last day. */
    public static function breaking(): array
    {
        $typed = BreakingNews::running()->orderBy('position')->orderByDesc('id')->get()->map(fn ($b) => ['text' => $b->text, 'url' => $b->url]);
        $posts = Post::breaking()->limit(5)->get()
            ->map(fn ($p) => ['text' => $p->title, 'url' => '/news/'.$p->id]);

        return $typed->concat($posts)->values()->all();
    }

    public static function home(): array
    {
        $recent = self::query()->limit(30)->get();
        $main = Post::lead()?->load('category', 'reporter') ?? $recent->first();
        // One of each category first, so that the top shows a mix
        $others = $recent->where('id', '!=', $main?->id);
        $cards = $others->unique('category_id')->concat($others)->unique('id')->take(6);
        $used = $cards->pluck('id')->push($main?->id)->filter()->all();

        $blocks = [];
        $labels = Category::whereIn('slug', array_keys(self::HOME))->pluck('label', 'slug');
        foreach (self::HOME as $slug => $count) {
            if (! isset($labels[$slug])) {
                continue;
            }
            // Stories already at the top come last in their own block
            $posts = self::inCategory(self::query(), $slug)->limit($count + count($used))->get();
            $items = $posts->whereNotIn('id', $used)->concat($posts->whereIn('id', $used))->take($count);
            if ($items->isNotEmpty()) {
                $blocks[$slug] = ['title' => $labels[$slug], 'url' => "/category/$slug", 'items' => self::cards($items)];
            }
        }

        $slider = self::query()->where('in_slider', true)->limit(6)->get();

        return [
            'trending' => SiteSettings::get('trending', []),
            'lead' => $main ? ['main' => $main->card(), 'cards' => self::cards($cards)] : null,
            'slider' => self::cards($slider->isNotEmpty() ? $slider : $others->take(4)),
            'blocks' => $blocks,
            ...self::sidebar(),
        ];
    }

    /** One story with its side lists. */
    public static function article(Post $post): array
    {
        $post->loadMissing('category', 'reporter');
        $related = self::query()->where('category_id', $post->category_id)->whereKeyNot($post->id)->limit(4)->get();
        $more = self::query()->whereKeyNot($post->id)->whereNotIn('id', $related->pluck('id'))->limit(5)->get();

        return [
            'article' => [
                ...$post->card(),
                'author' => $post->byline(),
                'lead' => $post->excerpt,
                'categories' => Category::findMany($post->categoryIds())->sortBy(fn ($c) => array_search($c->id, $post->categoryIds()))
                    ->map(fn ($c) => ['label' => $c->label, 'url' => $c->url()])->values(),
                'caption' => $post->caption,
                'tags' => $post->tags ?: [$post->category->label],
                'body' => NewsHtml::blocks($post->body),
                'embed' => self::youtube($post->video_url),
                'video_url' => $post->video_url,
            ],
            'related' => self::cards($related),
            'readMore' => self::cards($more),
            ...self::sidebar(),
        ];
    }

    /** Address of the YouTube player for a video link, or null. */
    public static function youtube(?string $url): ?string
    {
        return preg_match('~(?:youtu\.be/|youtube\.com/(?:watch\?(?:.*&)?v=|embed/|shorts/|live/))([\w-]{11})~', (string) $url, $m)
            ? 'https://www.youtube-nocookie.com/embed/'.$m[1]
            : null;
    }

    /** Category page; `latest` is every category. */
    public static function category(string $slug, ?string $district = null): ?array
    {
        $category = $slug === 'latest' ? null : Category::with('parent.children', 'children')->where('slug', $slug)->first();
        if ($slug !== 'latest' && ! $category) {
            return null;
        }
        $query = $category ? self::inCategory(self::query(), $slug) : self::query();
        if ($district) {
            $query->where('district', $district);
        }
        $family = $category?->parent ?? $category;

        return [
            'category' => [
                'slug' => $slug,
                'label' => $category?->label ?? 'সর্বশেষ',
                'parent' => $category?->parent ? ['label' => $category->parent->label, 'url' => $category->parent->url()] : null,
                'children' => ($family?->children ?? collect())->map(fn ($c) => ['label' => $c->label, 'url' => $c->url(), 'slug' => $c->slug])->values(),
            ],
            'items' => self::cards($query->limit(60)->get()),
            ...self::sidebar(),
        ];
    }

    /** Posts of a category and its sub-categories. A division also has the posts marked with it, video every post with a video. */
    private static function inCategory(Builder $query, string $slug): Builder
    {
        $ids = Category::where('slug', $slug)->orWhereHas('parent', fn ($p) => $p->where('slug', $slug))->pluck('id');

        return $query->where(fn ($q) => $q
            ->inCategories($ids)
            ->orWhere('division', $slug)
            ->when($slug === 'video', fn ($q) => $q->orWhereNotNull('video_url')));
    }

    public static function search(string $q, int $limit = 60): array
    {
        return self::cards(self::matching(self::query(), $q)->limit($limit)->get());
    }

    /** Posts whose headline, summary, tags, byline or category contain the words. */
    public static function matching(Builder $query, string $q): Builder
    {
        $like = '%'.addcslashes($q, '%_\\').'%';
        $has = fn ($b, string $column) => $b->orWhereRaw("$column like ? escape '\\'", [$like]);
        if ($query->getConnection()->getDriverName() === 'mysql') {
            $has = fn ($b, string $column) => $b->orWhereRaw("$column like ?", [$like]);
        }

        return $query->where(function ($b) use ($has, $q) {
            foreach (['posts.title', 'posts.excerpt', 'posts.author', 'posts.district'] as $column) {
                $has($b, $column);
            }
            $b->orWhereJsonContains('posts.tags', $q)
                ->orWhereHas('category', fn ($c) => $c->where('label', $q))
                ->orWhereHas('reporter', fn ($u) => $u->where('name', $q));
        });
    }

    public static function archive(CarbonInterface $date): array
    {
        return self::cards(self::query()->whereBetween('published_at', [$date->copy()->startOfDay(), $date->copy()->endOfDay()])->get());
    }

    /** Day of the first news, the earliest date for the archive and the e-paper. */
    public static function firstDay(): string
    {
        return Post::published()->orderBy('published_at')->first()?->published_at->toDateString() ?? now()->toDateString();
    }
}
