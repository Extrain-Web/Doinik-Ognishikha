<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Storage;

/** One uploaded page. Always a JPEG in RGB, in storage/app/public/epaper. */
class EpaperPage extends Model
{
    protected $guarded = ['id'];

    protected static function booted(): void
    {
        static::deleted(fn (EpaperPage $page) => Storage::disk('public')->delete([$page->path, $page->thumb]));
    }

    public function edition(): BelongsTo
    {
        return $this->belongsTo(EpaperEdition::class, 'epaper_edition_id');
    }

    public function stories(): HasMany
    {
        return $this->hasMany(EpaperStory::class)->orderBy('id');
    }

    public function url(string $file): string
    {
        return asset('storage/'.$this->$file);
    }
}
