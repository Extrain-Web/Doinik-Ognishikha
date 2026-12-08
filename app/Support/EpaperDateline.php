<?php

namespace App\Support;

use Carbon\CarbonInterface;

/** The line under the paper's name: city, day, the three dates, registration, pages, price. */
class EpaperDateline
{
    public static function for(CarbonInterface $date, int $pages): array
    {
        $paper = SiteSettings::get('epaper', []);

        return [
            // Shown in red
            'lead' => array_values(array_filter([$paper['city'] ?? null, Bangla::day($date)])),
            'rest' => array_values(array_filter([
                preg_replace('/^০/u', '', Bangla::date($date)).'ইং',
                Bangla::banglaDate($date).' বাংলা',
                Bangla::hijriDate($date, (int) ($paper['hijri_offset'] ?? 0)).' হিজরী',
                empty($paper['registration']) ? null : 'রেজি: '.$paper['registration'],
                Bangla::digits($pages).' পৃষ্ঠা',
                empty($paper['price']) ? null : 'মূল্য '.$paper['price'],
            ])),
        ];
    }
}
