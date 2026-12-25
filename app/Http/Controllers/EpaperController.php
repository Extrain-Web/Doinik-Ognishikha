<?php

namespace App\Http\Controllers;

use App\Http\Middleware\AdminAuth;
use App\Models\EpaperEdition;
use App\Models\EpaperStory;
use App\Support\Bangla;
use App\Support\EpaperBuilder;
use App\Support\EpaperDateline;
use App\Support\News;
use App\Support\PageScan;
use App\Support\SiteSettings;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class EpaperController extends Controller
{
    public function show(Request $request): Response
    {
        $only = (bool) SiteSettings::get('epaper.upload_only', false);
        $live = EpaperEdition::live()->orderBy('date')->pluck('date');
        $asked = $request->query('date');
        // With only the printed paper: open the newest one
        $date = $this->date(is_string($asked) ? $asked : ($only ? $live->last() : null));
        $day = $date->toDateString();

        // The super admin can look at a day before it is published
        $edition = $live->contains($day) || ($request->boolean('preview') && AdminAuth::user($request)?->isSuper())
            ? EpaperEdition::where('date', $day)->first() : null;
        $pages = $edition?->sheets() ?? ($only ? [] : EpaperBuilder::pages($date));
        $first = $only ? $live->first() : min(array_filter([News::firstDay(), $live->first()]));

        return Inertia::render('Epaper', [
            'scanned' => (bool) $edition,
            'preview' => $edition && ! $edition->isLive(),
            // Days without a paper are skipped
            'previousDay' => $only ? $live->last(fn ($d) => $d < $day) : null,
            'nextDay' => $only ? $live->first(fn ($d) => $d > $day) : null,
            'skipDays' => $only,
            'days' => $only ? $live->values() : null,
            'date' => $date->toDateString(),
            'dateLabel' => Bangla::longDate($date),
            'dateline' => EpaperDateline::for($date, count($pages)),
            'minDate' => $first ?? now()->toDateString(),
            'maxDate' => $only ? ($live->last() ?? now()->toDateString()) : now()->toDateString(),
            'pages' => $pages,
        ])->withViewData('meta', $this->meta($request, $edition));
    }

    /** The marked part of a page, for the preview of a shared link. */
    public function story(Request $request, EpaperStory $story): HttpResponse
    {
        $page = $story->page;
        abort_unless($page->edition->isLive() || AdminAuth::user($request)?->isSuper(), 404);
        $picture = PageScan::crop($page, $story);
        abort_unless($picture !== null, 404);

        return response($picture, 200, ['Content-Type' => 'image/jpeg', 'Cache-Control' => 'public, max-age=3600']);
    }

    private function meta(Request $request, ?EpaperEdition $edition): array
    {
        $id = (int) $request->query('story');
        $story = $edition && $id ? EpaperStory::whereRelation('page', 'epaper_edition_id', $edition->id)->find($id) : null;
        if (! $edition) {
            return [];
        }
        $name = SiteSettings::get('name').' ই-পেপার, '.Bangla::date(Carbon::parse($edition->date));

        return $story
            ? ['title' => $story->title ?: $name, 'description' => $name, 'image' => route('epaper.story', $story->id), 'url' => route('epaper', ['date' => $edition->date, 'story' => $story->id])]
            : ['title' => $name, 'image' => $edition->pages()->first()?->url('path'), 'url' => route('epaper', ['date' => $edition->date])];
    }

    private function date(?string $value): Carbon
    {
        try {
            $date = Carbon::parse($value ?? now()->toDateString())->startOfDay();
        } catch (Throwable) {
            $date = now()->startOfDay();
        }

        // A paper prepared for tomorrow can be looked at with ?preview=1
        return $date->isFuture() && ! request()->boolean('preview') ? now()->startOfDay() : $date;
    }
}
