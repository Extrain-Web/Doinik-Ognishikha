import { useEffect, useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { bn } from '../utils';
import {
    BellIcon, BoltIcon, ChartIcon, CheckIcon, CloseIcon, DashboardIcon, ExternalIcon, FileIcon, FolderIcon, ImageIcon,
    LogoutIcon, MailIcon, MegaphoneIcon, MenuIcon, NewsIcon, PaperIcon, PlusIcon, SearchIcon, SettingsIcon, TagIcon,
} from '../Components/Admin/AdminIcons';

const NAV = [
    { group: 'মূল', items: [
        { label: 'ড্যাশবোর্ড', href: '/admin', icon: DashboardIcon, exact: true },
        { label: 'অ্যানালিটিক্স', href: '/admin/analytics', icon: ChartIcon },
    ] },
    { group: 'কনটেন্ট', items: [
        { label: 'সব খবর', href: '/admin/posts', icon: NewsIcon, exact: true, also: '/admin/posts/' , not: '/admin/posts/create' },
        { label: 'নতুন খবর', href: '/admin/posts/create', icon: PlusIcon },
        { label: 'ব্রেকিং নিউজ', href: '/admin/breaking', icon: BoltIcon },
        { label: 'ক্যাটাগরি', href: '/admin/categories', icon: FolderIcon },
        { label: 'ট্যাগ ও ট্রেন্ডিং', href: '/admin/tags', icon: TagIcon },
        { label: 'ই-পেপার', href: '/admin/epaper', icon: PaperIcon },
        { label: 'মিডিয়া', href: '/admin/media', icon: ImageIcon },
    ] },
    { group: 'আয়', items: [
        { label: 'বিজ্ঞাপন', href: '/admin/ads', icon: MegaphoneIcon },
    ] },
    { group: 'সাইট', items: [
        { label: 'পেজ', href: '/admin/pages', icon: FileIcon },
        { label: 'মেসেজ', href: '/admin/messages', icon: MailIcon, badge: 'unread' },
        { label: 'সেটিংস', href: '/admin/settings', icon: SettingsIcon },
    ] },
];

function isActive(item, url) {
    const path = url.split('?')[0];
    if (item.not && path.startsWith(item.not)) return false;
    if (item.exact) return path === item.href || (item.also && path.startsWith(item.also));
    return path.startsWith(item.href);
}

function Sidebar({ onClose }) {
    const { url, props } = usePage();
    const { site, adminUnread } = props;
    return (
        <div className="flex h-full flex-col bg-[#0f172a] text-slate-300">
            <div className="flex h-16 items-center justify-between gap-2 border-b border-white/10 px-5">
                <Link href="/admin" className="min-w-0">
                    <span className="block truncate font-heading text-xl font-bold text-white">{site.name}</span>
                    <span className="block text-[11px] tracking-wider text-slate-400">অ্যাডমিন প্যানেল</span>
                </Link>
                {onClose && (
                    <button onClick={onClose} className="rounded-lg p-1.5 hover:bg-white/10 lg:hidden" aria-label="মেনু বন্ধ করুন">
                        <CloseIcon />
                    </button>
                )}
            </div>
            <nav className="thin-scrollbar flex-1 overflow-y-auto px-3 py-4" aria-label="অ্যাডমিন মেনু">
                {NAV.map((g) => (
                    <div key={g.group} className="mb-5">
                        <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">{g.group}</p>
                        {g.items.map((item) => {
                            const active = isActive(item, url);
                            const count = item.badge === 'unread' ? adminUnread : 0;
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={onClose}
                                    className={`relative mb-0.5 flex items-center gap-3 rounded-lg px-3 py-2 text-[15px] transition ${active ? 'bg-white/10 font-semibold text-white' : 'hover:bg-white/5 hover:text-white'}`}
                                >
                                    {active && <span className="absolute inset-y-1.5 left-0 w-1 rounded-r bg-brand" />}
                                    <item.icon size={18} className={active ? 'text-white' : 'text-slate-400'} />
                                    {item.label}
                                    {count > 0 && <span className="ml-auto rounded-full bg-brand px-1.5 text-xs font-bold text-white">{bn(count)}</span>}
                                </Link>
                            );
                        })}
                    </div>
                ))}
            </nav>
            <a href="/" target="_blank" rel="noopener" className="m-3 flex items-center justify-center gap-2 rounded-lg border border-white/15 py-2 text-sm hover:bg-white/5 hover:text-white">
                <ExternalIcon size={16} /> সাইট দেখুন
            </a>
        </div>
    );
}

function Toast() {
    const { flash } = usePage().props;
    const [msg, setMsg] = useState(null);
    useEffect(() => {
        if (!flash?.success) return;
        setMsg(flash.success);
        const t = setTimeout(() => setMsg(null), 4000);
        return () => clearTimeout(t);
    }, [flash]);
    if (!msg) return null;
    return (
        <div role="status" className="fixed bottom-5 right-5 z-50 flex max-w-sm items-start gap-3 rounded-xl bg-slate-900 px-4 py-3 text-sm text-white shadow-2xl">
            <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-500"><CheckIcon size={13} strokeWidth={3} /></span>
            {msg}
            <button onClick={() => setMsg(null)} className="ml-1 text-slate-400 hover:text-white" aria-label="বন্ধ"><CloseIcon size={16} /></button>
        </div>
    );
}

export default function AdminLayout({ title, children }) {
    const { admin, site, adminUnread } = usePage().props;
    const [open, setOpen] = useState(false);
    const [menu, setMenu] = useState(false);
    const initial = (admin?.name || 'A').charAt(0).toUpperCase();

    return (
        <div className="min-h-screen bg-[#f4f6fa] font-body text-slate-800">
            <Head title={`${title} | অ্যাডমিন | ${site.name}`} />

            {/* Sidebar: fixed on desktop, drawer on phones */}
            <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">
                <Sidebar />
            </aside>
            {open && (
                <div className="fixed inset-0 z-50 lg:hidden">
                    <div className="absolute inset-0 bg-slate-900/50" onClick={() => setOpen(false)} />
                    <aside className="absolute inset-y-0 left-0 w-72 animate-[fade_.2s_ease]">
                        <Sidebar onClose={() => setOpen(false)} />
                    </aside>
                </div>
            )}

            <div className="lg:pl-64">
                <div className="bg-amber-50 px-4 py-1.5 text-center text-xs text-amber-800">
                    ডেমো মোড: যেকোনো ইমেইল-পাসওয়ার্ডে লগইন হয়, সংখ্যাগুলো নমুনা, আর পরিবর্তন এখনো সেভ হয় না।
                </div>
                <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6">
                    <button onClick={() => setOpen(true)} className="rounded-lg p-2 hover:bg-slate-100 lg:hidden" aria-label="মেনু">
                        <MenuIcon />
                    </button>
                    <form
                        className="relative hidden max-w-md flex-1 sm:block"
                        onSubmit={(e) => {
                            e.preventDefault();
                            const q = new FormData(e.currentTarget).get('q');
                            router.get('/admin/posts', { q });
                        }}
                    >
                        <SearchIcon size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input name="q" placeholder="খবর খুঁজুন..." className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm outline-none focus:border-brand focus:bg-white" />
                    </form>
                    <div className="ml-auto flex items-center gap-1 sm:gap-2">
                        <Link href="/admin/posts/create" className="hidden h-9 items-center gap-1.5 rounded-lg bg-brand px-3 text-sm font-semibold text-white hover:bg-brand-dark sm:inline-flex">
                            <PlusIcon size={16} /> নতুন খবর
                        </Link>
                        <Link href="/admin/messages" className="relative rounded-lg p-2 text-slate-600 hover:bg-slate-100" aria-label="মেসেজ">
                            <BellIcon />
                            {adminUnread > 0 && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-brand ring-2 ring-white" />}
                        </Link>
                        <div className="relative">
                            <button onClick={() => setMenu((m) => !m)} className="flex items-center gap-2 rounded-lg p-1 pr-2 hover:bg-slate-100" aria-expanded={menu}>
                                <span className="grid h-8 w-8 place-items-center rounded-full bg-brand text-sm font-bold text-white">{initial}</span>
                                <span className="hidden text-left leading-tight sm:block">
                                    <span className="block text-sm font-semibold">{admin?.name}</span>
                                    <span className="block text-[11px] text-slate-500">{admin?.role}</span>
                                </span>
                            </button>
                            {menu && (
                                <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl" onMouseLeave={() => setMenu(false)}>
                                    <p className="truncate px-3 py-2 text-xs text-slate-500">{admin?.email}</p>
                                    <Link href="/admin/settings" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-50"><SettingsIcon size={16} /> সেটিংস</Link>
                                    <Link href="/admin/logout" method="post" as="button" className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-rose-600 hover:bg-rose-50">
                                        <LogoutIcon size={16} /> লগআউট
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>
                </header>
                <main className="mx-auto max-w-[1400px] p-4 sm:p-6">{children}</main>
            </div>
            <Toast />
        </div>
    );
}
