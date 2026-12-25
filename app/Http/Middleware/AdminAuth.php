<?php

namespace App\Http\Middleware;

use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Admin pages need a login. `AdminAuth:super_admin,admin` also checks the role.
 * The super admin's password is in .env, everyone else's in the users table.
 */
class AdminAuth
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = self::user($request);
        if (! $user) {
            $request->session()->forget(['admin', 'admin_id', 'admin_stamp']);

            return redirect()->guest(route('admin.login'));
        }
        abort_if($roles && ! in_array($user->role, $roles, true), 403);
        $request->setUserResolver(fn () => $user);

        return $next($request);
    }

    /** The logged-in newsroom person, or null. */
    public static function user(Request $request): ?User
    {
        $id = $request->hasSession() ? $request->session()->get('admin_id') : null;
        $user = $id ? User::where('active', true)->find($id) : null;

        return $user && hash_equals(self::stamp($user), (string) $request->session()->get('admin_stamp')) ? $user : null;
    }

    public static function login(Request $request, User $user): void
    {
        $request->session()->regenerate();
        self::remember($request, $user);
    }

    /** Also called after a password change, to keep that browser logged in. */
    public static function remember(Request $request, User $user): void
    {
        $request->session()->put(['admin_id' => $user->id, 'admin_stamp' => self::stamp($user)]);
    }

    /** Kept in the session, so changing the password logs that person out everywhere else. */
    private static function stamp(User $user): string
    {
        $secret = $user->isSuper() ? config('admin.email').'|'.config('admin.password') : $user->id.'|'.$user->password;

        return hash_hmac('sha256', $secret, config('app.key'));
    }
}
