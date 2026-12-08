<?php

namespace App\Support;

use App\Models\Setting;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Schema;
use Throwable;

/**
 * Site settings = defaults from config/site.php, overridden by rows in the
 * `settings` table. An empty saved value falls back to the default.
 */
class SiteSettings
{
    public const CACHE_KEY = 'site_settings';

    public static function all(): array
    {
        return Cache::rememberForever(self::CACHE_KEY, function () {
            $settings = array_replace_recursive(config('site'), self::saved());

            $settings['copyright'] = strtr($settings['copyright'], [
                ':year' => Bangla::digits(date('Y')),
                ':name' => $settings['name'],
            ]);
            $settings['logo'] = self::asset($settings['logo']);
            $settings['logo_footer'] = self::asset($settings['logo_footer']) ?? $settings['logo'];
            $settings['epaper']['logo'] = self::asset($settings['epaper']['logo']);
            $settings['favicon'] = self::asset($settings['favicon']);

            return $settings;
        });
    }

    public static function get(string $key, mixed $default = null): mixed
    {
        return data_get(self::all(), $key, $default);
    }

    public static function flush(): void
    {
        Cache::forget(self::CACHE_KEY);
    }

    /** Saved overrides as a nested array, empty values dropped. */
    private static function saved(): array
    {
        try {
            if (! Schema::hasTable('settings')) {
                return [];
            }

            $saved = [];
            foreach (Setting::all() as $row) {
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
