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

    public static function day(CarbonInterface $date): string
    {
        return self::DAYS[$date->dayOfWeek];
    }

    /** Bangla calendar used in Bangladesh (since 2019): ২ শ্রাবণ ১৪৩৩ */
    public static function banglaDate(CarbonInterface $date): string
    {
        $date = $date->copy()->startOfDay();
        $start = $date->copy()->setDate($date->year, 4, 14);
        if ($date->lt($start)) {
            $start = $start->subYear();
        }
        $left = (int) $start->diffInDays($date);
        $falgun = $start->copy()->addYear()->isLeapYear() ? 30 : 29;
        $months = ['বৈশাখ' => 31, 'জ্যৈষ্ঠ' => 31, 'আষাঢ়' => 31, 'শ্রাবণ' => 31, 'ভাদ্র' => 31, 'আশ্বিন' => 31,
            'কার্তিক' => 30, 'অগ্রহায়ণ' => 30, 'পৌষ' => 30, 'মাঘ' => 30, 'ফাল্গুন' => $falgun, 'চৈত্র' => 30];
        foreach ($months as $name => $days) {
            if ($left < $days) {
                break;
            }
            $left -= $days;
        }

        return self::digits($left + 1).' '.$name.' '.self::digits($start->year - 593);
    }

    /**
     * Hijri date by calculation: ২ সফর ১৪৪৮. The real month starts with the moon
     * sighting, so it can be a day off; `$offset` (days) corrects it.
     */
    public static function hijriDate(CarbonInterface $date, int $offset = 0): string
    {
        $julian = gmmktime(0, 0, 0, $date->month, $date->day, $date->year) / 86400 + 2440588 + $offset;
        $l = (int) $julian - 1948440 + 10632;
        $n = intdiv($l - 1, 10631);
        $l = $l - 10631 * $n + 354;
        $j = intdiv(10985 - $l, 5316) * intdiv(50 * $l, 17719) + intdiv($l, 5670) * intdiv(43 * $l, 15238);
        $l = $l - intdiv(30 - $j, 15) * intdiv(17719 * $j, 50) - intdiv($j, 16) * intdiv(15238 * $j, 43) + 29;
        $month = intdiv(24 * $l, 709);
        $names = [1 => 'মহররম', 'সফর', 'রবিউল আউয়াল', 'রবিউস সানি', 'জমাদিউল আউয়াল', 'জমাদিউস সানি',
            'রজব', 'শাবান', 'রমজান', 'শাওয়াল', 'জিলকদ', 'জিলহজ'];

        return self::digits($l - intdiv(709 * $month, 24)).' '.$names[$month].' '.self::digits(30 * $n + $j - 30);
    }

    /** ৫ মিনিট আগে; older than a week: the date */
    public static function ago(CarbonInterface $date): string
    {
        $minutes = (int) $date->diffInMinutes(now(), true);

        return match (true) {
            $minutes < 1 => 'এইমাত্র',
            $minutes < 60 => self::digits($minutes).' মিনিট আগে',
            $minutes < 1440 => self::digits(intdiv($minutes, 60)).' ঘণ্টা আগে',
            $minutes < 10080 => self::digits(intdiv($minutes, 1440)).' দিন আগে',
            default => self::date($date),
        };
    }

    /** ০৪ ডিসেম্বর ২০২৬, ০৯:১৪ পিএম */
    public static function dateTime(CarbonInterface $date): string
    {
        return self::date($date).', '.self::digits($date->format('h:i')).' '.($date->hour < 12 ? 'এএম' : 'পিএম');
    }
}
