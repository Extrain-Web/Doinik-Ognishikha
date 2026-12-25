<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** One notification in the panel's bell. */
class Notice extends Model
{
    protected $guarded = ['id'];

    protected $casts = ['read_at' => 'datetime'];
}
