<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Middleware\AdminAuth;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

/** One admin account, set by ADMIN_EMAIL and ADMIN_PASSWORD in .env. */
class AuthController extends Controller
{
    public function show(Request $request): Response|RedirectResponse
    {
        if (hash_equals(AdminAuth::stamp(), (string) $request->session()->get('admin_stamp'))) {
            return redirect()->route('admin.dashboard');
        }

        return Inertia::render('Admin/Login');
    }

    public function login(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ], [
            'email.required' => 'ইমেইল লিখুন।',
            'email.email' => 'সঠিক ইমেইল লিখুন।',
            'password.required' => 'পাসওয়ার্ড লিখুন।',
        ]);

        $email = (string) config('admin.email');
        $password = (string) config('admin.password');
        $ok = $email !== '' && $password !== ''
            && hash_equals(strtolower($email), strtolower($data['email']))
            && hash_equals($password, $data['password']);
        if (! $ok) {
            throw ValidationException::withMessages(['email' => 'ইমেইল বা পাসওয়ার্ড সঠিক নয়।']);
        }

        $request->session()->regenerate();
        $request->session()->put('admin_stamp', AdminAuth::stamp());
        $request->session()->put('admin', [
            'name' => ucfirst(strstr($data['email'], '@', true)),
            'email' => $data['email'],
            'role' => 'অ্যাডমিন',
        ]);

        return redirect()->intended(route('admin.dashboard'));
    }

    public function logout(Request $request): RedirectResponse
    {
        $request->session()->forget(['admin', 'admin_stamp']);
        $request->session()->regenerateToken();

        return redirect()->route('admin.login');
    }
}
