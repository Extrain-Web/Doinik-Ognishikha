<?php

namespace App\Http\Controllers;

use App\Support\DemoContent;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SearchController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $q = trim((string) $request->query('q', ''));

        return Inertia::render('Search', [
            'q' => $q,
            'results' => $q === '' ? [] : DemoContent::search($q),
            ...DemoContent::sidebar(),
        ]);
    }
}
