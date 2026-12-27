<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Post;
use App\Support\Bangla;
use App\Support\SiteSettings;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class CategoryController extends Controller
{
    public function index(): Response
    {
        $numbers = Post::published()->toBase()->groupBy('category_id')->selectRaw('category_id, count(*) as posts, sum(views) as views')->get()->keyBy('category_id');
        // Stories that are in the category as an extra one count too
        $extra = Post::published()->whereNotNull('more_categories')->get(['id', 'more_categories', 'views'])
            ->flatMap(fn ($p) => array_map(fn ($id) => ['id' => $id, 'views' => $p->views], $p->more_categories))->groupBy('id');
        $row = fn ($c) => [
            ...$c->only(['id', 'slug', 'label', 'parent_id', 'menu']),
            'posts' => (int) ($numbers[$c->id]->posts ?? 0) + count($extra[$c->id] ?? []),
            'views' => (int) ($numbers[$c->id]->views ?? 0) + (int) collect($extra[$c->id] ?? [])->sum('views'),
        ];

        return Inertia::render('Admin/Categories', [
            'categories' => Category::with('children')->whereNull('parent_id')->orderBy('position')->get()
                ->map(fn ($c) => [...$row($c), 'children' => $c->children->map($row)]),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $category = Category::create($this->data($request) + ['position' => Category::max('position') + 1]);

        return back()->with('success', '"'.$category->label.'" যোগ হয়েছে।');
    }

    public function update(Request $request, Category $category): RedirectResponse
    {
        $category->update($this->data($request, $category));

        return back()->with('success', 'ক্যাটাগরি সেভ হয়েছে।');
    }

    /** New order of categories with the same parent. */
    public function order(Request $request): RedirectResponse
    {
        $ids = $request->validate(['ids' => ['required', 'array'], 'ids.*' => ['integer']])['ids'];
        foreach ($ids as $position => $id) {
            Category::whereKey($id)->toBase()->update(['position' => $position]);
        }
        SiteSettings::flush();

        return back()->with('success', 'ক্রম বদলেছে।');
    }

    public function destroy(Category $category): RedirectResponse
    {
        $posts = Post::withTrashed()->where('category_id', $category->id);
        if ($count = (clone $posts)->whereNull('deleted_at')->count()) {
            return back()->with('error', 'এই ক্যাটাগরিতে '.Bangla::digits($count).'টি খবর আছে। আগে খবরগুলো অন্য ক্যাটাগরিতে নিন।');
        }
        if ($category->children()->exists()) {
            return back()->with('error', 'এর ভেতরে সাব-ক্যাটাগরি আছে। আগে সেগুলো মুছুন।');
        }
        $posts->forceDelete();
        foreach (Post::withTrashed()->whereJsonContains('more_categories', $category->id)->get() as $post) {
            $post->update(['more_categories' => array_values(array_diff($post->more_categories, [$category->id]))]);
        }
        $category->delete();

        return back()->with('success', 'ক্যাটাগরি মুছে ফেলা হয়েছে।');
    }

    private function data(Request $request, ?Category $category = null): array
    {
        $data = $request->validate([
            'label' => ['required', 'string', 'max:80'],
            'slug' => ['required', 'string', 'max:60', 'regex:/^[a-z0-9]+(-[a-z0-9]+)*$/', Rule::unique('categories')->ignore($category), Rule::notIn(['latest'])],
            'parent_id' => ['nullable', 'integer', Rule::exists('categories', 'id')->whereNull('parent_id'), Rule::notIn([$category?->id])],
            'menu' => ['required', 'in:main,more,none'],
        ], [
            'label.required' => 'নাম লিখুন।',
            'slug.required' => 'স্লাগ লিখুন।',
            'slug.regex' => 'ছোট হাতের ইংরেজি অক্ষর, সংখ্যা আর - দিয়ে লিখুন।',
            'slug.unique' => 'এই স্লাগ আগে থেকেই আছে।',
            'slug.not_in' => 'এই স্লাগ ব্যবহার করা যাবে না।',
        ]);
        $data['parent_id'] ??= null;
        if ($category && $data['parent_id'] && $category->children()->exists()) {
            $data['parent_id'] = null; // only two levels
        }
        // Sub-categories appear under their parent, not in the menu itself
        if ($data['parent_id']) {
            $data['menu'] = 'none';
        }

        return $data;
    }
}
