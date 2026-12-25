<?php

namespace App\Http\Controllers;

use App\Models\Setting;
use App\Support\SiteSettings;
use Inertia\Inertia;
use Inertia\Response;

/** About, privacy policy, terms, advertise: defaults in config/pages.php, changed in the panel. */
class PageController extends Controller
{
    public const PAGES = [
        'about' => 'about',
        'privacy' => 'privacy-policy',
        'terms' => 'terms',
        'advertise' => 'advertise',
    ];

    /** Text saved in the panel, or the default from config/pages.php. */
    public static function content(string $page): ?array
    {
        return Setting::where('key', "pages.$page")->first()?->value ?: config("pages.$page");
    }

    public function show(string $page): Response
    {
        $content = self::content($page);
        abort_if(! $content, 404);

        $site = SiteSettings::all();
        $replace = [
            ':name' => $site['name'],
            ':email' => $site['contact']['email'],
            ':phone' => $site['contact']['phone'],
            ':address' => $site['contact']['address'],
            ':ad_phone' => $site['contact']['ad_phone'],
            ':ad_email' => $site['contact']['ad_email'],
        ];
        array_walk_recursive($content, function (&$text) use ($replace) {
            $text = strtr($text, $replace);
        });

        $links = collect(self::PAGES)
            ->map(fn ($path, $key) => ['label' => self::content($key)['title'], 'url' => '/'.$path])
            ->push(['label' => 'যোগাযোগ', 'url' => '/contact'])
            ->values();

        return Inertia::render('Page', ['page' => $content, 'links' => $links]);
    }
}
