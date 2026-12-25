<?php

use App\Support\DemoContent;
use Illuminate\Database\Migrations\Migration;

/** Categories for every site, and sample news until the newsroom writes its own (DEMO_CONTENT=false skips it). */
return new class extends Migration
{
    public function up(): void
    {
        DemoContent::seedCategories();
        if (config('site.demo_content')) {
            DemoContent::seedPosts();
        }
    }
};
