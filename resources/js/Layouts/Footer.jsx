import { usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import Logo from './Logo';
import { SmartLink, SocialLinks } from './Header';
import { ArrowUp, MailIcon, PhoneIcon, PinIcon } from '../Components/Icons';

function BackToTop() {
    const [show, setShow] = useState(false);
    useEffect(() => {
        const onScroll = () => setShow(window.scrollY > 600);
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    return (
        <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="উপরে যান"
            className={`fixed right-5 bottom-5 z-30 flex h-10 w-10 items-center justify-center rounded-sm bg-brand text-white shadow-lg transition hover:bg-brand-dark ${show ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
        >
            <ArrowUp width={22} height={22} />
        </button>
    );
}

export default function Footer() {
    const { site } = usePage().props;
    const c = site.contact;

    return (
        <footer className="mt-14 border-t-4 border-brand bg-white">
            <div className="container-news grid gap-8 py-10 md:grid-cols-[1.3fr_1fr_auto]">
                <div>
                    <Logo footer className="h-14 text-[28px]" />
                    <p className="mt-4 text-[15px] leading-relaxed text-muted">
                        সম্পাদক: <span className="text-ink">{c.editor}</span>
                        <span className="mx-2">|</span>
                        প্রকাশক: <span className="text-ink">{c.publisher}</span>
                    </p>
                    <p className="mt-1 text-sm text-muted">{site.tagline}</p>
                </div>

                <ul className="space-y-2 text-[15px] text-muted">
                    <li className="flex gap-2"><PinIcon className="mt-1 shrink-0 text-brand" />{c.address}</li>
                    <li className="flex gap-2"><PhoneIcon className="mt-1 shrink-0 text-brand" />{c.phone}</li>
                    <li className="flex gap-2"><MailIcon className="mt-1 shrink-0 text-brand" /><a href={`mailto:${c.email}`} className="hover:text-brand">{c.email}</a></li>
                    <li className="pt-1 text-sm">বিজ্ঞাপন: {c.ad_phone}, {c.ad_email}</li>
                </ul>

                <div className="md:text-right">
                    <p className="mb-3 text-sm text-muted">আমাদের সঙ্গে থাকুন</p>
                    <SocialLinks />
                </div>
            </div>

            <div className="border-t border-line bg-card">
                <div className="container-news flex flex-col items-center justify-between gap-3 py-4 text-sm md:flex-row">
                    <nav className="flex flex-wrap justify-center gap-x-5 gap-y-1">
                        {site.footer_links.map((l) => (
                            <SmartLink key={l.label} href={l.url} className="hover:text-brand">{l.label}</SmartLink>
                        ))}
                    </nav>
                    <p className="text-muted">{site.copyright}</p>
                </div>
            </div>
            <BackToTop />
        </footer>
    );
}
