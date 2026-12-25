<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** The printed paper as uploaded pages, with the stories marked on them. */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('epaper_editions', function (Blueprint $table) {
            $table->id();
            $table->string('date', 10)->unique();
            $table->timestamp('published_at')->nullable();
            $table->timestamps();
        });

        Schema::create('epaper_pages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('epaper_edition_id')->constrained()->cascadeOnDelete();
            $table->unsignedSmallInteger('number');
            $table->string('label', 60)->nullable();
            $table->string('path');
            $table->string('thumb');
            $table->unsignedSmallInteger('width');
            $table->unsignedSmallInteger('height');
            $table->timestamps();
            $table->unique(['epaper_edition_id', 'number']);
        });

        // Place on the page, in pixels of the stored picture
        Schema::create('epaper_stories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('epaper_page_id')->constrained()->cascadeOnDelete();
            $table->unsignedSmallInteger('x');
            $table->unsignedSmallInteger('y');
            $table->unsignedSmallInteger('w');
            $table->unsignedSmallInteger('h');
            $table->string('title', 200)->nullable();
            // Where the story goes on, usually on another page
            $table->foreignId('next_id')->nullable()->unique()->constrained('epaper_stories')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('epaper_stories');
        Schema::dropIfExists('epaper_pages');
        Schema::dropIfExists('epaper_editions');
    }
};
