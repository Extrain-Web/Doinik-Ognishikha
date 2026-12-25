<?php

namespace App\Http\Controllers;

use App\Support\News;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SearchController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $q = mb_substr(trim($request->string('q')->toString()), 0, 100);

        return Inertia::render('Search', [
            'q' => $q,
            'results' => $q === '' ? [] : News::search($q),
            ...News::sidebar(),
        ]);
    }
}
