import { chime, ringForNew, setSoundOn, soundOn } from '../Components/Admin/chime';
import { useEffect, useRef, useState } from 'react';
import { Head, Link, router, usePage, usePoll } from '@inertiajs/react';
import { bn } from '../utils';
import { Avatar } from '../Components/Admin/UI';
import {
    BellIcon, BoltIcon, CardIcon, ChartIcon, CheckIcon, CloseIcon, DashboardIcon, ExternalIcon, FileIcon, FolderIcon, ImageIcon,
    LogoutIcon, MailIcon, MegaphoneIcon, MenuIcon, NewsIcon, PaperIcon, PlusIcon, SearchIcon, SettingsIcon, TagIcon, UsersIcon,
} from '../Components/Admin/AdminIcons';

const ADMINS = ['super_admin', 'admin'];
const SUPER = ['super_admin'];

/** `roles`: who sees the link (nobody named: everyone). The server checks it too. */
const NAV = [
    { group: 'মূল', items: [
        { label: 'ড্যাশবোর্ড', href: '/admin', icon: DashboardIcon, exact: true },
        { label: 'অ্যানালিটিক্স', href: '/admin/analytics', icon: ChartIcon, roles: ADMINS },
        { label: 'অনুমোদন', href: '/admin/approvals', icon: CheckIcon, roles: SUPER, badge: 'waiting' },
    ] },
    { group: 'কনটেন্ট', items: [
        { label: 'সব খবর', own: 'আমার খবর', href: '/admin/posts', icon: NewsIcon, exact: true, also: '/admin/posts/', not: '/admin/posts/create' },
        { label: 'নতুন খবর', href: '/admin/posts/create', icon: PlusIcon },
        { label: 'নিউজ কার্ড', href: '/admin/news-cards', icon: CardIcon },
        { label: 'ব্রেকিং নিউজ', href: '/admin/breaking', icon: BoltIcon, roles: SUPER },
        { label: 'ক্যাটাগরি', href: '/admin/categories', icon: FolderIcon, roles: ADMINS },
        { label: 'ট্যাগ ও ট্রেন্ডিং', href: '/admin/tags', icon: TagIcon, roles: ADMINS },
        { label: 'ই-পেপার', href: '/admin/epaper', icon: PaperIcon, roles: SUPER },
        { label: 'মিডিয়া', own: 'আমার ছবি', href: '/admin/media', icon: ImageIcon },
    ] },
    { group: 'মানুষ', items: [
        { label: 'রিপোর্টার', href: '/admin/staff', icon: UsersIcon, roles: ADMINS },
        { label: 'মেসেজ', href: '/admin/messages', icon: MailIcon, roles: ADMINS, badge: 'unread_messages' },
    ] },
    { group: 'সাইট', items: [
        { label: 'বিজ্ঞাপন', href: '/admin/ads', icon: MegaphoneIcon, roles: SUPER },
        { label: 'পেজ', href: '/admin/pages', icon: FileIcon, roles: SUPER },
        { label: 'সেটিংস', href: '/admin/settings', icon: SettingsIcon, roles: SUPER },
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
    const { site, admin } = props;
    const groups = NAV.map((g) => ({ ...g, items: g.items.filter((i) => !i.roles || i.roles.includes(admin?.role)) })).filter((g) => g.items.length);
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
                {groups.map((g) => (
                    <div key={g.group} className="mb-5">
                        <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">{g.group}</p>
                        {g.items.map((item) => {
                            const active = isActive(item, url);
                            const count = item.badge ? admin?.[item.badge] : 0;
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={onClose}
                                    className={`relative mb-0.5 flex items-center gap-3 rounded-lg px-3 py-2 text-[15px] transition ${active ? 'bg-white/10 font-semibold text-white' : 'hover:bg-white/5 hover:text-white'}`}
                                >
                                    {active && <span className="absolute inset-y-1.5 left-0 w-1 rounded-r bg-brand" />}
                                    <item.icon size={18} className={active ? 'text-white' : 'text-slate-400'} />
                                    {admin?.role === 'reporter' && item.own ? item.own : item.label}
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
        if (!flash?.success && !flash?.error) return;
        setMsg(flash);
        const t = setTimeout(() => setMsg(null), flash.error ? 9000 : 5000);
        return () => clearTimeout(t);
    }, [flash]);
    if (!msg) return null;
    return (
        <div role={msg.error ? 'alert' : 'status'} className="fixed bottom-5 right-5 z-[60] flex max-w-sm items-start gap-3 rounded-xl bg-slate-900 px-4 py-3 text-sm text-white shadow-2xl">
            <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${msg.error ? 'bg-rose-500' : 'bg-emerald-500'}`}>{msg.error ? <CloseIcon size={13} strokeWidth={3} /> : <CheckIcon size={13} strokeWidth={3} />}</span>
            {msg.error || msg.success}
            <button onClick={() => setMsg(null)} className="ml-1 text-slate-400 hover:text-white" aria-label="বন্ধ"><CloseIcon size={16} /></button>
        </div>
    );
}

const DOT = { submitted: 'bg-blue-500', approved: 'bg-emerald-500', rejected: 'bg-rose-500' };

/** Notifications. The number is asked again every minute. */
function Bell({ admin }) {
    const [open, setOpen] = useState(false);
    const [sound, setSound] = useState(soundOn);
    useEffect(() => ringForNew(admin), [admin]);
    const toggleSound = () => {
        setSoundOn(!sound);
        setSound(!sound);
        if (!sound) chime(); // so that the person hears what it is
    };
    const box = useRef(null);
    useEffect(() => {
        if (!open) return;
        const away = (e) => !box.current?.contains(e.target) && setOpen(false);
        document.addEventListener('mousedown', away);
        return () => document.removeEventListener('mousedown', away);
    }, [open]);
    return (
        <div ref={box} className="relative">
            <button onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={`নোটিফিকেশন, ${bn(admin.unread)}টি নতুন`} className="relative rounded-lg p-2 text-slate-600 hover:bg-slate-100">
                <BellIcon />
                {admin.unread > 0 && <span className="absolute right-0 top-0 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-brand px-1 text-[11px] font-bold text-white ring-2 ring-white">{admin.unread > 9 ? '৯+' : bn(admin.unread)}</span>}
            </button>
            {open && (
                <div className="fixed inset-x-3 top-16 z-40 rounded-xl border border-slate-200 bg-white shadow-xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-[360px]">
                    <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                        <b className="text-sm">নোটিফিকেশন</b>
                        <button type="button" onClick={toggleSound} aria-pressed={sound} className="ml-auto mr-3 text-xs text-slate-500 hover:text-slate-900">{sound ? '🔔 সাউন্ড চালু' : '🔕 সাউন্ড বন্ধ'}</button>
                        {admin.unread > 0 && <button onClick={() => router.post('/admin/notices/read', {}, { preserveScroll: true, preserveState: true })} className="text-xs text-brand hover:underline">সব পড়া হয়েছে</button>}
                    </div>
                    <ul className="max-h-[60vh] divide-y divide-slate-100 overflow-y-auto">
                        {admin.notices.map((n) => (
                            <li key={n.id}>
                                <Link href={`/admin/notices/${n.id}`} onClick={() => setOpen(false)} className={`flex gap-3 px-4 py-3 text-sm hover:bg-slate-50 ${n.read ? '' : 'bg-blue-50/60'}`}>
                                    <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${DOT[n.type] ?? 'bg-slate-400'}`} />
                                    <span className="min-w-0">
                                        <span className={`block ${n.read ? '' : 'font-bold'}`}>{n.title}</span>
                                        <span className="line-clamp-2 text-xs text-slate-600">{n.text}</span>
                                        <span className="text-[11px] text-slate-400">{n.time}</span>
                                    </span>
                                </Link>
                            </li>
                        ))}
                        {admin.notices.length === 0 && <li className="px-4 py-8 text-center text-sm text-slate-500">কোনো নোটিফিকেশন নেই।</li>}
                    </ul>
                </div>
            )}
        </div>
    );
}

export default function AdminLayout({ title, children }) {
    const { admin, site } = usePage().props;
    // keepAlive: the sound must also come while another tab is in front
    usePoll(30000, { only: ['admin'] }, { keepAlive: true });
    const [open, setOpen] = useState(false);
    const [menu, setMenu] = useState(false);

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
                        {admin && <Bell admin={admin} />}
                        <div className="relative">
                            <button onClick={() => setMenu((m) => !m)} className="flex items-center gap-2 rounded-lg p-1 pr-2 hover:bg-slate-100" aria-expanded={menu}>
                                {admin && <Avatar person={admin} size="h-8 w-8 text-sm" />}
                                <span className="hidden text-left leading-tight sm:block">
                                    <span className="block text-sm font-semibold">{admin?.name}</span>
                                    <span className="block text-[11px] text-slate-500">{admin?.role_label}</span>
                                </span>
                            </button>
                            {menu && (
                                <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl" onMouseLeave={() => setMenu(false)}>
                                    <p className="truncate px-3 py-2 text-xs text-slate-500">{admin?.email}</p>
                                    <Link href="/admin/profile" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-50"><UsersIcon size={16} /> আমার প্রোফাইল</Link>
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
