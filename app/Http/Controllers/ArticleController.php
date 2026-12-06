<?php

namespace App\Http\Controllers;

use App\Support\DemoContent;
use Inertia\Inertia;
use Inertia\Response;

class ArticleController extends Controller
{
    public function show(int $id): Response
    {
        $data = DemoContent::article($id);
        abort_if(! $data, 404);

        return Inertia::render('Article', $data);
    }
}
