<?php

namespace App\Http\Controllers;

use App\Support\DemoContent;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function __invoke(): Response
    {
        return Inertia::render('Home', DemoContent::home());
    }
}
