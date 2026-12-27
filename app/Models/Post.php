<?php

namespace App\Models;

use App\Support\Bangla;
use App\Support\NewsHtml;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class Post extends Model
{
    use SoftDeletes;

    /** What the writer fills in; also the fields kept in `revision`. */
    public const CONTENT = [
        'title', 'kicker', 'excerpt', 'body', 'image', 'caption', 'video_url', 'category_id', 'more_categories', 'division', 'district',
        'tags', 'reporter_id', 'author', 'is_lead', 'in_slider', 'is_breaking', 'meta_title', 'meta_description',
    ];

    protected $guarded = ['id'];

    protected $casts = [
        'tags' => 'array',
        'more_categories' => 'array',
        'revision' => 'array',
        'published_at' => 'datetime',
        'submitted_at' => 'datetime',
        'breaking_at' => 'datetime',
        'is_lead' => 'boolean',
        'in_slider' => 'boolean',
        'is_breaking' => 'boolean',
        'is_demo' => 'boolean',
    ];

    protected static function booted(): void
    {
        static::saving(function (Post $post) {
            if ($post->isDirty('is_breaking')) {
                $post->breaking_at = $post->is_breaking ? now() : null;
            }
        });
        // One lead story: the one chosen last. A scheduled story takes over by itself when its time comes.
        static::saved(function (Post $post) {
            if ($post->is_lead && $post->isLive() && ($post->wasRecentlyCreated || $post->wasChanged(['is_lead', 'status', 'published_at']))) {
                static::published()->where('is_lead', true)->whereKeyNot($post->id)->get()->each->mark('is_lead', false);
            }
        });
    }

    /** Switch a homepage place on or off. A waiting edit follows, so approving it does not undo the choice. */
    public function mark(string $flag, bool $on): void
    {
        if ($this->revision) {
            $this->revision = [...$this->revision, $flag => $on];
        }
        $this->$flag = $on;
        if ($flag === 'is_breaking') {
            $this->breaking_at = $on ? now() : null;
        }
        $this->save();
    }

    /** In the breaking line: for a day after publishing, or after it was marked. */
    public function scopeBreaking(Builder $query): void
    {
        $day = now()->subDay();
        $query->published()->where('is_breaking', true)
            ->where(fn ($q) => $q->where('published_at', '>=', $day)->orWhere('breaking_at', '>=', $day))
            ->orderByRaw('case when breaking_at > published_at then breaking_at else published_at end desc');
    }

    /** The big story at the top of the homepage, if one is chosen. */
    public static function lead(): ?self
    {
        return static::published()->where('is_lead', true)->latest('published_at')->latest('id')->first();
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    /** Stories of these categories, as their main category or as an extra one. */
    public function scopeInCategories(Builder $query, iterable $ids): void
    {
        $query->where(function ($q) use ($ids) {
            $q->whereIn('posts.category_id', $ids);
            foreach ($ids as $id) {
                $q->orWhereJsonContains('posts.more_categories', (int) $id);
            }
        });
    }

    /** Main category first, then the extra ones. */
    public function categoryIds(): array
    {
        return [$this->category_id, ...($this->more_categories ?? [])];
    }

    public function writer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function reporter(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reporter_id');
    }

    public function revisionWriter(): BelongsTo
    {
        return $this->belongsTo(User::class, 'revision_by');
    }

    /** What readers can see now. A scheduled post appears by itself when its time comes. */
    public function scopePublished(Builder $query): void
    {
        $query->whereIn('posts.status', ['published', 'scheduled'])->where('posts.published_at', '<=', now());
    }

    /** The posts a person may see and edit in the panel: a reporter only their own. */
    public function scopeFor(Builder $query, User $user): void
    {
        if ($user->isReporter()) {
            $query->where(fn ($q) => $q->where('user_id', $user->id)->orWhere('reporter_id', $user->id));
        }
    }

    /** News, and edits of live news, that wait for the super admin. */
    public function scopeWaiting(Builder $query): void
    {
        $query->where(fn ($q) => $q->where('status', 'pending')->orWhere('revision_status', 'pending'));
    }

    /** Changes with every change of the text: shows whether a form or approval page is out of date. */
    public function stamp(): string
    {
        return md5(json_encode([$this->only(self::CONTENT), $this->revision, $this->published_at, $this->status]));
    }

    public function isLive(): bool
    {
        return in_array($this->status, ['published', 'scheduled'], true) && $this->published_at?->isPast();
    }

    /** Approved already, so a change by anyone but the super admin needs a new approval. */
    public function isApproved(): bool
    {
        return in_array($this->status, ['published', 'scheduled'], true);
    }

    public function shownStatus(): string
    {
        return $this->status === 'scheduled' && $this->isLive() ? 'published' : $this->status;
    }

    public function url(): string
    {
        return route('article.show', $this->id);
    }

    public function photo(): string
    {
        return $this->image ? (str_starts_with($this->image, 'http') ? $this->image : asset($this->image)) : asset('images/no-photo.svg');
    }

    public function byline(): string
    {
        return $this->reporter?->name ?: ($this->author ?: 'নিজস্ব প্রতিবেদক');
    }

    /** Body as plain paragraphs (e-paper, summaries). */
    public function paragraphs(): array
    {
        return NewsHtml::paragraphs($this->body);
    }

    public function intro(int $length = 180): string
    {
        return $this->excerpt ?: Str::limit(implode(' ', $this->paragraphs()), $length);
    }

    /** The shape every news card on the site uses. */
    public function card(): array
    {
        $text = implode(' ', $this->paragraphs());
        $published = $this->published_at ?? $this->created_at;

        return [
            'id' => $this->id,
            'title' => $this->title,
            'excerpt' => $this->intro(),
            // Fills a card; the card cuts it to the lines that fit
            'summary' => Str::limit(trim($this->excerpt.' '.$text), 700, ''),
            'kicker' => $this->kicker,
            'image' => $this->photo(),
            'video' => (bool) $this->video_url,
            'url' => $this->url(),
            'category' => $this->category->label,
            'category_url' => $this->category->url(),
            'time' => Bangla::dateTime($published),
            'date' => Bangla::date($published),
        ];
    }
}
