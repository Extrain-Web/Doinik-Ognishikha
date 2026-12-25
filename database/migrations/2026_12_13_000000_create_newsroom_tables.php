<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('role', 20)->default('reporter')->index(); // super_admin, admin, reporter
            $table->boolean('active')->default(true);
            $table->string('phone', 30)->nullable();
            $table->string('photo')->nullable();
            $table->string('designation', 100)->nullable();
            $table->string('division', 40)->nullable(); // category slug, e.g. dhaka
            $table->string('district', 60)->nullable();
            $table->string('beat', 150)->nullable(); // topics the reporter covers
            $table->text('bio')->nullable();
            $table->date('joined_at')->nullable();
            $table->timestamp('last_login_at')->nullable();
        });

        Schema::create('categories', function (Blueprint $table) {
            $table->id();
            $table->string('slug', 60)->unique();
            $table->string('label', 80);
            $table->foreignId('parent_id')->nullable()->constrained('categories')->restrictOnDelete();
            $table->string('menu', 10)->default('none'); // main, more, none
            $table->unsignedInteger('position')->default(0);
            $table->timestamps();
        });

        Schema::create('posts', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('kicker', 100)->nullable();
            $table->text('excerpt')->nullable();
            $table->longText('body');
            $table->string('image', 500)->nullable();
            $table->string('caption')->nullable();
            $table->string('video_url', 300)->nullable();
            $table->foreignId('category_id')->constrained()->restrictOnDelete();
            $table->string('division', 40)->nullable()->index();
            $table->string('district', 60)->nullable();
            $table->json('tags')->nullable();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete(); // who wrote it in the panel
            $table->foreignId('reporter_id')->nullable()->constrained('users')->nullOnDelete(); // whose byline
            $table->string('author', 100)->nullable(); // byline when there is no reporter
            $table->string('status', 12)->default('draft'); // draft, pending, rejected, published, scheduled
            $table->timestamp('published_at')->nullable();
            $table->timestamp('submitted_at')->nullable();
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->text('review_note')->nullable();
            // Edit of a live post that waits for approval; the live text stays until then
            $table->json('revision')->nullable();
            $table->string('revision_status', 10)->nullable(); // pending, rejected
            $table->foreignId('revision_by')->nullable()->constrained('users')->nullOnDelete();
            $table->boolean('is_lead')->default(false);
            $table->boolean('in_slider')->default(false);
            $table->boolean('is_breaking')->default(false);
            $table->string('meta_title')->nullable();
            $table->string('meta_description', 300)->nullable();
            $table->unsignedBigInteger('views')->default(0);
            $table->boolean('is_demo')->default(false);
            $table->timestamps();
            $table->softDeletes();
            $table->index(['status', 'published_at']);
            $table->index(['category_id', 'published_at']);
        });

        Schema::create('breaking_news', function (Blueprint $table) {
            $table->id();
            $table->string('text', 300);
            $table->string('url', 500)->nullable();
            $table->boolean('active')->default(true);
            $table->timestamp('ends_at')->nullable();
            $table->unsignedInteger('position')->default(0);
            $table->timestamps();
        });

        Schema::create('media', function (Blueprint $table) {
            $table->id();
            $table->string('path');
            $table->string('name');
            $table->unsignedInteger('size');
            $table->unsignedInteger('width')->nullable();
            $table->unsignedInteger('height')->nullable();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('notices', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('type', 20); // submitted, approved, rejected
            $table->string('title');
            $table->string('text', 500)->nullable();
            $table->string('url');
            $table->timestamp('read_at')->nullable();
            $table->timestamps();
            $table->index(['user_id', 'read_at']);
        });

        // One row per page opened by a reader
        Schema::create('visits', function (Blueprint $table) {
            $table->id();
            $table->char('visitor', 32);
            $table->unsignedBigInteger('post_id')->nullable();
            $table->string('path', 200);
            $table->string('source', 20)->nullable(); // only on the first page of a visit
            $table->string('device', 10);
            $table->unsignedSmallInteger('seconds')->default(0);
            $table->timestamp('created_at')->index();
            $table->index(['post_id', 'created_at']);
            $table->index(['visitor', 'created_at']);
        });

        // Story chosen by hand for one place of the automatic e-paper
        Schema::create('epaper_picks', function (Blueprint $table) {
            $table->id();
            $table->date('date');
            $table->unsignedTinyInteger('page');
            $table->unsignedTinyInteger('region');
            $table->foreignId('post_id')->constrained()->cascadeOnDelete();
            $table->unique(['date', 'page', 'region']);
        });
    }

    public function down(): void
    {
        foreach (['epaper_picks', 'visits', 'notices', 'media', 'breaking_news', 'posts', 'categories'] as $table) {
            Schema::dropIfExists($table);
        }
        Schema::table('users', function (Blueprint $table) {
            $table->dropIndex(['role']);
            $table->dropColumn(['role', 'active', 'phone', 'photo', 'designation', 'division', 'district', 'beat', 'bio', 'joined_at', 'last_login_at']);
        });
    }
};
