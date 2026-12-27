<?php

use App\Http\Controllers\Admin\AdController;
use App\Http\Controllers\Admin\AdminController;
use App\Http\Controllers\Admin\ApprovalController;
use App\Http\Controllers\Admin\AuthController;
use App\Http\Controllers\Admin\CategoryController as AdminCategoryController;
use App\Http\Controllers\Admin\EpaperController as AdminEpaperController;
use App\Http\Controllers\Admin\EpaperUploadController;
use App\Http\Controllers\Admin\MediaController;
use App\Http\Controllers\Admin\PostController;
use App\Http\Controllers\Admin\SiteController;
use App\Http\Controllers\Admin\StaffController;
use App\Http\Controllers\ArchiveController;
use App\Http\Controllers\ArticleController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\EpaperController;
use App\Http\Controllers\HitController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\PageController;
use App\Http\Controllers\SearchController;
use App\Http\Middleware\AdminAuth;
use Illuminate\Support\Facades\Route;

Route::get('/', HomeController::class)->name('home');
Route::get('/news/{id}', [ArticleController::class, 'show'])->whereNumber('id')->name('article.show');
Route::get('/category/{slug}', [CategoryController::class, 'show'])->name('category.show');
Route::get('/search', SearchController::class)->name('search');
Route::get('/archive', ArchiveController::class)->name('archive');
Route::get('/epaper', [EpaperController::class, 'show'])->name('epaper');
Route::get('/epaper/story/{story}.jpg', [EpaperController::class, 'story'])->whereNumber('story')->middleware('throttle:120,1')->name('epaper.story');

Route::get('/contact', [ContactController::class, 'show'])->name('contact');
Route::post('/contact', [ContactController::class, 'store'])->middleware('throttle:5,1')->name('contact.store');

// Information pages (footer)
foreach (PageController::PAGES as $page => $path) {
    Route::get($path, [PageController::class, 'show'])->defaults('page', $page)->name("page.$page");
}

// Reader counter (tracker.js)
Route::middleware('throttle:600,1')->group(function () {
    Route::post('/hit', [HitController::class, 'store']);
    Route::post('/hit/{id}', [HitController::class, 'leave'])->whereNumber('id');
});

// Admin panel. Three kinds of people, see App\Http\Middleware\AdminAuth.
Route::prefix('admin')->name('admin.')->group(function () {
    Route::get('login', [AuthController::class, 'show'])->name('login');
    Route::post('login', [AuthController::class, 'login'])->middleware('throttle:10,1');
    Route::post('logout', [AuthController::class, 'logout'])->name('logout');

    // Everyone in the newsroom; a reporter sees only their own news and photos
    Route::middleware(AdminAuth::class)->group(function () {
        Route::get('/', [AdminController::class, 'dashboard'])->name('dashboard');
        Route::get('posts', [PostController::class, 'index'])->name('posts');
        Route::get('posts/create', [PostController::class, 'create'])->name('posts.create');
        Route::post('posts', [PostController::class, 'store'])->name('posts.store');
        Route::post('posts/bulk', [PostController::class, 'bulk'])->name('posts.bulk');
        Route::get('posts/{id}/edit', [PostController::class, 'edit'])->whereNumber('id')->name('posts.edit');
        Route::put('posts/{id}', [PostController::class, 'update'])->whereNumber('id')->name('posts.update');
        Route::delete('posts/{id}', [PostController::class, 'destroy'])->whereNumber('id')->name('posts.destroy');
        Route::post('posts/{id}/editing', [PostController::class, 'takeOver'])->whereNumber('id');
        Route::delete('posts/{id}/editing', [PostController::class, 'release'])->whereNumber('id');
        Route::delete('posts/{id}/revision', [PostController::class, 'discard'])->whereNumber('id')->name('posts.discard');
        Route::get('news-cards', [PostController::class, 'cards'])->name('cards');
        Route::get('media', [MediaController::class, 'index'])->name('media');
        Route::post('media', [MediaController::class, 'store'])->middleware('throttle:120,1')->name('media.store');
        Route::delete('media/{id}', [MediaController::class, 'destroy'])->whereNumber('id')->name('media.destroy');
        Route::get('profile', [StaffController::class, 'profile'])->name('profile');
        Route::put('profile', [StaffController::class, 'saveProfile'])->middleware('throttle:20,1');
        Route::get('notices/{id}', [SiteController::class, 'openNotice'])->whereNumber('id')->name('notices.open');
        Route::post('notices/read', [SiteController::class, 'readNotices'])->name('notices.read');
    });

    // Admins and the super admin
    Route::middleware(AdminAuth::class.':super_admin,admin')->group(function () {
        Route::get('analytics', [AdminController::class, 'analytics'])->name('analytics');
        Route::get('categories', [AdminCategoryController::class, 'index'])->name('categories');
        Route::post('categories', [AdminCategoryController::class, 'store']);
        Route::post('categories/order', [AdminCategoryController::class, 'order']);
        Route::put('categories/{category}', [AdminCategoryController::class, 'update']);
        Route::delete('categories/{category}', [AdminCategoryController::class, 'destroy']);
        Route::get('tags', [SiteController::class, 'tags'])->name('tags');
        Route::put('tags', [SiteController::class, 'saveTrending']);
        Route::get('staff', [StaffController::class, 'index'])->name('staff');
        Route::post('staff', [StaffController::class, 'store']);
        Route::get('staff/{id}', [StaffController::class, 'show'])->whereNumber('id')->name('staff.show');
        Route::put('staff/{id}', [StaffController::class, 'update'])->whereNumber('id');
        Route::delete('staff/{id}', [StaffController::class, 'destroy'])->whereNumber('id');
        Route::get('messages', [AdminController::class, 'messages'])->name('messages');
        Route::post('messages/{message}/read', [AdminController::class, 'readMessage'])->name('messages.read');
        Route::delete('messages/{message}', [AdminController::class, 'deleteMessage']);
    });

    // Whatever reaches readers without approval is the super admin's
    Route::middleware(AdminAuth::class.':super_admin')->group(function () {
        Route::get('approvals', [ApprovalController::class, 'index'])->name('approvals');
        Route::get('approvals/{id}', [ApprovalController::class, 'show'])->whereNumber('id')->name('approvals.show');
        Route::post('approvals/{id}/approve', [ApprovalController::class, 'approve'])->whereNumber('id');
        Route::post('approvals/{id}/reject', [ApprovalController::class, 'reject'])->whereNumber('id');
        Route::post('posts/{id}/place', [PostController::class, 'place'])->whereNumber('id')->name('posts.place');
        Route::delete('posts/demo', [PostController::class, 'clearDemo']);
        Route::get('breaking', [SiteController::class, 'breaking'])->name('breaking');
        Route::post('breaking', [SiteController::class, 'addBreaking']);
        Route::put('breaking/{item}', [SiteController::class, 'updateBreaking']);
        Route::delete('breaking/{item}', [SiteController::class, 'deleteBreaking']);
        Route::get('epaper', [AdminEpaperController::class, 'index'])->name('epaper');
        Route::post('epaper/pick', [AdminEpaperController::class, 'pick']);
        Route::post('epaper/pages', [EpaperUploadController::class, 'store'])->middleware('throttle:120,1');
        Route::put('epaper/pages/{page}', [EpaperUploadController::class, 'update']);
        Route::delete('epaper/pages/{page}', [EpaperUploadController::class, 'destroy']);
        Route::post('epaper/publish', [EpaperUploadController::class, 'publish']);
        Route::post('epaper/only', [EpaperUploadController::class, 'only']);
        Route::post('epaper/pages/{page}/stories', [EpaperUploadController::class, 'addStory']);
        Route::put('epaper/stories/{story}', [EpaperUploadController::class, 'updateStory']);
        Route::delete('epaper/stories/{story}', [EpaperUploadController::class, 'deleteStory']);
        Route::post('epaper/stories/{story}/link', [EpaperUploadController::class, 'link']);
        Route::get('ads', [AdController::class, 'index'])->name('ads');
        Route::put('ads/{slot}', [AdController::class, 'update']);
        Route::put('ads/{slot}/active', [AdController::class, 'toggle']);
        Route::get('pages', [SiteController::class, 'pages'])->name('pages');
        Route::put('pages/{key}', [SiteController::class, 'savePage']);
        Route::get('settings', [SiteController::class, 'settings'])->name('settings');
        Route::put('settings', [SiteController::class, 'saveSettings']);
    });
});
