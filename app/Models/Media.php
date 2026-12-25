<?php

namespace App\Models;

use App\Support\Bangla;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Media extends Model
{
    protected $guarded = ['id'];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /** Path on this site, as stored in posts and settings. */
    public function url(): string
    {
        return '/storage/'.$this->path;
    }

    public function row(): array
    {
        return [
            'id' => $this->id,
            'url' => $this->url(),
            'name' => $this->name,
            'size' => Bangla::digits((string) max(1, round($this->size / 1024))).' KB',
            'dimensions' => $this->width ? Bangla::digits($this->width.' × '.$this->height) : null,
            'date' => Bangla::date($this->created_at),
            'by' => $this->user?->name,
        ];
    }
}
