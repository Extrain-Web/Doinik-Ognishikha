<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // Behind the hosting proxy (Coolify): use its headers so links are https
        $middleware->trustProxies(at: '*');

        // The reader counter is also called with sendBeacon, which cannot send the token
        $middleware->validateCsrfTokens(except: ['hit', 'hit/*']);

        $middleware->web(append: [
            \App\Http\Middleware\HandleInertiaRequests::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        // Branded error pages (404, 500 ...) when debug mode is off, or always for 404
        $exceptions->respond(function (\Symfony\Component\HttpFoundation\Response $response, \Throwable $e, Request $request) {
            $status = $response->getStatusCode();
            $show = in_array($status, [403, 404]) || (! config('app.debug') && in_array($status, [500, 503]));
            if ($show && ! $request->expectsJson()) {
                // Shared props are passed here too: a 404 for an unknown URL never runs the web middleware.
                return \Inertia\Inertia::render('Error', [
                    'status' => $status,
                    'site' => \App\Support\SiteSettings::all(),
                    'today' => \App\Support\Bangla::longDate(now()),
                    'flash' => ['success' => null],
                    'breaking' => [],
                ])
                    ->toResponse($request)
                    ->setStatusCode($status);
            }

            return $response;
        });
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );
    })->create();
