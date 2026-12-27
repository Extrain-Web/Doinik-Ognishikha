/*
 * News card (photocard) of a story for Facebook and other social pages. Choose a
 * design and a size, touch words to colour them, save as a picture.
 * `edit`: the newsroom may also shorten the headline. Readers may not: a card
 * carries the newspaper's name, so its words must be the published ones.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { usePage } from '@inertiajs/react';
import { downloadSvg } from './epaperDownload';
import { useFontsReady } from './epaperType';
import { useLogoGlow } from './logoGlow';
import { CardArt, DESIGNS, keyWords, useCardFonts } from './newsCardArt';

const SIZES = [[1080, 'চারকোনা'], [1350, 'লম্বা']];
const FOCUS = [['xMidYMid', 'মাঝ'], ['xMinYMid', 'বাঁ'], ['xMaxYMid', 'ডান'], ['xMidYMin', 'উপর'], ['xMidYMax', 'নিচ']];
const KEY = 'news-card-design';
const SIZE_KEY = 'news-card-height';

const saved = (key) => {
    try {
        return localStorage.getItem(key);
    } catch {
        return null;
    }
};

const remember = (key, value) => {
    try {
        localStorage.setItem(key, value);
    } catch {
        /* only a convenience */
    }
};

function Choice({ label, options, value, onChange }) {
    return (
        <div>
            <p className="mb-1.5 text-sm font-semibold">{label}</p>
            <div className="flex flex-wrap gap-1.5">
                {options.map(([key, name]) => (
                    <button key={key} type="button" onClick={() => onChange(key)} aria-pressed={key === value} className={`h-9 rounded border px-3 text-sm ${key === value ? 'border-brand bg-brand font-semibold text-white' : 'border-slate-300 bg-white hover:border-brand'}`}>{name}</button>
                ))}
            </div>
        </div>
    );
}

/** Preview, designs and download. item: { id, title, image, category, date } */
export function CardStudio({ item, edit = false }) {
    const { site } = usePage().props;
    const svg = useRef(null);
    const [heavy, ensureFonts] = useCardFonts();
    const ready = `${heavy}${useFontsReady()}`; // draw again when fonts arrive: the lines are measured with them
    const [design, setDesign] = useState(() => DESIGNS.find((d) => d.key === saved(KEY))?.key ?? DESIGNS[0].key);
    const [height, setHeight] = useState(() => (saved(SIZE_KEY) === '1350' ? 1350 : 1080));
    const [focus, setFocus] = useState('xMidYMid');
    const [title, setTitle] = useState(item.title);
    const [highlight, setHighlight] = useState(() => keyWords(item.title));
    const [state, setState] = useState(null);

    const glow = useLogoGlow(site.logo);

    const text = title.trim() || item.title;
    const words = text.split(/\s+/).filter(Boolean);
    const card = useMemo(() => ({
        title: text, highlight, focus, image: item.image, category: item.category, date: item.date,
        website: site.epaper?.website || window.location.host.replace(/^www\./, ''), logo: site.logo, glow, name: site.name,
    }), [text, highlight, focus, item, site, glow]);

    const choose = (key) => {
        setDesign(key);
        remember(KEY, key);
    };
    const resize = (value) => {
        setHeight(value);
        remember(SIZE_KEY, value);
    };
    const toggle = (i) => setHighlight((old) => {
        const next = new Set(old);
        if (!next.delete(i)) next.add(i);
        return next;
    });
    const save = async () => {
        setState('saving');
        try {
            if (!(await ensureFonts())) throw new Error('fonts');
            await new Promise((resolve) => setTimeout(resolve, 50)); // drawn again when they arrived just now
            await downloadSvg(svg.current, `news-card-${item.id}-${design}`, 'png', 1);
            setState(null);
        } catch (e) {
            console.error(e);
            setState('failed');
        }
    };

    return (
        <div className="grid gap-5 p-4 lg:grid-cols-[minmax(0,1fr)_400px]">
            <div className="flex items-start justify-center rounded bg-slate-100 p-2 sm:p-4">
                <CardArt key={ready} ref={svg} design={design} c={{ ...card, H: height }} className="block shadow-lg" style={{ width: `min(100%, 600px, ${(78 * 1080) / height}vh)` }} />
            </div>
            <div className="space-y-4">
                <div>
                    <p className="mb-1.5 text-sm font-semibold">ডিজাইন</p>
                    <div className="grid grid-cols-5 gap-2">
                        {DESIGNS.map((d) => (
                            <button key={d.key} type="button" onClick={() => choose(d.key)} aria-pressed={d.key === design} aria-label={d.name} title={d.name} className={`overflow-hidden rounded border-2 ${d.key === design ? 'border-brand' : 'border-slate-200 hover:border-slate-400'}`}>
                                <CardArt key={ready} design={d.key} c={{ ...card, H: 1080 }} className="pointer-events-none block w-full" />
                                <span className={`block truncate py-0.5 text-center text-xs ${d.key === design ? 'bg-brand text-white' : ''}`}>{d.name}</span>
                            </button>
                        ))}
                    </div>
                </div>
                {edit && (
                    <label className="block">
                        <span className="mb-1.5 block text-sm font-semibold">কার্ডের শিরোনাম</span>
                        <textarea rows={2} maxLength={200} value={title} onChange={(e) => { setTitle(e.target.value); setHighlight(keyWords(e.target.value)); }} className="w-full rounded border border-slate-300 px-3 py-2 outline-none focus:border-brand" />
                    </label>
                )}
                <div>
                    <p className="mb-1.5 text-sm font-semibold">যে শব্দ রঙিন হবে, তাতে চাপ দিন</p>
                    <div className="flex flex-wrap gap-1">
                        {words.map((w, i) => (
                            <button key={i} type="button" onClick={() => toggle(i)} aria-pressed={highlight.has(i)} className={`rounded border px-2 py-1 text-sm ${highlight.has(i) ? 'border-brand bg-brand/10 font-semibold text-brand' : 'border-slate-200 hover:border-slate-400'}`}>{w}</button>
                        ))}
                    </div>
                </div>
                <Choice label="মাপ" options={SIZES} value={height} onChange={resize} />
                <Choice label="ছবির কোন দিক দেখাবে" options={FOCUS} value={focus} onChange={setFocus} />
                <button onClick={save} disabled={state === 'saving'} className="h-12 w-full rounded bg-brand text-lg font-semibold text-white hover:bg-brand-dark disabled:opacity-60">{state === 'saving' ? 'তৈরি হচ্ছে...' : 'ডাউনলোড করুন'}</button>
                {state === 'failed' && <p role="alert" className="text-sm text-rose-600">কার্ডটি তৈরি করা যায়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।</p>}
            </div>
        </div>
    );
}

/** The same in a window over the page. */
export default function NewsCard({ item, onClose, edit = false }) {
    useEffect(() => {
        const key = (e) => e.key === 'Escape' && onClose();
        const before = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', key);
        return () => {
            document.body.style.overflow = before;
            window.removeEventListener('keydown', key);
        };
    }, [onClose]);

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 p-2 sm:p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
            <div role="dialog" aria-modal="true" aria-label="নিউজ কার্ড" className="mx-auto w-full max-w-[1060px] rounded-lg bg-white text-slate-900 shadow-2xl">
                <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
                    <h2 className="text-lg font-bold">নিউজ কার্ড</h2>
                    <button onClick={onClose} aria-label="বন্ধ করুন" className="grid h-9 w-9 place-items-center rounded text-2xl leading-none text-slate-500 hover:bg-slate-100">×</button>
                </div>
                <CardStudio item={item} edit={edit} />
            </div>
        </div>
    );
}
