<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\EpaperEdition;
use App\Models\EpaperPage;
use App\Models\EpaperStory;
use App\Support\Bangla;
use App\Support\PageScan;
use App\Support\SiteSettings;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

/** The printed paper: upload its pages, mark the stories, join their parts, publish the day. */
class EpaperUploadController extends Controller
{
    /** How far ahead a paper can be prepared. */
    public const DAYS_AHEAD = 7;

    /** One page, called with fetch. A page number that is taken gets the new picture and keeps its marks. */
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'date' => ['required', 'date_format:Y-m-d', 'before_or_equal:'.now()->addDays(self::DAYS_AHEAD)->toDateString()],
            'number' => ['required', 'integer', 'between:1,60'],
            'file' => ['required', 'file', 'mimes:jpg,jpeg,png,webp', 'max:18432', 'dimensions:min_width=600,min_height=600,max_width=5000,max_height=7500'],
        ], [
            'date.*' => 'তারিখটা ঠিক নেই।',
            'number.*' => 'পাতা নম্বর ১ থেকে ৬০-এর মধ্যে দিন।',
            'file.uploaded' => 'পাতাটি আপলোড হয়নি, হয়তো ফাইলটা বেশি বড়।',
            'file.mimes' => 'পাতার ছবি JPG, PNG বা WebP হতে হবে।',
            'file.max' => 'একটা পাতা সর্বোচ্চ ১৮ MB হতে পারে।',
            'file.dimensions' => 'ছবিটা বেশি ছোট বা বেশি বড়। ১৯০০ × ২৪৭০ মাপে দিলে ভালো হয়।',
            '*.required' => 'তারিখ, পাতা নম্বর আর ছবি দিন।',
        ]);

        $picture = PageScan::store($request->file('file'), $data['date']);
        $old = DB::transaction(function () use ($data, $picture) {
            $edition = EpaperEdition::firstOrCreate(['date' => $data['date']]);
            $page = $edition->pages()->where('number', $data['number'])->first();
            if (! $page) {
                $edition->pages()->create($picture + ['number' => $data['number']]);

                return [];
            }
            $old = [$page->path, $page->thumb];
            $sx = $picture['width'] / $page->width;
            $sy = $picture['height'] / $page->height;
            foreach ($page->stories as $s) {
                $s->update($this->inside(['x' => $s->x * $sx, 'y' => $s->y * $sy, 'w' => $s->w * $sx, 'h' => $s->h * $sy], $picture['width'], $picture['height']));
            }
            $page->update($picture);

            return $old;
        });
        Storage::disk('public')->delete($old);

        return response()->json(['ok' => true]);
    }

    /** Name or number. Taking another page's number swaps the two. */
    public function update(Request $request, EpaperPage $page): RedirectResponse
    {
        $data = $request->validate([
            'number' => ['required', 'integer', 'between:1,60'],
            'label' => ['nullable', 'string', 'max:60'],
        ], ['number.*' => 'পাতা নম্বর ১ থেকে ৬০-এর মধ্যে দিন।', 'label.max' => 'নামটা বেশি বড়।']);

        DB::transaction(function () use ($page, $data) {
            $from = $page->number;
            if ((int) $data['number'] !== $from) {
                $other = $page->edition->pages()->where('number', $data['number'])->first();
                $page->update(['number' => 0]);
                $other?->update(['number' => $from]);
            }
            $page->update(['number' => $data['number'], 'label' => $data['label'] ?? null]);
        });

        return back()->with('success', 'পাতাটি সেভ হয়েছে।');
    }

    public function destroy(EpaperPage $page): RedirectResponse
    {
        $edition = $page->edition;
        $page->delete();
        if (! $edition->pages()->exists()) {
            $edition->delete();
        }

        return back()->with('success', 'পাতাটি মুছে ফেলা হয়েছে।');
    }

    public function publish(Request $request): RedirectResponse
    {
        $data = $request->validate(['date' => ['required', 'date_format:Y-m-d'], 'on' => ['required', 'boolean']]);
        $edition = EpaperEdition::where('date', $data['date'])->first();
        if (! $edition || ! $edition->pages()->exists()) {
            return back()->with('error', 'আগে এই তারিখের পাতা আপলোড করুন।');
        }
        $edition->update(['published_at' => $data['on'] ? now() : null]);

        return back()->with('success', match (true) {
            ! $data['on'] => 'এই দিনের ছাপা পত্রিকা সাইট থেকে নামানো হয়েছে।',
            $edition->isLive() => 'ই-পেপার প্রকাশ হয়েছে।',
            default => 'তৈরি আছে। '.Bangla::date(now()->parse($edition->date)).' শুরু হলে নিজে থেকে সাইটে আসবে।',
        });
    }

    /** Only the printed paper, or the automatic one on days without it. */
    public function only(Request $request): RedirectResponse
    {
        $on = (bool) $request->validate(['on' => ['required', 'boolean']])['on'];
        SiteSettings::put(['epaper.upload_only' => $on]);

        return back()->with('success', $on ? 'এখন থেকে শুধু আপলোড করা পত্রিকা দেখাবে।' : 'আপলোড না থাকলে অটোমেটিক ই-পেপার দেখাবে।');
    }

    /* ---------- Stories on a page ---------- */

    public function addStory(Request $request, EpaperPage $page): RedirectResponse
    {
        $page->stories()->create($this->box($request, $page));

        return back();
    }

    public function updateStory(Request $request, EpaperStory $story): RedirectResponse
    {
        if ($request->has('title')) {
            $story->update($request->validate(['title' => ['nullable', 'string', 'max:200']], ['title.max' => 'শিরোনামটা বেশি বড়।']));
        } else {
            $story->update($this->box($request, $story->page));
        }

        return back();
    }

    public function deleteStory(EpaperStory $story): RedirectResponse
    {
        // The parts before and after it stay joined
        DB::transaction(function () use ($story) {
            $previous = $story->partBefore;
            $next = $story->next_id;
            $story->delete();
            $previous?->update(['next_id' => $next]);
        });

        return back();
    }

    /** Join two parts of a story, or (without `to`) take them apart. */
    public function link(Request $request, EpaperStory $story): RedirectResponse
    {
        $data = $request->validate(['side' => ['required', 'in:next,previous'], 'to' => ['nullable', 'integer', 'exists:epaper_stories,id']]);

        if (empty($data['to'])) {
            ($data['side'] === 'next' ? $story : $story->partBefore)?->update(['next_id' => null]);

            return back()->with('success', 'জোড়া খুলে দেওয়া হয়েছে।');
        }

        $other = EpaperStory::findOrFail($data['to']);
        [$first, $second] = $data['side'] === 'next' ? [$story, $other] : [$other, $story];
        if ($first->page->epaper_edition_id !== $second->page->epaper_edition_id) {
            throw ValidationException::withMessages(['to' => 'দুটো অংশ একই দিনের পত্রিকার হতে হবে।']);
        }
        // No circles: the first part must not come after the second
        for ($part = $second; $part; $part = $part->next_id ? EpaperStory::find($part->next_id) : null) {
            if ($part->is($first)) {
                return back()->with('error', 'এই দুটো অংশ এভাবে জোড়া দেওয়া যায় না, আগে থেকেই উল্টোভাবে জোড়া আছে।');
            }
        }
        DB::transaction(function () use ($first, $second) {
            EpaperStory::where('next_id', $second->id)->update(['next_id' => null]);
            $first->update(['next_id' => $second->id]);
        });

        return back()->with('success', 'খবরের দুটো অংশ জোড়া হয়েছে।');
    }

    private function box(Request $request, EpaperPage $page): array
    {
        $box = $request->validate(array_fill_keys(['x', 'y', 'w', 'h'], ['required', 'numeric', 'between:0,20000']));

        return $this->inside($box, $page->width, $page->height);
    }

    /** Whole pixels, not outside the page. */
    private function inside(array $box, int $width, int $height): array
    {
        $x = min(max(0, (int) round($box['x'])), $width - 20);
        $y = min(max(0, (int) round($box['y'])), $height - 20);

        return ['x' => $x, 'y' => $y, 'w' => min(max(20, (int) round($box['w'])), $width - $x), 'h' => min(max(20, (int) round($box['h'])), $height - $y)];
    }
}
