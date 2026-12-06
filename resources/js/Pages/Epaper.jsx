import { useCallback, useEffect, useRef, useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import MainLayout from '../Layouts/MainLayout';
import EpaperPage from '../Components/EpaperPage';
import { ChevronLeft, ChevronRight } from '../Components/Icons';
import { bn } from '../utils';

function shift(date, days) {
    const d = new Date(`${date}T00:00:00`);
    d.setDate(d.getDate() + days);
    return d.toLocaleDateString('en-CA');
}

const PAD = 14;

export default function Epaper({ date, dateLabel, maxDate, pages, page: startPage, pdf, body }) {
    const { site } = usePage().props;
    const [page, setPage] = useState(startPage);
    const [selected, setSelected] = useState(0);
    const [copied, setCopied] = useState(false);
    const thumbs = useRef(null);
    const panel = useRef(null);

    const current = pages[page - 1];
    const total = pages.length;
    const region = current.regions[selected] ?? current.regions[0];
    const article = region.article;
    const articleUrl = typeof window !== 'undefined' ? new URL(article.url, window.location.origin).href : article.url;

    const goPage = useCallback(
        (n) => {
            const next = Math.max(1, Math.min(total, n));
            setPage(next);
            setSelected(0);
            const url = new URL(window.location.href);
            url.searchParams.set('page', next);
            window.history.replaceState(window.history.state, '', url);
        },
        [total],
    );

    const goDate = (d) => router.get('/epaper', { date: d });

    const select = (i) => {
        setSelected(i);
        // On phones the news panel is below the page
        if (window.innerWidth < 1024 && panel.current) {
            window.scrollTo({ top: panel.current.getBoundingClientRect().top + window.scrollY - 70 });
        }
    };

    useEffect(() => {
        const onKey = (e) => {
            if (e.target.tagName === 'INPUT') return;
            if (e.key === 'ArrowRight') goPage(page + 1);
            if (e.key === 'ArrowLeft') goPage(page - 1);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [page, goPage]);

    useEffect(() => {
        thumbs.current?.querySelector(`[data-page="${page}"]`)?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }, [page]);

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(articleUrl);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
        } catch {
            /* clipboard blocked */
        }
    };

    const share = (base) => `${base}${encodeURIComponent(articleUrl)}`;
    const crop = `${region.x - PAD} ${region.y - PAD} ${region.w + PAD * 2} ${region.h + PAD * 2}`;

    const btn = 'flex h-9 items-center gap-1 border border-line bg-white px-3 text-sm hover:border-brand hover:text-brand disabled:pointer-events-none disabled:opacity-40';
    const tool = 'flex h-8 items-center justify-center gap-1 px-2.5 text-xs text-white/90 hover:bg-white/15 hover:text-white';

    return (
        <MainLayout>
            <Head title={`ই-পেপার: ${dateLabel} | ${site.name}`} />

            <div className="mx-auto w-full max-w-[1640px] px-3 sm:px-4">
                {/* Edition bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line py-3">
                    <div className="flex items-center gap-3">
                        <h1 className="text-2xl font-bold text-brand">ই-পেপার</h1>
                        <span className="hidden text-muted sm:inline">{dateLabel}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <button onClick={() => goDate(shift(date, -1))} className={btn}>
                            <ChevronLeft width={15} height={15} /> আগের দিন
                        </button>
                        <input
                            type="date"
                            value={date}
                            max={maxDate}
                            onChange={(e) => e.target.value && goDate(e.target.value)}
                            className="h-9 border border-line bg-white px-2 text-sm outline-none focus:border-brand"
                            aria-label="সংস্করণের তারিখ"
                        />
                        <button onClick={() => goDate(shift(date, 1))} disabled={date >= maxDate} className={btn}>
                            পরের দিন <ChevronRight width={15} height={15} />
                        </button>
                        {date !== maxDate && (
                            <button onClick={() => goDate(maxDate)} className={`${btn} border-brand bg-brand text-white hover:text-white`}>
                                আজকের পত্রিকা
                            </button>
                        )}
                        {pdf && (
                            <a href={pdf} target="_blank" rel="noopener" className={`${btn} border-brand text-brand`}>
                                PDF
                            </a>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 py-4 lg:grid-cols-[130px_minmax(0,1fr)_380px] xl:grid-cols-[150px_minmax(0,1fr)_440px]">
                    {/* Left: all pages */}
                    <aside className="min-w-0 lg:sticky lg:top-16 lg:self-start">
                        <div className="bg-brand py-2 text-center text-sm font-bold text-white">সকল পাতা</div>
                        <nav
                            ref={thumbs}
                            aria-label="পাতা"
                            className="no-scrollbar flex gap-2 overflow-x-auto border border-t-0 border-line bg-card p-2 lg:max-h-[calc(100vh-7.5rem)] lg:flex-col lg:overflow-y-auto lg:overflow-x-visible"
                        >
                            {pages.map((p) => (
                                <button
                                    key={p.number}
                                    data-page={p.number}
                                    onClick={() => goPage(p.number)}
                                    className={`relative w-20 shrink-0 border-2 bg-white transition lg:w-full ${p.number === page ? 'border-brand' : 'border-line hover:border-muted'}`}
                                    aria-label={`পৃষ্ঠা ${bn(p.number)}: ${p.label}`}
                                    aria-current={p.number === page ? 'page' : undefined}
                                >
                                    <EpaperPage page={p} body={body} siteName={site.name} dateLabel={dateLabel} className="block w-full" />
                                    <span className={`absolute left-0 top-0 px-1.5 text-xs font-bold text-white ${p.number === page ? 'bg-brand' : 'bg-ink/70'}`}>
                                        {bn(p.number)}
                                    </span>
                                    <span className={`block truncate border-t border-line px-1 py-0.5 text-[11px] ${p.number === page ? 'text-brand' : 'text-muted'}`}>
                                        {p.label}
                                    </span>
                                </button>
                            ))}
                        </nav>
                    </aside>

                    {/* Center: the page */}
                    <section className="min-w-0">
                        <div className="mb-2 flex items-center justify-between text-sm">
                            <span>
                                <b>পৃষ্ঠা {bn(page)}</b> / {bn(total)} · {current.label}
                            </span>
                            <span className="hidden text-xs text-muted sm:inline">খবরে ক্লিক করুন • ← → দিয়ে পাতা বদলান</span>
                        </div>
                        <div className="relative bg-[#e9e9e9] p-2 sm:px-12 sm:py-4">
                            <EpaperPage
                                key={page}
                                page={current}
                                body={body}
                                siteName={site.name}
                                dateLabel={dateLabel}
                                selected={selected}
                                onSelect={select}
                                className="mx-auto block w-full max-w-[860px] animate-[fade_.25s_ease] bg-white shadow-md"
                            />
                            {[
                                { dir: -1, label: 'আগের পাতা', side: 'left-1', Icon: ChevronLeft, off: page === 1 },
                                { dir: 1, label: 'পরের পাতা', side: 'right-1', Icon: ChevronRight, off: page === total },
                            ].map(({ dir, label, side, Icon, off }) => (
                                <button
                                    key={dir}
                                    onClick={() => goPage(page + dir)}
                                    disabled={off}
                                    aria-label={label}
                                    className={`absolute top-1/2 ${side} hidden h-12 w-9 -translate-y-1/2 items-center justify-center bg-brand text-white shadow hover:bg-brand-dark disabled:opacity-30 sm:flex`}
                                >
                                    <Icon width={20} height={20} />
                                </button>
                            ))}
                        </div>
                        {/* Phone page switcher */}
                        <div className="mt-2 flex items-center justify-between sm:hidden">
                            <button onClick={() => goPage(page - 1)} disabled={page === 1} className={btn}>
                                <ChevronLeft width={15} height={15} /> আগের পাতা
                            </button>
                            <button onClick={() => goPage(page + 1)} disabled={page === total} className={btn}>
                                পরের পাতা <ChevronRight width={15} height={15} />
                            </button>
                        </div>
                    </section>

                    {/* Right: the clicked news */}
                    <aside ref={panel} className="min-w-0 scroll-mt-16 lg:sticky lg:top-16 lg:self-start">
                        <div className="flex flex-wrap items-center bg-ink">
                            <Link href={article.url} className={tool} title="ওয়েবসাইটে পড়ুন">ওয়েবে পড়ুন</Link>
                            <button onClick={copy} className={tool} title="লিংক কপি">{copied ? 'কপি হয়েছে ✓' : 'লিংক কপি'}</button>
                            <button onClick={() => window.print()} className={tool} title="প্রিন্ট">প্রিন্ট</button>
                            <span className="ml-auto flex">
                                <a href={share('https://www.facebook.com/sharer/sharer.php?u=')} target="_blank" rel="noopener" className={`${tool} font-bold`} aria-label="ফেসবুকে শেয়ার">f</a>
                                <a href={share('https://twitter.com/intent/tweet?url=')} target="_blank" rel="noopener" className={`${tool} font-bold`} aria-label="এক্স-এ শেয়ার">𝕏</a>
                                <a href={share('https://wa.me/?text=')} target="_blank" rel="noopener" className={`${tool} font-bold`} aria-label="হোয়াটসঅ্যাপে শেয়ার">WA</a>
                            </span>
                        </div>
                        <div className="border border-t-0 border-line bg-white lg:max-h-[calc(100vh-10rem)] lg:overflow-y-auto thin-scrollbar">
                            <EpaperPage
                                key={`${page}-${selected}`}
                                page={current}
                                body={body}
                                siteName={site.name}
                                dateLabel={dateLabel}
                                viewBox={crop}
                                className="block w-full animate-[fade_.25s_ease]"
                            />
                            <div className="border-t border-line p-4">
                                <span className="text-xs font-bold text-brand">{article.category}</span>
                                <h2 className="mt-1 text-xl font-bold leading-snug">{article.title}</h2>
                                <p className="mt-2 text-sm text-muted">{article.excerpt}</p>
                                <Link href={article.url} className="mt-3 inline-flex items-center gap-1 bg-brand px-4 py-2 text-sm font-bold text-white hover:bg-brand-dark">
                                    পুরো খবর পড়ুন <ChevronRight width={14} height={14} />
                                </Link>
                            </div>
                        </div>
                        {/* Other news on this page */}
                        <div className="mt-3 border border-line bg-card">
                            <div className="border-b border-line px-3 py-2 text-sm font-bold">এই পাতার অন্যান্য খবর</div>
                            {current.regions.map((r, i) => (
                                <button
                                    key={i}
                                    onClick={() => select(i)}
                                    className={`block w-full border-b border-line px-3 py-2 text-left text-sm last:border-0 ${i === selected ? 'bg-white font-bold text-brand' : 'hover:text-brand'}`}
                                >
                                    {r.article.title}
                                </button>
                            ))}
                        </div>
                    </aside>
                </div>
            </div>
        </MainLayout>
    );
}
