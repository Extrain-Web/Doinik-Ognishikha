<?php

namespace App\Support;

use Carbon\CarbonInterface;

class Bangla
{
    private const DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

    private const MONTHS = [
        1 => 'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
        'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর',
    ];

    private const DAYS = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];

    public static function digits(string|int $value): string
    {
        return strtr((string) $value, array_combine(range(0, 9), self::DIGITS));
    }

    /** শুক্রবার, ০৪ ডিসেম্বর ২০২৬ */
    public static function longDate(CarbonInterface $date): string
    {
        return self::DAYS[$date->dayOfWeek].', '.self::date($date);
    }

    /** ০৪ ডিসেম্বর ২০২৬ */
    public static function date(CarbonInterface $date): string
    {
        return self::digits($date->format('d')).' '.self::MONTHS[$date->month].' '.self::digits($date->year);
    }

    /** ০৪ ডিসেম্বর ২০২৬, ০৯:১৪ পিএম */
    public static function dateTime(CarbonInterface $date): string
    {
        return self::date($date).', '.self::digits($date->format('h:i')).' '.($date->hour < 12 ? 'এএম' : 'পিএম');
    }
}
