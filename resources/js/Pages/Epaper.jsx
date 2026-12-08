import { useCallback, useEffect, useRef, useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import MainLayout from '../Layouts/MainLayout';
import EpaperClip from '../Components/EpaperClip';
import EpaperPage from '../Components/EpaperPage';
import { downloadSvg } from '../Components/epaperDownload';
import { ChevronLeft, ChevronRight } from '../Components/Icons';
import { bn } from '../utils';

function shift(date, days) {
    const d = new Date(`${date}T00:00:00`);
    d.setDate(d.getDate() + days);
    return d.toLocaleDateString('en-CA');
}

const FB = 'https://www.facebook.com/sharer/sharer.php?u=';
const WA = 'https://wa.me/?text=';
const share = (base, article) => `${base}${encodeURIComponent(article.url)}`;

/** Page and opened story are kept in the address: ?page=2&news=3 */
function readUrl(pages) {
    const q = new URLSearchParams(window.location.search);
    const page = Math.max(1, Math.min(pages.length, Number(q.get('page')) || 1));
    const news = Number(q.get('news'));
    return { page, news: news >= 1 && news <= pages[page - 1].regions.length ? news - 1 : null };
}

export default function Epaper({ date, dateLabel, dateline, maxDate, pages, pdf }) {
    const { site } = usePage().props;
    const [{ page, news }, setView] = useState(() => readUrl(pages));
    const [copied, setCopied] = useState(null); // id of the story whose link was copied
    const [saving, setSaving] = useState(null); // png | pdf
    const [failed, setFailed] = useState(false);
    const [narrow, setNarrow] = useState(() => window.innerWidth < 640);
    const thumbs = useRef(null);
    const center = useRef(null);
    const clip = useRef(null);

    const current = pages[page - 1];
    const total = pages.length;
    const region = news === null ? null : current.regions[news];

    /** Opening a story adds a browser history step, so the Back button closes it. */
    const show = useCallback((next, push = false) => {
        setView(next);
        setFailed(false);
        const url = new URL(window.location.href);
        url.searchParams.set('page', next.page);
        if (next.news === null) url.searchParams.delete('news');
        else url.searchParams.set('news', next.news + 1);
        window.history[push ? 'pushState' : 'replaceState'](window.history.state, '', url);
    }, []);

    const goPage = useCallback((n) => show({ page: Math.max(1, Math.min(total, n)), news: null }), [show, total]);
    const back = useCallback(() => show({ page, news: null }), [show, page]);
    const open = (i) => show({ page, news: i }, true);
    const goDate = (d) => router.get('/epaper', { date: d });

    // Bring the top of the story (or page) into view when it is above the screen
    useEffect(() => {
        const top = center.current.getBoundingClientRect().top;
        if (news !== null || top < 0) window.scrollTo({ top: top + window.scrollY - 70 });
    }, [page, news]);

    useEffect(() => {
        const onPop = () => setView(readUrl(pages));
        const onSize = () => setNarrow(window.innerWidth < 640);
        window.addEventListener('popstate', onPop);
        window.addEventListener('resize', onSize);
        return () => {
            window.removeEventListener('popstate', onPop);
            window.removeEventListener('resize', onSize);
        };
    }, [pages]);

    useEffect(() => {
        const onKey = (e) => {
            if (e.target.tagName === 'INPUT') return;
            if (e.key === 'ArrowRight') goPage(page + 1);
            if (e.key === 'ArrowLeft') goPage(page - 1);
            if (e.key === 'Escape' && news !== null) back();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [page, news, goPage, back]);

    useEffect(() => {
        // Scroll only the strip of pages, not the window
        const box = thumbs.current;
        const el = box?.querySelector(`[data-page="${page}"]`);
        if (el) box.scrollTo({ left: el.offsetLeft - box.offsetLeft - 40, top: el.offsetTop - box.offsetTop - 40 });
    }, [page]);

    const copy = async (a) => {
        try {
            await navigator.clipboard.writeText(a.url);
            setCopied(a.id);
            setTimeout(() => setCopied(null), 1500);
        } catch {
            /* clipboard blocked */
        }
    };

    const save = async (type) => {
        setSaving(type);
        setFailed(false);
        try {
            await downloadSvg(clip.current, `epaper-${date}-page${page}-${region.article.id}`, type);
        } catch (e) {
            console.error(e);
            setFailed(true);
        } finally {
            setSaving(null);
        }
    };

    const btn = 'flex h-9 items-center gap-1 border border-line bg-white px-3 text-sm hover:border-brand hover:text-brand disabled:pointer-events-none disabled:opacity-40';
    const chip = 'flex h-7 items-center rounded-full px-2.5 text-xs font-semibold text-white hover:bg-white/20';

    // Small menu over a story on hover. Narrow stories get only the first two.
    const actions = (r, i) => (
        <>
            <button type="button" onClick={() => open(i)} className={`${chip} bg-brand hover:bg-brand-dark`}>পড়ুন</button>
            <button type="button" onClick={() => copy(r.article)} className={chip}>{copied === r.article.id ? 'কপি ✓' : 'লিংক'}</button>
            {r.w > 250 && (
                <>
                    <a href={share(FB, r.article)} target="_blank" rel="noopener" className={chip}>ফেসবুক</a>
                    <a href={share(WA, r.article)} target="_blank" rel="noopener" className={chip}>হোয়াটসঅ্যাপ</a>
                </>
            )}
        </>
    );

    return (
        <MainLayout>
            <Head title={`ই-পেপার: ${dateLabel} | ${site.name}`} />

            <div className="mx-auto w-full max-w-[1400px] px-3 sm:px-4">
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

                <div className="grid grid-cols-1 gap-4 py-4 lg:grid-cols-[150px_minmax(0,1fr)] xl:grid-cols-[170px_minmax(0,1fr)]">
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
                                    <EpaperPage page={p} site={site} dateline={dateline} dateLabel={dateLabel} className="block w-full" />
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

                    {/* Center: the page, or the clicked story in its place */}
                    <section ref={center} className="min-w-0">
                        {region ? (
                            <div className="sticky top-12 z-20 mb-2 flex flex-wrap items-center gap-2 bg-white py-2">
                                <button onClick={back} className="flex h-9 items-center gap-1 bg-brand px-3 text-sm font-bold text-white hover:bg-brand-dark">
                                    <ChevronLeft width={15} height={15} /> পাতায় ফিরুন
                                </button>
                                <span className="flex flex-wrap items-center gap-2 sm:ml-auto">
                                    <button onClick={() => save('png')} disabled={!!saving} className={btn}>{saving === 'png' ? 'তৈরি হচ্ছে...' : 'PNG ডাউনলোড'}</button>
                                    <button onClick={() => save('pdf')} disabled={!!saving} className={btn}>{saving === 'pdf' ? 'তৈরি হচ্ছে...' : 'PDF ডাউনলোড'}</button>
                                    <button onClick={() => copy(region.article)} className={`${btn} hidden sm:flex`}>{copied === region.article.id ? 'কপি হয়েছে ✓' : 'লিংক কপি'}</button>
                                    <a href={share(FB, region.article)} target="_blank" rel="noopener" className={`${btn} hidden sm:flex`}>ফেসবুক</a>
                                    <a href={share(WA, region.article)} target="_blank" rel="noopener" className={`${btn} hidden sm:flex`}>হোয়াটসঅ্যাপ</a>
                                </span>
                                {failed && <p role="alert" className="w-full text-sm text-brand">ডাউনলোড করা যায়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।</p>}
                            </div>
                        ) : (
                            <div className="mb-2 flex items-center justify-between text-sm">
                                <span>
                                    <b>পৃষ্ঠা {bn(page)}</b> / {bn(total)} · {current.label}
                                </span>
                                <span className="hidden text-xs text-muted sm:inline">খবরে ক্লিক করলে বড় হয়ে খুলবে • ← → দিয়ে পাতা বদলান</span>
                            </div>
                        )}
                        <div className="relative bg-[#e9e9e9] p-2 sm:px-12 sm:py-4">
                            {region ? (
                                <EpaperClip
                                    key={`${page}-${news}`}
                                    ref={clip}
                                    page={current}
                                    region={region}
                                    site={site}
                                    dateLabel={dateLabel}
                                    narrow={narrow}
                                    className="mx-auto block h-auto w-full max-w-[1000px] animate-[fade_.25s_ease] shadow-md"
                                />
                            ) : (
                                <>
                                    <EpaperPage
                                        key={page}
                                        page={current}
                                        site={site}
                                        dateline={dateline}
                                        dateLabel={dateLabel}
                                        onSelect={open}
                                        actions={actions}
                                        className="mx-auto block w-full max-w-[1000px] animate-[fade_.25s_ease] bg-white shadow-md"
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
                                </>
                            )}
                        </div>
                        {/* Phone page switcher */}
                        {!region && (
                            <div className="mt-2 flex items-center justify-between sm:hidden">
                                <button onClick={() => goPage(page - 1)} disabled={page === 1} className={btn}>
                                    <ChevronLeft width={15} height={15} /> আগের পাতা
                                </button>
                                <button onClick={() => goPage(page + 1)} disabled={page === total} className={btn}>
                                    পরের পাতা <ChevronRight width={15} height={15} />
                                </button>
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </MainLayout>
    );
}
