<?php

namespace App\Http\Controllers;

use App\Support\DemoContent;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CategoryController extends Controller
{
    public function show(Request $request, string $slug): Response
    {
        $data = DemoContent::category($slug);
        abort_if(! $data, 404);

        // District filter from "আমার এলাকার খবর" (demo data is not split by district yet)
        $district = $request->query('district');
        $data['district'] = is_string($district) && mb_strlen($district) <= 40 ? $district : null;

        return Inertia::render('Category', $data);
    }
}
