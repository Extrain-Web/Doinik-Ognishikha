/*
 * News card (photocard) of a story for Facebook and other social pages:
 * a 1080 × 1080 picture with photo, headline, date and the newspaper's name.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { usePage } from '@inertiajs/react';
import { downloadSvg } from './epaperDownload';
import { breakLines, useFontsReady } from './epaperType';

const SIZE = 1080;
const PHOTO = 620;
const HEAD = { fontFamily: 'var(--font-heading)', fontWeight: 700 };
const BOLD = { fontFamily: 'var(--font-body)', fontWeight: 600 };
const BRAND = 'var(--color-brand)';

/** The largest headline that fits the white part in at most four lines. */
function fit(title) {
    for (const size of [68, 62, 56, 50, 45, 40]) {
        const lines = breakLines(title, SIZE - 130, size, 'heading').map((l) => l.text);
        if (lines.length * size * 1.36 <= 258) return { size, lines };
    }
    const lines = breakLines(title, SIZE - 130, 40, 'heading').map((l) => l.text);
    return { size: 40, lines: lines.length > 4 ? [...lines.slice(0, 3), `${lines[3]}…`] : lines };
}

/** item: { id, title, image, category, date } */
export default function NewsCard({ item, onClose }) {
    const { site } = usePage().props;
    const svg = useRef(null);
    const version = useFontsReady();
    const [state, setState] = useState(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- version: measure again when the fonts arrive
    const head = useMemo(() => fit(item.title), [item.title, version]);
    const chip = useMemo(() => (breakLines(item.category, 900, 30, 'body')[0]?.width ?? 120) + 52, [item.category, version]); // eslint-disable-line react-hooks/exhaustive-deps
    const lh = head.size * 1.36;
    const top = 690 + (258 - head.lines.length * lh) / 2 + head.size;
    const website = window.location.host.replace(/^www\./, '');

    useEffect(() => {
        const key = (e) => e.key === 'Escape' && onClose();
        window.addEventListener('keydown', key);
        return () => window.removeEventListener('keydown', key);
    }, [onClose]);

    const save = async () => {
        setState('saving');
        try {
            await downloadSvg(svg.current, `news-card-${item.id}`, 'png', 1);
            setState(null);
        } catch (e) {
            console.error(e);
            setState('failed');
        }
    };

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
            <div role="dialog" aria-modal="true" aria-label="নিউজ কার্ড" className="mx-auto w-full max-w-[540px] rounded-lg bg-white p-4 text-slate-900 shadow-2xl">
                <svg ref={svg} viewBox={`0 0 ${SIZE} ${SIZE}`} className="block w-full border border-slate-200" role="img" aria-label={item.title}>
                    <rect width={SIZE} height={SIZE} fill="#fff" />
                    <rect width={SIZE} height={PHOTO} fill="#d9dde3" />
                    <image href={item.image} width={SIZE} height={PHOTO} preserveAspectRatio="xMidYMid slice" />
                    <rect y={PHOTO} width={SIZE} height={10} fill={BRAND} />

                    {/* Category on the edge of the photo, date beside it */}
                    <rect x={(SIZE - chip) / 2} y={PHOTO - 26} width={chip} height={62} rx={31} fill={BRAND} stroke="#fff" strokeWidth={5} />
                    <text x={SIZE / 2} y={PHOTO + 15} textAnchor="middle" fontSize={30} fill="#fff" style={BOLD}>{item.category}</text>

                    <text textAnchor="middle" fontSize={head.size} fill="#111" style={HEAD}>
                        {head.lines.map((l, i) => <tspan key={i} x={SIZE / 2} y={top + i * lh}>{l}</tspan>)}
                    </text>

                    {/* Newspaper */}
                    <rect y={964} width={SIZE} height={116} fill="#14181f" />
                    <rect y={964} width={14} height={116} fill={BRAND} />
                    {site.logo_footer
                        ? <image href={site.logo_footer} x={44} y={984} width={420} height={76} preserveAspectRatio="xMinYMid meet" />
                        : <text x={44} y={1036} fontSize={46} fill="#fff" style={HEAD}>{site.name}</text>}
                    <text x={SIZE - 44} y={1014} textAnchor="end" fontSize={27} fill="#fff" style={BOLD}>{item.date}</text>
                    <text x={SIZE - 44} y={1052} textAnchor="end" fontSize={25} fill="#c4cad3" style={BOLD}>{website}</text>
                </svg>

                <div className="mt-4 flex items-center gap-2">
                    <button onClick={save} disabled={state === 'saving'} className="h-11 flex-1 rounded bg-brand font-semibold text-white hover:bg-brand-dark disabled:opacity-60">{state === 'saving' ? 'তৈরি হচ্ছে...' : 'ডাউনলোড করুন'}</button>
                    <button onClick={onClose} className="h-11 rounded border border-slate-300 px-5 hover:border-slate-500">বন্ধ</button>
                </div>
                {state === 'failed' && <p className="mt-2 text-sm text-rose-600">কার্ডটি তৈরি করা যায়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।</p>}
            </div>
        </div>
    );
}
