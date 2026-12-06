<?php

namespace App\Http\Controllers;

use App\Support\SiteSettings;
use Inertia\Inertia;
use Inertia\Response;

/** About, privacy policy, terms, advertise: text from config/pages.php. */
class PageController extends Controller
{
    public const PAGES = [
        'about' => 'about',
        'privacy' => 'privacy-policy',
        'terms' => 'terms',
        'advertise' => 'advertise',
    ];

    public function show(string $page): Response
    {
        $content = config("pages.$page");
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
            ->map(fn ($path, $key) => ['label' => config("pages.$key.title"), 'url' => '/'.$path])
            ->push(['label' => 'যোগাযোগ', 'url' => '/contact'])
            ->values();

        return Inertia::render('Page', ['page' => $content, 'links' => $links]);
    }
}
