<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

/** A story marked on an uploaded page. A long one is a chain of parts through `next_id`. */
class EpaperStory extends Model
{
    protected $guarded = ['id'];

    public function page(): BelongsTo
    {
        return $this->belongsTo(EpaperPage::class, 'epaper_page_id');
    }

    public function partBefore(): HasOne
    {
        return $this->hasOne(self::class, 'next_id');
    }
}
