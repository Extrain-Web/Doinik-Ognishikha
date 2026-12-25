<?php

namespace App\Support;

use App\Models\EpaperPick;
use App\Models\Post;
use Carbon\CarbonInterface;
use Illuminate\Support\Collection;

/** The automatic e-paper: the news of a day laid out on broadsheet pages. */
class EpaperBuilder
{
    /**
     * Page layouts on a six-column grid. Each box is
     * [first column, columns, y, height, style]; EpaperPage.jsx typesets it.
     * Style: head (headline size), photo [first text column, columns, min height],
     * top (photo above the headline), quote (column with a pull quote), tint, center.
     */
    private const LAYOUTS = [
        'front' => [
            [0, 4, 272, 520, ['head' => 56, 'center' => true, 'photo' => [1, 2, 230], 'quote' => 3]],
            [4, 2, 272, 520, ['head' => 35, 'photo' => [0, 2, 170], 'kicker' => true]],
            [0, 1, 816, 470, ['head' => 25, 'kicker' => true]],
            [1, 3, 816, 470, ['head' => 34, 'top' => true, 'center' => true, 'photo' => [0, 3, 250]]],
            [4, 1, 816, 470, ['head' => 24, 'photo' => [0, 1, 100]]],
            [5, 1, 816, 470, ['head' => 24, 'tint' => 'cream']],
            [0, 2, 1310, 450, ['head' => 31, 'photo' => [1, 1, 130]]],
            [2, 2, 1310, 450, ['head' => 31, 'tint' => 'blue', 'photo' => [0, 1, 130]]],
            [4, 2, 1310, 450, ['head' => 31, 'top' => true, 'photo' => [0, 2, 170]]],
        ],
        'a' => [
            [0, 4, 150, 560, ['head' => 50, 'photo' => [0, 2, 250], 'quote' => 3]],
            [4, 2, 150, 560, ['head' => 33, 'top' => true, 'photo' => [0, 2, 200]]],
            [0, 2, 734, 490, ['head' => 30, 'photo' => [1, 1, 130], 'kicker' => true]],
            [2, 2, 734, 490, ['head' => 30, 'tint' => 'blue', 'photo' => [0, 1, 130]]],
            [4, 2, 734, 490, ['head' => 30, 'photo' => [0, 2, 150]]],
            [0, 3, 1248, 512, ['head' => 36, 'top' => true, 'center' => true, 'photo' => [0, 3, 230]]],
            [3, 3, 1248, 512, ['head' => 36, 'tint' => 'cream', 'photo' => [1, 1, 130]]],
        ],
        'b' => [
            [2, 4, 150, 560, ['head' => 50, 'center' => true, 'top' => true, 'photo' => [0, 4, 270]]],
            [0, 2, 150, 560, ['head' => 32, 'photo' => [0, 1, 140], 'kicker' => true]],
            [0, 3, 734, 490, ['head' => 36, 'photo' => [1, 2, 190]]],
            [3, 1, 734, 490, ['head' => 24, 'tint' => 'cream']],
            [4, 2, 734, 490, ['head' => 30, 'top' => true, 'photo' => [0, 2, 180]]],
            [0, 4, 1248, 512, ['head' => 42, 'photo' => [2, 2, 220], 'quote' => 1]],
            [4, 2, 1248, 512, ['head' => 30, 'tint' => 'blue', 'photo' => [0, 2, 150]]],
        ],
    ];

    /** Page name, layout, and the category wanted in each place. */
    private const PAGES = [
        ['প্রথম পাতা', 'front', ['national', 'politics', 'economy', 'country', 'health', 'education', 'national', 'international', 'national']],
        ['রাজনীতি', 'a', ['politics', 'politics', 'politics', 'national', 'politics', 'politics', 'national']],
        ['অর্থনীতি', 'b', ['economy', 'economy', 'economy', 'probash', 'economy', 'economy', 'economy']],
        ['বিশ্ব', 'a', ['international', 'international', 'international', 'international', 'probash', 'international', 'international']],
        ['সারাদেশ', 'b', ['country', 'country', 'country', 'health', 'country', 'country', 'country']],
        ['বিনোদন', 'a', ['entertainment', 'entertainment', 'entertainment', 'entertainment', 'entertainment', 'entertainment', 'entertainment']],
        ['খেলা', 'b', ['sports', 'sports', 'sports', 'sports', 'sports', 'sports', 'sports']],
        ['শেষের পাতা', 'a', ['national', 'national', 'religion', 'education', 'health', 'tech', 'national']],
    ];

    /**
     * Pages of one day, made from news published up to the end of that day, the
     * newest first. No story appears twice. A page that cannot be filled is left
     * out; with too little news for even the first page the result is empty.
     */
    public static function pages(CarbonInterface $date): array
    {
        $posts = Post::published()->with('category.parent', 'reporter')
            ->where('published_at', '<=', $date->copy()->endOfDay())
            ->orderByDesc('published_at')->orderByDesc('id')->limit(250)->get();

        // Stories placed by hand first, so that the automatic ones do not repeat them
        $picks = EpaperPick::whereDate('date', $date->toDateString())->get()->keyBy(fn ($p) => $p->page.'-'.$p->region);
        $picked = Post::published()->with('category.parent', 'reporter')->findMany($picks->pluck('post_id'))->keyBy('id');
        $left = $posts->whereNotIn('id', $picked->keys()->all())->values();

        $pages = [];
        foreach (self::PAGES as $number => [$label, $layout, $categories]) {
            $chosen = [];
            $before = $left;
            foreach (self::LAYOUTS[$layout] as $n => $box) {
                $pick = $picks->get(($number + 1).'-'.$n);
                $post = $pick ? $picked->get($pick->post_id) : null;
                $post ??= self::take($left, $categories[$n]);
                if (! $post) {
                    break;
                }
                $chosen[] = self::region($box, $post);
            }
            if (count($chosen) < count(self::LAYOUTS[$layout])) {
                if ($number === 0) {
                    return [];
                }
                $left = $before;

                continue;
            }
            // `slot` is the page's fixed place (for EpaperPick), `number` the printed one
            $pages[] = ['number' => count($pages) + 1, 'slot' => $number + 1, 'label' => $label, 'image' => null, 'regions' => $chosen];
        }

        return $pages;
    }

    /** Newest story of the category, else the newest of any; removed from the list. */
    private static function take(Collection &$left, string $category): ?Post
    {
        $post = $left->first(fn ($p) => $p->category->slug === $category || $p->category->parent?->slug === $category) ?? $left->first();
        if ($post) {
            $left = $left->reject(fn ($p) => $p->id === $post->id)->values();
        }

        return $post;
    }

    private static function region(array $box, Post $post): array
    {
        [$column, $span, $y, $h, $style] = $box;

        return [
            // Six columns of 172 with gaps of 18, inside margins of 39
            'x' => 39 + $column * 190, 'y' => $y, 'w' => $span * 190 - 18, 'h' => $h,
            'columns' => $span, 'style' => $style,
            'article' => [
                'id' => $post->id,
                'title' => $post->title,
                'kicker' => $post->kicker ?: $post->category->label,
                'image' => $post->photo(),
                'url' => $post->url(),
                'author' => $post->byline(),
                'body' => $post->paragraphs(),
            ],
        ];
    }
}
