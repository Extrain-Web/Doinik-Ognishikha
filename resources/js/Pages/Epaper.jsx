import { useCallback, useEffect, useRef, useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import MainLayout from '../Layouts/MainLayout';
import { MobileDrawer } from '../Layouts/Header';
import EpaperClip from '../Components/EpaperClip';
import EpaperPage from '../Components/EpaperPage';
import { storyParts } from '../Components/Crop';
import { downloadPages, downloadSvg, svgPicture } from '../Components/epaperDownload';
import DatePick from '../Components/DatePick';
import { CheckIcon, ChevronLeft, ChevronRight, DownloadIcon, LinkIcon, MenuIcon, MinusIcon, PlusIcon, SocialIcons } from '../Components/Icons';
import { bn } from '../utils';

function shift(date, days) {
    const d = new Date(`${date}T00:00:00`);
    d.setDate(d.getDate() + days);
    return d.toLocaleDateString('en-CA');
}

const FB = 'https://www.facebook.com/sharer/sharer.php?u=';
const WA = 'https://wa.me/?text=';
const share = (base, article) => `${base}${encodeURIComponent(article.url)}`;

/** Page and opened story are kept in the address: ?page=2&news=3, on an uploaded paper ?story=15 */
function readUrl(pages) {
    const q = new URLSearchParams(window.location.search);
    const story = Number(q.get('story'));
    const on = story ? pages.findIndex((p) => p.regions.some((r) => r.article.id === story)) : -1;
    if (on >= 0) return { page: on + 1, news: pages[on].regions.findIndex((r) => r.article.id === story) };
    const page = Math.max(1, Math.min(pages.length, Number(q.get('page')) || 1));
    const news = Number(q.get('news'));
    return { page, news: news >= 1 && news <= pages[page - 1].regions.length ? news - 1 : null };
}

/** An enlarged page or story is scrolled inside its frame. */
function Zoom({ width, children }) {
    if (width <= 100) return children;
    return <div className="overflow-auto max-h-[85vh]"><div style={{ width: `${width}%` }}>{children}</div></div>;
}

/** The only bar above the paper: the printed page already carries the newspaper's own name. */
function TopBar({ dateLabel, children }) {
    const [menu, setMenu] = useState(false);
    return (
        <>
            <header className="sticky top-0 z-30 border-b border-t-4 border-line border-t-brand bg-white">
                <div className="mx-auto flex min-h-14 w-full max-w-[1400px] flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2 sm:px-4">
                    <button onClick={() => setMenu(true)} aria-label="মেনু" className="hover:text-brand"><MenuIcon width={24} height={24} /></button>
                    <h1 className="text-xl font-bold text-brand">ই-পেপার</h1>
                    {dateLabel && <span className="hidden text-sm text-muted lg:inline">{dateLabel}</span>}
                    <div className="ml-auto flex items-center gap-1 sm:gap-2">
                        {children}
                        <a href="/" title="মূল সাইট" aria-label="মূল সাইট" className="flex h-9 items-center gap-1.5 border border-line bg-white px-2 text-sm hover:border-brand hover:text-brand sm:px-2.5">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m3 11 9-8 9 8M5 9.500V21h5v-6h4v6h5V9.500" /></svg>
                            <span className="hidden md:inline">মূল সাইট</span>
                        </a>
                    </div>
                </div>
            </header>
            <MobileDrawer open={menu} onClose={() => setMenu(false)} />
        </>
    );
}

/** « ১ ২ ৩ » */
function Pager({ pages, page, onGo }) {
    const box = 'grid h-9 min-w-9 place-items-center border px-1 text-sm font-semibold disabled:pointer-events-none disabled:opacity-35';
    const idle = 'border-line bg-white hover:border-brand hover:text-brand';
    return (
        <nav aria-label="পাতা নম্বর" className="flex flex-wrap items-center justify-center gap-1">
            <button onClick={() => onGo(page - 1)} disabled={page === 1} aria-label="আগের পাতা" className={`${box} ${idle}`}><ChevronLeft width={16} height={16} /></button>
            {pages.map((p, i) => (
                <button key={p.number} onClick={() => onGo(i + 1)} aria-label={`পৃষ্ঠা ${bn(p.number)}`} aria-current={i + 1 === page ? 'page' : undefined} className={`${box} ${i + 1 === page ? 'border-brand bg-brand text-white' : idle}`}>{bn(p.number)}</button>
            ))}
            <button onClick={() => onGo(page + 1)} disabled={page === pages.length} aria-label="পরের পাতা" className={`${box} ${idle}`}><ChevronRight width={16} height={16} /></button>
        </nav>
    );
}

/** A day with too little news, or without an uploaded paper, has no edition. */
export default function Epaper(props) {
    const { date, dateLabel, minDate, maxDate, days, pages } = props;
    if (pages.length) return <Edition key={date} {...props} />;
    return (
        <MainLayout bare>
            <Head title={`ই-পেপার: ${dateLabel}`} />
            <TopBar />
            <div className="container-news py-20 text-center">
                <p className="mt-3 text-lg">{dateLabel} তারিখের কোনো সংস্করণ নেই।</p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    <DatePick key={date} date={date} min={minDate} max={maxDate} days={days} onPick={(d) => router.get('/epaper', { date: d })} className="h-10" />
                    {date !== maxDate && <button onClick={() => router.get('/epaper')} className="h-10 bg-brand px-5 text-white hover:bg-brand-dark">সর্বশেষ পত্রিকা</button>}
                </div>
            </div>
        </MainLayout>
    );
}

/**
 * The opened story once more as a real picture, invisible on top of it: "save image" of
 * the mouse, or a long press, then gives the story and not the whole page behind it.
 */
function SavePicture({ clip, scale, name }) {
    const [src, setSrc] = useState(null);
    useEffect(() => {
        let url;
        let on = true;
        const timer = setTimeout(async () => {
            try {
                url = await svgPicture(clip.current, scale);
                if (on) setSrc(url);
                else URL.revokeObjectURL(url);
            } catch (e) {
                console.warn(e); // the download buttons remain
            }
        }, 600);
        return () => {
            on = false;
            clearTimeout(timer);
            if (url) URL.revokeObjectURL(url);
        };
    }, [clip, scale]);
    return src && <img src={src} alt={name} className="absolute inset-0 h-full w-full opacity-0" />;
}

const ZOOMS = [1, 1.5, 2, 3];

function Edition({ date, dateLabel, dateline, minDate, maxDate, pages, scanned, preview, days, skipDays, previousDay, nextDay }) {
    const { site } = usePage().props;
    const [{ page, news }, setView] = useState(() => readUrl(pages));
    const [copied, setCopied] = useState(null); // id of the story whose link was copied
    const [saving, setSaving] = useState(null); // png | pdf | all
    const [zoom, setZoom] = useState(1);
    const [failed, setFailed] = useState(false);
    const [narrow, setNarrow] = useState(() => window.innerWidth < 640);
    const thumbs = useRef(null);
    const center = useRef(null);
    const clip = useRef(null);

    const current = pages[page - 1];
    const total = pages.length;
    const region = news === null ? null : current.regions[news];
    const parts = scanned && region ? storyParts(pages, region.id) : null;
    // Days without a paper are skipped when only uploaded ones are shown
    const before = skipDays ? previousDay : date > minDate && shift(date, -1);
    const after = skipDays ? nextDay : date < maxDate && shift(date, 1);

    /** Opening a story adds a browser history step, so the Back button closes it. */
    const show = useCallback((next, push = false) => {
        setView(next);
        setFailed(false);
        setZoom(1);
        const url = new URL(window.location.href);
        url.searchParams.set('page', next.page);
        url.searchParams.delete('news');
        url.searchParams.delete('story');
        if (next.news !== null) {
            if (scanned) url.searchParams.set('story', pages[next.page - 1].regions[next.news].article.id);
            else url.searchParams.set('news', next.news + 1);
        }
        window.history[push ? 'pushState' : 'replaceState'](window.history.state, '', url);
    }, [pages, scanned]);

    const goPage = useCallback((n) => show({ page: Math.max(1, Math.min(total, n)), news: null }), [show, total]);
    const back = useCallback(() => show({ page, news: null }), [show, page]);
    const open = (i) => show({ page, news: i }, true);
    const goDate = (d) => router.get('/epaper', { date: d });

    // Bring the top of the story (or page) into view when it is above the screen
    useEffect(() => {
        const top = center.current.getBoundingClientRect().top;
        if (news !== null || top < 0) window.scrollTo({ top: top + window.scrollY - 76 });
    }, [page, news]);

    useEffect(() => {
        const onPop = () => { setView(readUrl(pages)); setZoom(1); };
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

    // The next page is there at once
    useEffect(() => {
        const next = pages[page];
        if (next?.image) new Image().src = next.image;
    }, [page, pages]);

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
            await downloadSvg(clip.current, `epaper-${date}-page${page}-${region.article.id}`, type, scanned ? 1 : undefined);
        } catch (e) {
            console.error(e);
            setFailed(true);
        } finally {
            setSaving(null);
        }
    };

    const saveAll = async () => {
        setSaving('all');
        setFailed(false);
        try {
            await downloadPages(pages, `epaper-${date}`);
        } catch (e) {
            console.error(e);
            setFailed(true);
        } finally {
            setSaving(null);
        }
    };

    const btn = 'flex h-9 items-center gap-1 border border-line bg-white px-2 text-sm hover:border-brand hover:text-brand sm:px-3 disabled:pointer-events-none disabled:opacity-40';
    const small = 'grid h-[34px] w-9 place-items-center hover:text-brand disabled:pointer-events-none disabled:opacity-35';
    const chip = 'flex h-7 items-center rounded-full px-2.5 text-xs font-semibold text-white hover:bg-white/20';

    // Small menu over a story on hover. Narrow stories get only the first two.
    const actions = (r, i) => (
        <>
            <button type="button" onClick={() => open(i)} className={`${chip} bg-brand hover:bg-brand-dark`}>পড়ুন</button>
            <button type="button" onClick={() => copy(r.article)} className={chip}>{copied === r.article.id ? 'কপি ✓' : 'লিংক'}</button>
            {r.w / (current.w ?? 1200) > 0.21 && (
                <>
                    <a href={share(FB, r.article)} target="_blank" rel="noopener" className={chip}>ফেসবুক</a>
                    <a href={share(WA, r.article)} target="_blank" rel="noopener" className={chip}>হোয়াটসঅ্যাপ</a>
                </>
            )}
        </>
    );

    return (
        <MainLayout bare>
            <Head title={`ই-পেপার: ${dateLabel} | ${site.name}`} />

            <TopBar dateLabel={dateLabel}>
                <button onClick={() => goDate(before)} disabled={!before} aria-label="আগের দিন" className={btn}>
                    <ChevronLeft width={15} height={15} /> <span className="hidden xl:inline">আগের দিন</span>
                </button>
                <DatePick date={date} min={minDate} max={maxDate} days={days} onPick={goDate} label="সংস্করণের তারিখ" />
                <button onClick={() => goDate(after)} disabled={!after} aria-label="পরের দিন" className={btn}>
                    <span className="hidden xl:inline">পরের দিন</span> <ChevronRight width={15} height={15} />
                </button>
                {date !== maxDate && (
                    <button onClick={() => goDate(maxDate)} className={`${btn} hidden border-brand !bg-brand text-white hover:!text-white md:flex`}>
                        {skipDays ? 'সর্বশেষ পত্রিকা' : 'আজকের পত্রিকা'}
                    </button>
                )}
                {/* An open story has its own download buttons */}
                {scanned && !region && <button onClick={saveAll} disabled={!!saving} title="পুরো পত্রিকা PDF" aria-label="পুরো পত্রিকা PDF" className={btn}><DownloadIcon width={15} height={15} /> {saving === 'all' ? '...' : <><span className="hidden md:inline">পুরো পত্রিকা</span> PDF</>}</button>}
            </TopBar>

            <div className="mx-auto w-full max-w-[1400px] px-3 sm:px-4">
                {preview && <p className="mt-3 border-l-4 border-amber-500 bg-amber-50 px-4 py-2 text-sm text-amber-900">এই পত্রিকা এখনো সাইটে আসেনি, শুধু আপনি দেখতে পাচ্ছেন।</p>}
                <div className="grid grid-cols-1 gap-4 py-4 lg:grid-cols-[150px_minmax(0,1fr)] xl:grid-cols-[170px_minmax(0,1fr)]">
                    {/* Left: all pages */}
                    <aside className="min-w-0 lg:sticky lg:top-[76px] lg:self-start">
                        <div className="bg-brand py-2 text-center text-sm font-bold text-white">সকল পাতা</div>
                        <nav
                            ref={thumbs}
                            aria-label="পাতা"
                            className="no-scrollbar flex gap-2 overflow-x-auto border border-t-0 border-line bg-card p-2 lg:max-h-[calc(100vh-8.25rem)] lg:flex-col lg:overflow-y-auto lg:overflow-x-visible"
                        >
                            {pages.map((p, i) => (
                                <button
                                    key={p.number}
                                    data-page={i + 1}
                                    onClick={() => goPage(i + 1)}
                                    className={`relative w-20 shrink-0 border-2 bg-white transition lg:w-full ${i + 1 === page ? 'border-brand' : 'border-line hover:border-muted'}`}
                                    aria-label={`পৃষ্ঠা ${bn(p.number)}${p.label ? `: ${p.label}` : ''}`}
                                    aria-current={i + 1 === page ? 'page' : undefined}
                                >
                                    {scanned
                                        ? <img src={p.thumb} alt="" width={p.w} height={p.h} loading="lazy" className="block h-auto w-full" />
                                        : <EpaperPage page={p} site={site} dateline={dateline} dateLabel={dateLabel} className="block w-full" />}
                                    <span className={`block truncate border-t border-line px-1 py-1 text-xs ${i + 1 === page ? 'bg-brand font-semibold text-white' : 'text-ink'}`}>
                                        {bn(p.number)}{p.label ? ` · ${p.label}` : ' নম্বর পাতা'}
                                    </span>
                                </button>
                            ))}
                        </nav>
                    </aside>

                    {/* Center: the page, or the clicked story in its place */}
                    <section ref={center} className="min-w-0 max-sm:overflow-x-clip">
                        <div className={`mb-2 flex flex-wrap items-center gap-2 bg-white py-1 ${region ? 'sticky top-[60px] z-20' : ''}`}>
                            {region ? (
                                <button onClick={back} className="flex h-9 items-center gap-1 bg-brand px-3 text-sm font-bold text-white hover:bg-brand-dark">
                                    <ChevronLeft width={15} height={15} /> পাতায় ফিরুন
                                </button>
                            ) : (
                                <>
                                    <span className="text-sm lg:w-44">
                                        <b>পৃষ্ঠা {bn(current.number)}</b>{current.label && ` · ${current.label}`}
                                    </span>
                                    <span className="mx-auto hidden md:block"><Pager pages={pages} page={page} onGo={goPage} /></span>
                                </>
                            )}
                            <span className={`ml-auto flex-wrap items-center gap-2 lg:min-w-44 lg:justify-end ${region ? 'contents sm:flex' : 'flex'}`}>
                                <span className="flex border max-sm:ml-auto border-line bg-white text-sm" role="group" aria-label="বড় ছোট করুন">
                                    <button onClick={() => setZoom(ZOOMS[ZOOMS.indexOf(zoom) - 1])} disabled={zoom === ZOOMS[0]} aria-label="ছোট করুন" className={small}><MinusIcon width={15} height={15} /></button>
                                    <span aria-live="polite" className="grid w-12 place-items-center border-x border-line text-xs font-semibold">{bn(zoom * 100)}%</span>
                                    <button onClick={() => setZoom(ZOOMS[ZOOMS.indexOf(zoom) + 1])} disabled={zoom === ZOOMS.at(-1)} aria-label="বড় করুন" className={small}><PlusIcon width={15} height={15} /></button>
                                </span>
                                {!region && scanned && (
                                    <a href={current.image} download={`epaper-${date}-page${current.number}.jpg`} title="এই পাতা ডাউনলোড" aria-label="এই পাতা ডাউনলোড" className={btn}><DownloadIcon width={15} height={15} /> <span className="hidden sm:inline">পাতা</span></a>
                                )}
                                {region && (
                                    <>
                                        <button onClick={() => save('png')} disabled={!!saving} aria-label="ছবি ডাউনলোড" className={btn}><DownloadIcon width={15} height={15} /> {saving === 'png' ? '...' : 'ছবি'}</button>
                                        <button onClick={() => save('pdf')} disabled={!!saving} aria-label="PDF ডাউনলোড" className={btn}><DownloadIcon width={15} height={15} /> {saving === 'pdf' ? '...' : 'PDF'}</button>
                                        <button onClick={() => copy(region.article)} title="লিংক কপি" aria-label="লিংক কপি" className={btn}>{copied === region.article.id ? <CheckIcon width={16} height={16} className="text-green-600" /> : <LinkIcon width={16} height={16} />}</button>
                                        <a href={share(FB, region.article)} target="_blank" rel="noopener" title="ফেসবুকে শেয়ার" aria-label="ফেসবুকে শেয়ার" className={`${btn} text-[#1877f2]`}><SocialIcons.facebook width={17} height={17} /></a>
                                        <a href={share(WA, region.article)} target="_blank" rel="noopener" title="হোয়াটসঅ্যাপে শেয়ার" aria-label="হোয়াটসঅ্যাপে শেয়ার" className={`${btn} text-[#1da851]`}><SocialIcons.whatsapp width={17} height={17} /></a>
                                    </>
                                )}
                            </span>
                        </div>
                        {failed && <p role="alert" className="mb-2 text-sm text-brand">ডাউনলোড করা যায়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।</p>}
                        <div className="relative bg-[#e9e9e9] p-2 sm:px-12 sm:py-4">
                            {region ? (
                                <Zoom width={Math.max(100 * zoom, narrow && scanned ? 170 * zoom : 0)}>
                                <div className={`relative mx-auto ${zoom > 1 ? '' : 'max-w-[1000px]'}`}>
                                <EpaperClip
                                    key={`${page}-${news}`}
                                    ref={clip}
                                    parts={parts}
                                    page={current}
                                    region={region}
                                    site={site}
                                    dateLabel={dateLabel}
                                    narrow={narrow}
                                    className="block h-auto w-full animate-[fade_.25s_ease] shadow-md"
                                />
                                <SavePicture key={`${page}-${news}-${narrow}`} clip={clip} scale={scanned ? 1 : undefined} name={region.article.title} />
                                </div>
                                </Zoom>
                            ) : (
                                <>
                                    <Zoom width={100 * zoom}>
                                    <EpaperPage
                                        key={page}
                                        page={current}
                                        site={site}
                                        dateline={dateline}
                                        dateLabel={dateLabel}
                                        onSelect={open}
                                        actions={actions}
                                        className={`mx-auto block w-full animate-[fade_.25s_ease] bg-white shadow-md ${zoom > 1 ? '' : 'max-w-[1000px]'}`}
                                    />
                                    </Zoom>
                                    {[
                                        { dir: -1, label: 'আগের পাতা', side: 'left-1', Icon: ChevronLeft, off: page === 1 },
                                        { dir: 1, label: 'পরের পাতা', side: 'right-1', Icon: ChevronRight, off: page === total },
                                    ].map(({ dir, label, side, Icon, off }) => (
                                        // Stays in the middle of the screen while the tall page scrolls
                                        <div key={dir} className={`absolute inset-y-4 ${side} hidden sm:block`}>
                                        <button
                                            onClick={() => goPage(page + dir)}
                                            disabled={off}
                                            aria-label={label}
                                            className="sticky top-1/2 flex h-14 w-9 items-center justify-center bg-brand text-white shadow hover:bg-brand-dark disabled:hidden"
                                        >
                                            <Icon width={20} height={20} />
                                        </button>
                                        </div>
                                    ))}
                                </>
                            )}
                        </div>
                        {!region && <div className="mt-3"><Pager pages={pages} page={page} onGo={goPage} /></div>}
                    </section>
                </div>
            </div>
        </MainLayout>
    );
}
