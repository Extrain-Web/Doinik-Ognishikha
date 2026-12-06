<?php

namespace App\Http\Controllers;

use App\Support\Bangla;
use App\Support\DemoContent;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class EpaperController extends Controller
{
    public function show(Request $request): Response
    {
        $date = $this->date($request->query('date'));
        $pages = DemoContent::epaper($date);
        $page = max(1, min(count($pages), (int) $request->query('page', 1)));

        return Inertia::render('Epaper', [
            'date' => $date->toDateString(),
            'dateLabel' => Bangla::longDate($date),
            'maxDate' => now()->toDateString(),
            'pages' => $pages,
            'page' => $page,
            // Whole edition as one PDF, once the backend can upload it
            'pdf' => null,
            'body' => DemoContent::body(),
        ]);
    }

    private function date(?string $value): Carbon
    {
        try {
            $date = Carbon::parse($value ?? now()->toDateString())->startOfDay();
        } catch (Throwable) {
            $date = now()->startOfDay();
        }

        return $date->isFuture() ? now()->startOfDay() : $date;
    }
}
