<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class BreakingNews extends Model
{
    protected $table = 'breaking_news';

    protected $guarded = ['id'];

    protected $casts = ['active' => 'boolean', 'ends_at' => 'datetime'];

    public function scopeRunning(Builder $query): void
    {
        $query->where('active', true)->where(fn ($q) => $q->whereNull('ends_at')->orWhere('ends_at', '>', now()));
    }
}
