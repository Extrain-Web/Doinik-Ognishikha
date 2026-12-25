<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Middleware\AdminAuth;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

/** Super admin: ADMIN_EMAIL and ADMIN_PASSWORD in .env. Admins and reporters: added in the panel. */
class AuthController extends Controller
{
    public function show(Request $request): Response|RedirectResponse
    {
        if (AdminAuth::user($request)) {
            return redirect()->route('admin.dashboard');
        }

        return Inertia::render('Admin/Login');
    }

    public function login(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string', 'max:200'],
        ], [
            'email.required' => 'ইমেইল লিখুন।',
            'email.email' => 'সঠিক ইমেইল লিখুন।',
            'password.required' => 'পাসওয়ার্ড লিখুন।',
        ]);

        $user = $this->superAdmin($data) ?? $this->staff($data);
        if (! $user) {
            throw ValidationException::withMessages(['email' => 'ইমেইল বা পাসওয়ার্ড সঠিক নয়।']);
        }

        $user->update(['last_login_at' => now()]);
        AdminAuth::login($request, $user);

        return redirect()->intended(route('admin.dashboard'));
    }

    public function logout(Request $request): RedirectResponse
    {
        $request->session()->forget(['admin', 'admin_id', 'admin_stamp']);
        $request->session()->regenerateToken();

        return redirect()->route('admin.login');
    }

    private function superAdmin(array $data): ?User
    {
        $email = (string) config('admin.email');
        $password = (string) config('admin.password');
        $ok = $email !== '' && $password !== ''
            && hash_equals(strtolower($email), strtolower($data['email']))
            && hash_equals($password, $data['password']);

        return $ok ? User::superAdmin() : null;
    }

    private function staff(array $data): ?User
    {
        $user = User::where('role', '!=', 'super_admin')->where('active', true)->where('email', strtolower($data['email']))->first();

        return $user && Hash::check($data['password'], $user->password) ? $user : null;
    }
}
