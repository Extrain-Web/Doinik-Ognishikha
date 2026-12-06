<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * DEMO LOGIN: any email and password are accepted, so the admin design can be
 * reviewed before the backend exists. Replace with real authentication
 * (users table + Auth::attempt) before the site goes live.
 */
class AuthController extends Controller
{
    public function show(Request $request): Response|RedirectResponse
    {
        if ($request->session()->has('admin')) {
            return redirect()->route('admin.dashboard');
        }

        return Inertia::render('Admin/Login');
    }

    public function login(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required'],
        ], [
            'email.required' => 'ইমেইল লিখুন।',
            'email.email' => 'সঠিক ইমেইল লিখুন।',
            'password.required' => 'পাসওয়ার্ড লিখুন।',
        ]);

        $request->session()->regenerate();
        $request->session()->put('admin', [
            'name' => ucfirst(strstr($data['email'], '@', true)),
            'email' => $data['email'],
            'role' => 'অ্যাডমিন',
        ]);

        return redirect()->intended(route('admin.dashboard'));
    }

    public function logout(Request $request): RedirectResponse
    {
        $request->session()->forget('admin');
        $request->session()->regenerateToken();

        return redirect()->route('admin.login');
    }
}
