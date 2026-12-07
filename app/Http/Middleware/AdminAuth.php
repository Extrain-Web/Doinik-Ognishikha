<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/** Admin pages need a login made with the current ADMIN_EMAIL / ADMIN_PASSWORD. */
class AdminAuth
{
    public function handle(Request $request, Closure $next): Response
    {
        if (! hash_equals(self::stamp(), (string) $request->session()->get('admin_stamp'))) {
            $request->session()->forget(['admin', 'admin_stamp']);

            return redirect()->guest(route('admin.login'));
        }

        return $next($request);
    }

    /** Kept in the session, so changing the password logs everyone out. */
    public static function stamp(): string
    {
        return hash_hmac('sha256', config('admin.email').'|'.config('admin.password'), config('app.key'));
    }
}
