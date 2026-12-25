<?php

namespace App\Http\Middleware;

use App\Models\ContactMessage;
use App\Models\Notice;
use App\Models\Post;
use App\Support\Bangla;
use App\Support\News;
use App\Support\SiteSettings;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'site' => fn () => SiteSettings::all(),
            'today' => fn () => Bangla::longDate(now()),
            // `id` makes the same message twice in a row show twice
            'flash' => fn () => ['id' => Str::random(8), 'success' => $request->session()->get('success'), 'error' => $request->session()->get('error')],
            'breaking' => fn () => $request->is('admin', 'admin/*') ? [] : News::breaking(),
            // Admin panel only
            'admin' => fn () => $this->admin($request),
        ];
    }

    private function admin(Request $request): ?array
    {
        $user = $request->is('admin', 'admin/*') ? AdminAuth::user($request) : null;
        if (! $user) {
            return null;
        }
        $notices = Notice::where('user_id', $user->id);

        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'photo' => $user->photo,
            'role' => $user->role,
            'role_label' => $user->roleLabel(),
            'unread_messages' => $user->isReporter() ? 0 : ContactMessage::whereNull('read_at')->count(),
            'waiting' => $user->isSuper() ? Post::waiting()->count() : 0,
            'unread' => (clone $notices)->whereNull('read_at')->count(),
            'notices' => $notices->latest('id')->limit(8)->get()->map(fn ($n) => [
                'id' => $n->id, 'type' => $n->type, 'title' => $n->title, 'text' => $n->text, 'read' => (bool) $n->read_at,
                'time' => Bangla::ago($n->created_at),
            ]),
        ];
    }
}
