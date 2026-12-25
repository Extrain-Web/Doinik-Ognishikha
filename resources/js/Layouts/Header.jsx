import { Link, router, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import Logo from './Logo';
import { ChevronDown, CloseIcon, MenuIcon, SearchIcon, SOCIAL_COLORS, SocialIcons } from '../Components/Icons';

export function SocialLinks({ size = 'h-8 w-8', colored = true }) {
    const { site } = usePage().props;
    return (
        <div className="flex items-center gap-2">
            {Object.entries(site.social)
                .filter(([key, url]) => url && SocialIcons[key])
                .map(([key, url]) => {
                    const Icon = SocialIcons[key];
                    return (
                        <a
                            key={key}
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={key}
                            style={colored ? { color: SOCIAL_COLORS[key] } : undefined}
                            className={`${size} flex items-center justify-center rounded-sm border border-line bg-white transition hover:-translate-y-0.5 hover:shadow`}
                        >
                            <Icon />
                        </a>
                    );
                })}
        </div>
    );
}

/** Internal paths use Inertia Link (no full reload); external or "#" use a plain anchor. */
export function SmartLink({ href, ...props }) {
    return href?.startsWith('/') ? <Link href={href} {...props} /> : <a href={href} {...props} />;
}

const isActive = (item, url) =>
    item.url === url || (item.children || []).some((c) => c.url === url);

function NavMenu({ className = '' }) {
    const { site } = usePage().props;
    const url = usePage().url.split('?')[0];
    return (
        <ul className={`flex items-center ${className}`}>
            {site.menu.map((item) => (
                <li key={item.label} className="group relative">
                    <SmartLink href={item.url} className={`flex items-center gap-1 px-2.5 py-3 text-[19px] whitespace-nowrap hover:text-brand xl:px-3 ${isActive(item, url) ? 'text-brand' : ''}`}>
                        {item.label}
                        {item.children && <ChevronDown className="transition group-hover:rotate-180" />}
                    </SmartLink>
                    {item.children && (
                        <ul className="invisible absolute top-full left-0 z-30 min-w-48 translate-y-2 border-t-2 border-brand bg-white py-2 opacity-0 shadow-lg transition group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                            {item.children.map((child) => (
                                <li key={child.label}>
                                    <SmartLink href={child.url} className={`block px-4 py-1.5 hover:bg-card hover:text-brand ${child.url === url ? 'text-brand' : ''}`}>
                                        {child.label}
                                    </SmartLink>
                                </li>
                            ))}
                        </ul>
                    )}
                </li>
            ))}
        </ul>
    );
}

function SearchOverlay({ open, onClose }) {
    const [q, setQ] = useState('');
    const submit = (e) => {
        e.preventDefault();
        if (!q.trim()) return;
        onClose();
        router.get('/search', { q: q.trim() });
    };

    useEffect(() => {
        const onKey = (e) => e.key === 'Escape' && onClose();
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose]);

    if (!open) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 px-4 pt-32" onClick={onClose}>
            <form className="flex w-full max-w-2xl bg-white" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
                <input autoFocus type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="খবর খুঁজুন..." className="min-w-0 flex-1 px-5 py-4 text-lg outline-none" />
                <button className="bg-brand px-6 text-white" aria-label="খুঁজুন">
                    <SearchIcon width={22} height={22} />
                </button>
            </form>
            <button onClick={onClose} className="absolute top-6 right-6 text-white" aria-label="বন্ধ করুন">
                <CloseIcon width={30} height={30} />
            </button>
        </div>
    );
}

export function MobileDrawer({ open, onClose }) {
    const { site, today } = usePage().props;
    return (
        <>
            <div onClick={onClose} className={`fixed inset-0 z-40 bg-black/50 transition ${open ? 'visible opacity-100' : 'invisible opacity-0'}`} />
            <aside className={`fixed top-0 left-0 z-50 flex h-full w-80 max-w-[85%] flex-col bg-white shadow-xl transition-transform duration-300 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="flex items-center justify-between border-b border-line p-4">
                    <Logo className="h-10 text-base" />
                    <button onClick={onClose} aria-label="বন্ধ করুন" className="text-muted hover:text-brand">
                        <CloseIcon width={26} height={26} />
                    </button>
                </div>
                <p className="px-4 pt-3 text-sm text-muted">{today}</p>
                <nav className="thin-scrollbar flex-1 overflow-y-auto px-4 py-2">
                    {site.menu.map((item) => (
                        <div key={item.label} className="border-b border-line">
                            <SmartLink href={item.url} onClick={onClose} className="block py-2.5 text-lg hover:text-brand">{item.label}</SmartLink>
                            {item.children && (
                                <div className="grid grid-cols-2 gap-x-3 pb-2 pl-3">
                                    {item.children.map((c) => (
                                        <SmartLink key={c.label} href={c.url} onClick={onClose} className="py-1 text-[15px] text-muted hover:text-brand">{c.label}</SmartLink>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}
                </nav>
                <div className="space-y-3 border-t border-line p-4">
                    <div className="flex gap-2">
                        {site.header_buttons.map((b) => (
                            <SmartLink key={b.label} href={b.url} onClick={onClose} className="flex-1 border border-line py-1.5 text-center text-sm hover:border-brand hover:text-brand">{b.label}</SmartLink>
                        ))}
                    </div>
                    <SocialLinks />
                </div>
            </aside>
        </>
    );
}

export default function Header() {
    const { site, today } = usePage().props;
    const [stuck, setStuck] = useState(false);
    const [drawer, setDrawer] = useState(false);
    const [search, setSearch] = useState(false);

    useEffect(() => {
        const onScroll = () => setStuck(window.scrollY > 180);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    return (
        <>
            <header className="border-t-4 border-brand bg-white shadow-[0_2px_6px_rgba(0,0,0,0.06)]">
                {/* Masthead: menu + date | logo | buttons + social */}
                <div className="container-news grid grid-cols-[auto_1fr_auto] items-center gap-4 py-3 lg:grid-cols-3 lg:py-4">
                    <div className="flex items-center gap-4">
                        <button onClick={() => setDrawer(true)} aria-label="মেনু" className="hover:text-brand">
                            <MenuIcon width={26} height={26} />
                        </button>
                        <span className="hidden text-[15px] text-muted lg:inline">{today}</span>
                    </div>
                    <div className="flex justify-center">
                        <Logo className="h-14 text-[22px] sm:text-[26px] lg:h-[76px] lg:text-[30px]" />
                    </div>
                    <div className="flex flex-col items-end gap-2">
                        <div className="hidden gap-2 lg:flex">
                            {site.header_buttons.map((b) => (
                                <SmartLink key={b.label} href={b.url} className="border border-line px-3 py-1 text-[15px] hover:border-brand hover:text-brand">
                                    {b.label}
                                </SmartLink>
                            ))}
                        </div>
                        <div className="hidden lg:block">
                            <SocialLinks />
                        </div>
                        <button onClick={() => setSearch(true)} aria-label="খুঁজুন" className="hover:text-brand lg:hidden">
                            <SearchIcon width={22} height={22} />
                        </button>
                    </div>
                </div>

                {/* Category navigation */}
                <div className="container-news hidden items-center justify-center lg:flex">
                    <NavMenu className="flex-1 justify-center" />
                    <button onClick={() => setSearch(true)} aria-label="খুঁজুন" className="p-2 hover:text-brand">
                        <SearchIcon width={21} height={21} />
                    </button>
                </div>
            </header>

            {/* Compact sticky bar shown after scrolling */}
            <div className={`fixed inset-x-0 top-0 z-40 bg-white shadow-md transition-transform duration-300 ${stuck ? 'translate-y-0' : '-translate-y-full'}`}>
                <div className="container-news flex items-center gap-4 py-1.5">
                    <Logo className="h-10 shrink-0 text-[17px] lg:h-11 lg:text-[20px]" />
                    <NavMenu className="hidden flex-1 justify-center lg:flex [&>li>a]:py-2.5 [&>li>a]:text-[18px]" />
                    <div className="ml-auto flex items-center gap-3 lg:ml-0">
                        <button onClick={() => setSearch(true)} aria-label="খুঁজুন" className="hover:text-brand">
                            <SearchIcon width={21} height={21} />
                        </button>
                        <button onClick={() => setDrawer(true)} aria-label="মেনু" className="hover:text-brand">
                            <MenuIcon width={24} height={24} />
                        </button>
                    </div>
                </div>
            </div>

            <MobileDrawer open={drawer} onClose={() => setDrawer(false)} />
            <SearchOverlay open={search} onClose={() => setSearch(false)} />
        </>
    );
}
