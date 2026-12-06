<?php

namespace App\Http\Controllers;

use App\Models\ContactMessage;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ContactController extends Controller
{
    public function show(): Response
    {
        return Inertia::render('Contact');
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'max:150'],
            'phone' => ['nullable', 'string', 'max:30'],
            'subject' => ['required', 'string', 'max:150'],
            'message' => ['required', 'string', 'min:10', 'max:3000'],
        ], [
            'required' => ':attribute দিতে হবে।',
            'email' => 'সঠিক ইমেইল ঠিকানা দিন।',
            'min' => ':attribute কমপক্ষে :min অক্ষরের হতে হবে।',
            'max' => ':attribute সর্বোচ্চ :max অক্ষরের হতে পারে।',
        ], [
            'name' => 'নাম', 'email' => 'ইমেইল', 'phone' => 'ফোন',
            'subject' => 'বিষয়', 'message' => 'বার্তা',
        ]);

        ContactMessage::create($data + ['ip' => $request->ip()]);

        return back()->with('success', 'ধন্যবাদ! আপনার বার্তা আমরা পেয়েছি। শিগগিরই যোগাযোগ করা হবে।');
    }
}
