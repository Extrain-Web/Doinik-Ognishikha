<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Middleware\AdminAuth;
use App\Models\Post;
use App\Models\User;
use App\Support\Bangla;
use App\Support\Stats;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Reporters and admins: their details, and what each reporter published and how
 * much it was read. Admins manage reporters; only the super admin manages admins.
 */
class StaffController extends Controller
{
    public function index(Request $request): Response
    {
        $people = User::where('role', 'reporter')
            ->when($request->user()->isSuper(), fn ($q) => $q->orWhere('role', 'admin'))
            ->orderByDesc('active')->orderBy('name')->get();
        // Numbers of all bylines in one query
        $totals = Post::published()->whereNotNull('reporter_id')->groupBy('reporter_id')->toBase()
            ->selectRaw('reporter_id, count(*) as posts, sum(views) as views, max(published_at) as last')->get()->keyBy('reporter_id');

        return Inertia::render('Admin/Staff', [
            'people' => $people->map(fn ($u) => [
                ...$this->row($u),
                'posts' => (int) ($totals[$u->id]->posts ?? 0),
                'views' => (int) ($totals[$u->id]->views ?? 0),
                'last' => isset($totals[$u->id]) ? Bangla::ago(now()->parse($totals[$u->id]->last)) : null,
            ]),
        ]);
    }

    /** One reporter's report; also the reporter's own dashboard. */
    public function show(Request $request, int $id): Response
    {
        $viewer = $request->user();
        $person = $this->find($viewer, $id);
        $days = Stats::range($request->query('days'));
        $live = fn () => Post::published()->where('reporter_id', $person->id);
        $from = now()->startOfDay()->subDays($days - 1);
        $posts = Stats::posts($days, 20, reporter: $person->id);
        $total = $live()->count();
        $views = (int) $live()->sum('views');
        $mine = Post::for($person)->toBase()->selectRaw('status, count(*) as n')->groupBy('status')->pluck('n', 'status');

        return Inertia::render('Admin/Reporter', [
            'person' => $this->row($person),
            'self' => $viewer->id === $person->id,
            'days' => $days,
            'stats' => [
                'posts' => $total,
                'posts_range' => $live()->where('published_at', '>=', $from)->count(),
                'views' => $views,
                'views_range' => Stats::reporterViews($person->id, $days),
                'average' => $total ? (int) round($views / $total) : 0,
                'waiting' => (int) ($mine['pending'] ?? 0) + Post::for($person)->where('revision_status', 'pending')->count(),
                'returned' => (int) ($mine['rejected'] ?? 0) + Post::for($person)->where('revision_status', 'rejected')->count(),
                'drafts' => (int) ($mine['draft'] ?? 0),
            ],
            'daily' => Stats::reporterDaily($person->id, $days),
            'posts' => $posts,
            'best' => $live()->with('category')->orderByDesc('views')->orderByDesc('published_at')->first()?->only(['id', 'title', 'views']),
            'categories' => Stats::reporterCategories($person->id),
            'todo' => $viewer->id === $person->id ? Post::for($person)->with('category')
                ->where(fn ($q) => $q->whereIn('status', ['rejected', 'pending', 'draft'])->orWhereNotNull('revision_status'))
                ->latest('updated_at')->limit(8)->get()->map(fn ($p) => [
                    'id' => $p->id, 'title' => $p->title, 'status' => $p->shownStatus(), 'revision' => $p->revision_status,
                    'note' => $p->status === 'rejected' || $p->revision_status === 'rejected' ? $p->review_note : null,
                ]) : [],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $user = User::create($this->data($request));

        return back()->with('success', $user->name.' যোগ হয়েছেন। ইমেইল আর পাসওয়ার্ড দিয়ে এখনই লগইন করতে পারবেন।');
    }

    public function update(Request $request, int $id): RedirectResponse
    {
        $person = $this->find($request->user(), $id, manage: true);
        $data = $this->data($request, $person);
        if (! $data['password']) {
            unset($data['password']);
        }
        $person->update($data);

        return back()->with('success', 'তথ্য সেভ হয়েছে।');
    }

    /** Somebody who wrote news is switched off, not deleted, so the bylines stay. */
    public function destroy(Request $request, int $id): RedirectResponse
    {
        $person = $this->find($request->user(), $id, manage: true);
        if (Post::withTrashed()->where('reporter_id', $id)->orWhere('user_id', $id)->exists()) {
            $person->update(['active' => false]);

            return redirect()->route('admin.staff')->with('success', $person->name.'-এর খবর আছে, তাই মোছা হয়নি। অ্যাকাউন্ট বন্ধ করা হয়েছে, আর লগইন করতে পারবেন না।');
        }
        $person->delete();

        return redirect()->route('admin.staff')->with('success', $person->name.' মুছে ফেলা হয়েছে।');
    }

    public function profile(Request $request): Response
    {
        return Inertia::render('Admin/Profile', ['person' => $this->row($request->user())]);
    }

    public function saveProfile(Request $request): RedirectResponse
    {
        $user = $request->user();
        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'phone' => ['nullable', 'string', 'max:30'],
            'photo' => ['nullable', 'string', 'max:300', 'regex:#^/storage/#'],
            'bio' => ['nullable', 'string', 'max:1000'],
            'current_password' => ['nullable', 'string'],
            'password' => ['nullable', 'string', 'min:8', 'max:200', 'confirmed'],
        ], ['name.required' => 'নাম লিখুন।', 'password.min' => 'পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের দিন।', 'password.confirmed' => 'দুই ঘরের নতুন পাসওয়ার্ড মেলেনি।']);

        // The super admin's password is fixed in .env
        if (! $user->isSuper() && ! empty($data['password'])) {
            if (! Hash::check((string) $data['current_password'], $user->password)) {
                throw ValidationException::withMessages(['current_password' => 'এখনকার পাসওয়ার্ড সঠিক নয়।']);
            }
            $user->password = $data['password'];
        }
        $user->fill(collect($data)->only(['name', 'phone', 'photo', 'bio'])->all())->save();
        AdminAuth::remember($request, $user);

        return back()->with('success', 'প্রোফাইল সেভ হয়েছে।');
    }

    private function find(User $viewer, int $id, bool $manage = false): User
    {
        $person = User::findOrFail($id);
        $own = $viewer->id === $person->id && ! $manage;
        $below = $person->role === 'reporter' ? ! $viewer->isReporter() : $person->role === 'admin' && $viewer->isSuper();
        abort_unless($own || $below, 403);

        return $person;
    }

    private function data(Request $request, ?User $person = null): array
    {
        $request->merge(['email' => strtolower(trim((string) $request->input('email')))]);
        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'max:150', Rule::unique('users')->ignore($person), Rule::notIn([strtolower((string) config('admin.email'))])],
            'password' => [$person ? 'nullable' : 'required', 'string', 'min:8', 'max:200'],
            'role' => ['required', Rule::in($request->user()->isSuper() ? ['admin', 'reporter'] : ['reporter'])],
            'active' => ['boolean'],
            'phone' => ['nullable', 'string', 'max:30'],
            'photo' => ['nullable', 'string', 'max:300', 'regex:#^/storage/#'],
            'designation' => ['nullable', 'string', 'max:100'],
            'division' => ['nullable', 'string', 'max:40'],
            'district' => ['nullable', 'string', 'max:60'],
            'beat' => ['nullable', 'string', 'max:150'],
            'bio' => ['nullable', 'string', 'max:1000'],
            'joined_at' => ['nullable', 'date'],
        ], [
            'name.required' => 'নাম লিখুন।',
            'email.required' => 'ইমেইল লিখুন, এটা দিয়েই লগইন হবে।',
            'email.email' => 'সঠিক ইমেইল লিখুন।',
            'email.unique' => 'এই ইমেইল আরেকজনের নামে আছে।',
            'email.not_in' => 'এই ইমেইল সুপার অ্যাডমিনের।',
            'password.required' => 'একটা পাসওয়ার্ড দিন।',
            'password.min' => 'পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের দিন।',
            'role.in' => 'শুধু সুপার অ্যাডমিন অ্যাডমিন যোগ করতে পারেন।',
        ]);
        $data['password'] ??= null;

        return $data;
    }

    private function row(User $user): array
    {
        return [
            ...$user->only(['id', 'name', 'email', 'phone', 'photo', 'designation', 'division', 'district', 'beat', 'bio', 'active', 'role']),
            'role_label' => $user->roleLabel(),
            'joined_at' => $user->joined_at?->toDateString(),
            'joined' => $user->joined_at ? Bangla::date($user->joined_at) : null,
            'last_login' => $user->last_login_at ? Bangla::ago($user->last_login_at) : null,
        ];
    }
}
