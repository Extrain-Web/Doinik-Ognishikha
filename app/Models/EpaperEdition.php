<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** One day's printed paper, uploaded page by page. */
class EpaperEdition extends Model
{
    protected $guarded = ['id'];

    protected $casts = ['published_at' => 'datetime'];

    public function pages(): HasMany
    {
        return $this->hasMany(EpaperPage::class)->orderBy('number');
    }

    /** Open to readers. Tomorrow's paper may be published tonight: it appears at midnight. */
    public function scopeLive(Builder $query): void
    {
        $query->whereNotNull('published_at')->where('date', '<=', now()->toDateString())->has('pages');
    }

    public function isLive(): bool
    {
        return $this->published_at !== null && $this->date <= now()->toDateString();
    }

    /** Pages with their marked stories, as the site and the panel show them. */
    public function sheets(): array
    {
        $pages = $this->pages()->with(['stories', 'stories.partBefore'])->get();
        $last = $pages->max('number');

        return $pages->map(function (EpaperPage $p) use ($last) {
            $name = $p->label ?: match (true) {
                $p->number === 1 => 'প্রথম পাতা',
                $p->number === $last => 'শেষের পাতা',
                default => null,
            };

            return [
                'id' => $p->id, 'number' => $p->number, 'label' => $name, 'own_label' => $p->label,
                'image' => $p->url('path'), 'thumb' => $p->url('thumb'), 'w' => $p->width, 'h' => $p->height,
                'regions' => $p->stories->map(fn (EpaperStory $s) => [
                    'id' => $s->id, 'x' => $s->x, 'y' => $s->y, 'w' => $s->w, 'h' => $s->h,
                    'title' => $s->title, 'next' => $s->next_id, 'previous' => $s->partBefore?->id,
                    'article' => [
                        'id' => $s->id,
                        'title' => $s->title ?: trim(($name ?? '').' '.'খবর'),
                        'url' => route('epaper', ['date' => $this->date, 'story' => $s->id]),
                    ],
                ])->values()->all(),
            ];
        })->values()->all();
    }
}
