import { Head, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { EyeIcon, MailIcon } from '../../Components/Admin/AdminIcons';

export default function Login() {
    const { site } = usePage().props;
    const [show, setShow] = useState(false);
    const form = useForm({ email: '', password: '', remember: true });

    const submit = (e) => {
        e.preventDefault();
        form.post('/admin/login');
    };

    return (
        <div className="grid min-h-screen bg-[#f4f6fa] font-body lg:grid-cols-[1.05fr_1fr]">
            <Head title={`অ্যাডমিন লগইন | ${site.name}`} />

            {/* Brand side */}
            <div className="relative hidden overflow-hidden bg-[#0f172a] p-12 text-white lg:flex lg:flex-col">
                <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-brand/40 blur-3xl" />
                <div className="absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-blue-500/20 blur-3xl" />
                <div className="relative">
                    {site.logo_footer || site.logo ? (
                        <img src={site.logo_footer || site.logo} alt={site.name} className="h-14 w-auto" />
                    ) : (
                        <p className="font-heading text-4xl font-bold">{site.name}</p>
                    )}
                    <p className="mt-2 text-slate-400">{site.tagline}</p>
                </div>
                <div className="relative mt-auto max-w-md">
                    <h2 className="font-heading text-3xl font-bold leading-snug">নিউজরুম এক জায়গায়</h2>
                    <p className="mt-3 text-slate-300">খবর প্রকাশ, ই-পেপার, বিজ্ঞাপন আর ভিজিটরের হিসাব, সবকিছু এই প্যানেল থেকে সামলান।</p>
                    <div className="mt-8 grid grid-cols-3 gap-3 text-center">
                        {['খবর', 'অ্যানালিটিক্স', 'বিজ্ঞাপন'].map((t) => (
                            <div key={t} className="rounded-xl border border-white/10 bg-white/5 px-3 py-4 text-sm">{t}</div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Form */}
            <div className="flex items-center justify-center p-6">
                <div className="w-full max-w-md">
                    <div className="mb-8 lg:hidden">
                        <p className="font-heading text-3xl font-bold text-brand">{site.name}</p>
                    </div>
                    <h1 className="text-2xl font-bold text-slate-900">অ্যাডমিন লগইন</h1>
                    <p className="mt-1 text-sm text-slate-500">আপনার অ্যাকাউন্টে প্রবেশ করুন</p>

                    <form onSubmit={submit} className="mt-8 space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8" noValidate>
                        <label className="block">
                            <span className="mb-1.5 block text-sm font-semibold text-slate-700">ইমেইল</span>
                            <span className="relative block">
                                <MailIcon size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="email"
                                    value={form.data.email}
                                    onChange={(e) => form.setData('email', e.target.value)}
                                    autoComplete="username"
                                    autoFocus
                                    placeholder="admin@example.com"
                                    className="h-11 w-full rounded-lg border border-slate-300 pl-10 pr-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
                                />
                            </span>
                            {form.errors.email && <span className="mt-1 block text-xs text-rose-600">{form.errors.email}</span>}
                        </label>
                        <label className="block">
                            <span className="mb-1.5 block text-sm font-semibold text-slate-700">পাসওয়ার্ড</span>
                            <span className="relative block">
                                <input
                                    type={show ? 'text' : 'password'}
                                    value={form.data.password}
                                    onChange={(e) => form.setData('password', e.target.value)}
                                    autoComplete="current-password"
                                    placeholder="••••••••"
                                    className="h-11 w-full rounded-lg border border-slate-300 px-3 pr-11 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
                                />
                                <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1.5 text-slate-400 hover:text-slate-700" aria-label={show ? 'পাসওয়ার্ড লুকান' : 'পাসওয়ার্ড দেখুন'}>
                                    <EyeIcon size={17} />
                                </button>
                            </span>
                            {form.errors.password && <span className="mt-1 block text-xs text-rose-600">{form.errors.password}</span>}
                        </label>
                        <div className="flex items-center justify-between text-sm">
                            <label className="flex items-center gap-2 text-slate-600">
                                <input type="checkbox" checked={form.data.remember} onChange={(e) => form.setData('remember', e.target.checked)} className="h-4 w-4 accent-[var(--color-brand)]" />
                                মনে রাখুন
                            </label>
                            <span className="text-slate-400">পাসওয়ার্ড ভুলে গেছেন?</span>
                        </div>
                        <button disabled={form.processing} className="h-11 w-full rounded-lg bg-brand font-semibold text-white transition hover:bg-brand-dark disabled:opacity-60">
                            {form.processing ? 'প্রবেশ করা হচ্ছে...' : 'লগইন করুন'}
                        </button>
                    </form>
                    <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-center text-xs text-amber-800">
                        ডেমো মোড: যেকোনো ইমেইল আর পাসওয়ার্ড দিলেই প্রবেশ করা যাবে।
                    </p>
                </div>
            </div>
        </div>
    );
}
