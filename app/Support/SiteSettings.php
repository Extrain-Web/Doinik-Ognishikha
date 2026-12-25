<?php

namespace App\Support;

use App\Models\Category;
use App\Models\Setting;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Schema;
use Throwable;

/**
 * Site settings = defaults from config/site.php, overridden by rows in the
 * `settings` table. An empty saved value falls back to the default.
 * Rows named `pages.*` (text of the information pages) are read by PageController.
 */
class SiteSettings
{
    public const CACHE_KEY = 'site_settings_v2';

    public static function all(): array
    {
        $settings = Cache::rememberForever(self::CACHE_KEY, function () {
            $settings = self::raw();

            $settings['copyright'] = strtr($settings['copyright'], [
                ':year' => Bangla::digits(date('Y')),
                ':name' => $settings['name'],
            ]);
            $settings['menu'] = self::menu();
            unset($settings['demo_content']);

            return $settings;
        });

        // Full addresses of pictures: not cached, because they carry the domain of this visit
        $settings['logo'] = self::asset($settings['logo']);
        $settings['logo_footer'] = self::asset($settings['logo_footer']) ?? $settings['logo'];
        $settings['epaper']['logo'] = self::asset($settings['epaper']['logo']);
        $settings['favicon'] = self::asset($settings['favicon']);

        // Ads with a start or end date: not part of the cached copy
        $today = now()->toDateString();
        foreach ($settings['ads'] as $key => $ad) {
            if ((! empty($ad['from']) && $today < $ad['from']) || (! empty($ad['to']) && $today > $ad['to'])) {
                $settings['ads'][$key]['active'] = false;
            }
        }

        return $settings;
    }

    public static function get(string $key, mixed $default = null): mixed
    {
        return data_get(self::all(), $key, $default);
    }

    /** Settings as they are stored: copyright with its placeholders, logo paths as saved. */
    public static function raw(): array
    {
        return self::merge(config('site'), self::saved());
    }

    /** Save many at once; an empty value goes back to the default. */
    public static function put(array $values): void
    {
        foreach ($values as $key => $value) {
            Setting::updateOrCreate(['key' => $key], ['value' => $value]);
        }
        self::flush();
    }

    public static function flush(): void
    {
        Cache::forget(self::CACHE_KEY);
    }

    /** Header menu: সর্বশেষ, the main categories (with sub-categories), then আরও. */
    private static function menu(): array
    {
        $menu = [['label' => 'সর্বশেষ', 'url' => '/category/latest']];
        try {
            $categories = Category::with('children')->whereNull('parent_id')->orderBy('position')->get();
        } catch (Throwable) {
            return $menu;
        }
        $link = fn ($c) => ['label' => $c->label, 'url' => $c->url()];
        foreach ($categories->where('menu', 'main') as $category) {
            $menu[] = $link($category) + ($category->children->isEmpty() ? [] : ['children' => $category->children->map($link)->values()->all()]);
        }
        $more = $categories->where('menu', 'more')->map($link)->values()->all();
        if ($more) {
            $menu[] = ['label' => 'আরও', 'url' => '#', 'children' => $more];
        }

        return $menu;
    }

    /** Like array_replace_recursive, but a list is replaced as a whole, and so is an ad saved in the panel. */
    private static function merge(array $base, array $over): array
    {
        foreach ($over as $key => $value) {
            $base[$key] = is_array($value) && is_array($base[$key] ?? null) && ! array_is_list($value) && empty($value['saved'])
                ? self::merge($base[$key], $value)
                : $value;
        }

        return $base;
    }

    /** Saved overrides as a nested array, empty values dropped. */
    private static function saved(): array
    {
        try {
            if (! Schema::hasTable('settings')) {
                return [];
            }

            $saved = [];
            foreach (Setting::where('key', 'not like', 'pages.%')->get() as $row) {
                if ($row->value !== null && $row->value !== '' && $row->value !== []) {
                    data_set($saved, $row->key, $row->value);
                }
            }

            return $saved;
        } catch (Throwable) {
            return [];
        }
    }

    private static function asset(?string $path): ?string
    {
        if (! $path) {
            return null;
        }

        return str_starts_with($path, 'http') ? $path : asset($path);
    }
}
