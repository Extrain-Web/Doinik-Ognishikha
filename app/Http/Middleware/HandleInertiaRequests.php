<?php

namespace App\Http\Middleware;

use App\Support\Bangla;
use App\Support\SiteSettings;
use Illuminate\Http\Request;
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
            'flash' => fn () => ['success' => $request->session()->get('success')],
            // Demo admin session (admin panel only)
            'admin' => fn () => $request->is('admin*') ? $request->session()->get('admin') : null,
            'adminUnread' => fn () => $request->is('admin*') && $request->session()->has('admin')
                ? \App\Models\ContactMessage::whereNull('read_at')->count()
                : 0,
        ];
    }
}
