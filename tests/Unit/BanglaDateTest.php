<?php

namespace Tests\Unit;

use App\Support\Bangla;
use Carbon\Carbon;
use PHPUnit\Framework\TestCase;

class BanglaDateTest extends TestCase
{
    public function test_dates_match_the_printed_paper_of_17_july_2026(): void
    {
        $date = Carbon::parse('2026-07-17');
        $this->assertSame('২ শ্রাবণ ১৪৩৩', Bangla::banglaDate($date));
        $this->assertSame('২ সফর ১৪৪৮', Bangla::hijriDate($date, 1));
    }

    public function test_known_bangla_dates(): void
    {
        foreach (['2026-04-14' => '১ বৈশাখ ১৪৩৩', '2026-04-13' => '৩০ চৈত্র ১৪৩২', '2026-02-21' => '৮ ফাল্গুন ১৪৩২', '2026-12-16' => '১ পৌষ ১৪৩৩', '2028-04-13' => '৩০ চৈত্র ১৪৩৪'] as $day => $bangla) {
            $this->assertSame($bangla, Bangla::banglaDate(Carbon::parse($day)), $day);
        }
    }
}
