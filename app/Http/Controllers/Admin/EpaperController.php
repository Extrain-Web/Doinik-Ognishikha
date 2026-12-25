<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\EpaperEdition;
use App\Models\EpaperPick;
use App\Models\Post;
use App\Support\Bangla;
use App\Support\EpaperBuilder;
use App\Support\EpaperDateline;
use App\Support\News;
use App\Support\SiteSettings;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

/**
 * The e-paper page of the panel. Automatic: check a day's pages and change a story by hand.
 * Uploaded: EpaperUploadController saves what is done there.
 */
class EpaperController extends Controller
{
    public function index(Request $request): Response
    {
        $mode = $request->query('mode');
        if (! in_array($mode, ['auto', 'upload'], true)) {
            $mode = SiteSettings::get('epaper.upload_only', false) || EpaperEdition::exists() ? 'upload' : 'auto';
        }
        if ($mode === 'upload') {
            return $this->upload($request);
        }
        $date = $this->date($request);
        $pages = EpaperBuilder::pages($date);
        $first = Carbon::parse(News::firstDay());

        return Inertia::render('Admin/Epaper', [
            'mode' => 'auto',
            'date' => $date->toDateString(),
            'minDate' => $first->toDateString(),
            'maxDate' => now()->toDateString(),
            'dateLabel' => Bangla::longDate($date),
            'pages' => $pages,
            'dateline' => EpaperDateline::for($date, count($pages)),
            'picks' => EpaperPick::whereDate('date', $date->toDateString())->get()->map(fn ($p) => $p->page.'-'.$p->region),
            // Stories that may be placed: published up to that day
            'choices' => Post::published()->where('published_at', '<=', $date->copy()->endOfDay())
                ->orderByDesc('published_at')->limit(200)->get(['id', 'title']),
            'editions' => collect(range(0, 6))->map(fn ($d) => now()->startOfDay()->subDays($d))->filter(fn ($d) => $d->gte($first))
                ->map(fn ($d) => ['date' => $d->toDateString(), 'label' => Bangla::longDate($d)])->values(),
        ]);
    }

    /** The printed paper of a day, also one that is prepared ahead. */
    private function upload(Request $request): Response
    {
        $last = now()->startOfDay()->addDays(EpaperUploadController::DAYS_AHEAD);
        $value = $request->query('date');
        $date = is_string($value) && preg_match('/^\d{4}-\d{2}-\d{2}$/', $value) ? Carbon::parse($value)->startOfDay()->min($last) : now()->startOfDay();
        $edition = EpaperEdition::where('date', $date->toDateString())->first();

        return Inertia::render('Admin/Epaper', [
            'mode' => 'upload',
            'date' => $date->toDateString(),
            'dateLabel' => Bangla::longDate($date),
            'today' => now()->toDateString(),
            'maxDate' => $last->toDateString(),
            'published' => (bool) $edition?->published_at,
            'live' => (bool) $edition?->isLive(),
            'only' => (bool) SiteSettings::get('epaper.upload_only', false),
            'sheets' => $edition?->sheets() ?? [],
            'labels' => Category::whereNull('parent_id')->orderBy('position')->pluck('label'),
            'editions' => EpaperEdition::withCount('pages')->orderByDesc('date')->limit(14)->get()->map(fn ($e) => [
                'date' => $e->date, 'label' => Bangla::longDate(Carbon::parse($e->date)), 'pages' => $e->pages_count,
                'state' => ! $e->published_at ? 'draft' : ($e->isLive() ? 'live' : 'waiting'),
            ]),
        ]);
    }

    /** Put a story in one place of a page, or give the place back to the automatic choice. */
    public function pick(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'date' => ['required', 'date_format:Y-m-d', 'before_or_equal:today'],
            'page' => ['required', 'integer', 'between:1,20'],
            'region' => ['required', 'integer', 'between:0,20'],
            'post_id' => ['nullable', 'integer', Rule::exists('posts', 'id')->whereNull('deleted_at')],
        ]);
        $place = fn () => EpaperPick::whereDate('date', $data['date'])->where('page', $data['page'])->where('region', $data['region']);
        $place()->delete();
        if (! empty($data['post_id'])) {
            // A story has one place in the paper
            EpaperPick::whereDate('date', $data['date'])->where('post_id', $data['post_id'])->delete();
            EpaperPick::create(['date' => $data['date'], 'page' => $data['page'], 'region' => $data['region'], 'post_id' => $data['post_id']]);
        }

        return back()->with('success', empty($data['post_id']) ? 'জায়গাটা আবার অটোমেটিক হয়েছে।' : 'ই-পেপারে খবরটি বসেছে।');
    }

    private function date(Request $request): Carbon
    {
        $value = $request->query('date');
        $date = is_string($value) && preg_match('/^\d{4}-\d{2}-\d{2}$/', $value) ? Carbon::parse($value) : now();

        return $date->isFuture() ? now()->startOfDay() : $date->startOfDay();
    }
}
