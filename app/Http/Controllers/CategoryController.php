<?php

namespace App\Http\Controllers;

use App\Support\News;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CategoryController extends Controller
{
    public function show(Request $request, string $slug): Response
    {
        // District filter from "আমার এলাকার খবর"
        $district = $request->query('district');
        $district = is_string($district) && $district !== '' && mb_strlen($district) <= 40 ? $district : null;

        $data = News::category($slug, $district);
        abort_if(! $data, 404);

        return Inertia::render('Category', [...$data, 'district' => $district]);
    }
}
