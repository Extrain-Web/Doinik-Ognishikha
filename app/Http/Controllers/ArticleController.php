<?php

namespace App\Http\Controllers;

use App\Http\Middleware\AdminAuth;
use App\Models\Post;
use App\Support\News;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ArticleController extends Controller
{
    public function show(Request $request, int $id): Response
    {
        $post = Post::with('category', 'reporter')->findOrFail($id);

        // Newsroom people can open their unpublished news as a preview
        $preview = ! $post->isLive();
        if ($preview) {
            $user = AdminAuth::user($request);
            abort_unless($user && Post::for($user)->whereKey($id)->exists(), 404);
        }

        // Read by Facebook, WhatsApp and Google, which do not run the page's JavaScript
        $meta = [
            'title' => $post->meta_title ?: $post->title,
            'description' => $post->meta_description ?: $post->intro(),
            'image' => $post->photo(),
            'url' => $post->url(),
            'type' => 'article',
            'published' => $post->published_at?->toIso8601String(),
        ];

        return Inertia::render('Article', [...News::article($post), 'preview' => $preview])->withViewData('meta', $meta);
    }
}
