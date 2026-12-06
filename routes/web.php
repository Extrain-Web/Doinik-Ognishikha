<?php

use App\Http\Controllers\Admin\AdminController;
use App\Http\Controllers\Admin\AuthController;
use App\Http\Controllers\ArchiveController;
use App\Http\Controllers\ArticleController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\EpaperController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\PageController;
use App\Http\Controllers\SearchController;
use App\Http\Middleware\AdminDemoAuth;
use Illuminate\Support\Facades\Route;

Route::get('/', HomeController::class)->name('home');
Route::get('/news/{id}', [ArticleController::class, 'show'])->whereNumber('id')->name('article.show');
Route::get('/category/{slug}', [CategoryController::class, 'show'])->name('category.show');
Route::get('/search', SearchController::class)->name('search');
Route::get('/archive', ArchiveController::class)->name('archive');
Route::get('/epaper', [EpaperController::class, 'show'])->name('epaper');

Route::get('/contact', [ContactController::class, 'show'])->name('contact');
Route::post('/contact', [ContactController::class, 'store'])->middleware('throttle:5,1')->name('contact.store');

// Information pages (footer)
foreach (PageController::PAGES as $page => $path) {
    Route::get($path, [PageController::class, 'show'])->defaults('page', $page)->name("page.$page");
}

// Admin panel (demo login: any email + password, see Admin\AuthController)
Route::prefix('admin')->name('admin.')->group(function () {
    Route::get('login', [AuthController::class, 'show'])->name('login');
    Route::post('login', [AuthController::class, 'login'])->middleware('throttle:10,1');
    Route::post('logout', [AuthController::class, 'logout'])->name('logout');

    Route::middleware(AdminDemoAuth::class)->group(function () {
        Route::get('/', [AdminController::class, 'dashboard'])->name('dashboard');
        Route::get('analytics', [AdminController::class, 'analytics'])->name('analytics');
        Route::get('posts', [AdminController::class, 'posts'])->name('posts');
        Route::get('posts/create', [AdminController::class, 'postForm'])->name('posts.create');
        Route::get('posts/{id}/edit', [AdminController::class, 'postForm'])->whereNumber('id')->name('posts.edit');
        Route::get('breaking', [AdminController::class, 'breaking'])->name('breaking');
        Route::get('categories', [AdminController::class, 'categories'])->name('categories');
        Route::get('tags', [AdminController::class, 'tags'])->name('tags');
        Route::get('epaper', [AdminController::class, 'epaper'])->name('epaper');
        Route::get('ads', [AdminController::class, 'ads'])->name('ads');
        Route::get('media', [AdminController::class, 'media'])->name('media');
        Route::get('pages', [AdminController::class, 'pages'])->name('pages');
        Route::get('messages', [AdminController::class, 'messages'])->name('messages');
        Route::post('messages/{message}/read', [AdminController::class, 'readMessage'])->name('messages.read');
        Route::get('settings', [AdminController::class, 'settings'])->name('settings');
        // Every admin form posts here until the backend stores things
        Route::post('demo-save', [AdminController::class, 'demoSave'])->name('demo-save');
    });
});
