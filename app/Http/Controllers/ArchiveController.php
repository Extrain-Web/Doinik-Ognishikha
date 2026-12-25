<?php

namespace App\Http\Controllers;

use App\Support\Bangla;
use App\Support\News;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class ArchiveController extends Controller
{
    public function __invoke(Request $request): Response
    {
        try {
            $date = Carbon::parse($request->query('date', now()->toDateString()))->startOfDay();
        } catch (Throwable) {
            $date = now()->startOfDay();
        }
        if ($date->isFuture()) {
            $date = now()->startOfDay();
        }

        return Inertia::render('Archive', [
            'date' => $date->toDateString(),
            'dateLabel' => Bangla::longDate($date),
            'minDate' => News::firstDay(),
            'maxDate' => now()->toDateString(),
            'items' => News::archive($date),
            ...News::sidebar(),
        ]);
    }
}
