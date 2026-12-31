/*
 * One story opened large: a newspaper clipping with the whole text, drawn as a
 * single SVG so that it can be saved as PNG or PDF (see epaperDownload.js).
 * On an uploaded edition it is the marked part of the page, with the parts of the
 * story on other pages below it.
 */
import { useMemo } from 'react';
import { bn } from '../utils';
import { layoutClip, useFontsReady } from './epaperType';
import { StoryArt, Watermark } from './EpaperPage';

const PAD = 34;
const GAP = 58; // before the next part
const BRAND = 'var(--color-brand)';
const BOLD = { fontFamily: 'var(--font-body)', fontWeight: 600 };
const HEAD = { fontFamily: 'var(--font-heading)', fontWeight: 700 };

/** Middle of each watermark: one, or several down a tall story. */
function marks({ w, h }) {
    const n = Math.max(1, Math.round(h / (w * 1.2)));
    return Array.from({ length: n }, (_, i) => ((i + 0.5) * h) / n);
}

export default function EpaperClip({ ref, page, region, parts, site, dateLabel, narrow = false, className }) {
    const version = useFontsReady();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- version: measure again when the fonts arrive
    const clip = useMemo(() => (parts ? null : layoutClip(region.article, narrow)), [parts, region, narrow, version]);
    const paper = site.epaper ?? {};

    // An uploaded page is a large picture: the lines above and below the story grow with it
    const w = clip ? (narrow ? 380 : 860) : Math.max(560, ...parts.map((p) => p.region.w));
    const k = clip ? 1 : Math.max(1, w / 800);
    const TOP = 92 * k;

    // Marked parts in the size of the uploaded picture
    let y = TOP;
    const pieces = (parts ?? []).map(({ sheet, region: r }, i) => {
        const gap = i ? GAP : 0;
        const piece = { sheet, r, gap, y: y + gap };
        y += gap + r.h;
        return piece;
    });
    const h = clip ? clip.region.h : y - TOP;
    const W = w + PAD * 2;
    const small = clip && narrow;
    const foot = 34 * k;
    const H = TOP + h + foot;

    return (
        <svg ref={ref} viewBox={`0 0 ${W} ${H}`} width={W} height={H} className={className} role="img" aria-label={region.article.title} textRendering="geometricPrecision">
            <rect width={W} height={H} fill="#fffefb" />
            {paper.logo ? (
                <image href={paper.logo} x={PAD} y={20 * k} width={180 * k} height={46 * k} preserveAspectRatio="xMinYMid meet" />
            ) : (
                <text x={PAD} y={56 * k} fontSize={small ? 22 : 30 * k} fill="#111" style={HEAD}>{site.name}</text>
            )}
            <text textAnchor="end" fontSize={small ? 11.5 : 15 * k} fill="#444" style={BOLD}>
                <tspan x={W - PAD} y={40 * k}>{dateLabel}</tspan>
                <tspan x={W - PAD} y={62 * k}>{page.label && `${page.label} • `}পৃষ্ঠা {bn(page.number)}</tspan>
            </text>
            <rect x={PAD} y={74 * k} width={w} height={3 * k} fill={BRAND} />

            {clip ? (
                <>
                    <svg x={PAD} y={TOP} width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
                        <StoryArt region={clip.region} s={clip.layout} />
                    </svg>
                    <Watermark logo={paper.logo} name={site.name} cx={W / 2} cy={TOP + h / 2} width={w * 0.85} />
                </>
            ) : (
                pieces.map(({ sheet, r, gap, y: top }) => (
                    <g key={r.id}>
                        {gap > 0 && (
                            <>
                                <rect x={PAD} y={top - 40} width={w} height={26} fill="#eceae4" />
                                <text x={W / 2} y={top - 21} textAnchor="middle" fontSize={15} fill="#444" style={BOLD}>বাকি অংশ • পৃষ্ঠা {bn(sheet.number)}</text>
                            </>
                        )}
                        <svg x={PAD + (w - r.w) / 2} y={top} width={r.w} height={r.h} viewBox={`${r.x} ${r.y} ${r.w} ${r.h}`}>
                            {/* Not for the mouse: "save image" would give the whole page (see Epaper.jsx) */}
                            <image href={sheet.image} width={sheet.w} height={sheet.h} style={{ pointerEvents: 'none' }} />
                        </svg>
                        {marks(r).map((cy) => <Watermark key={cy} logo={paper.logo} name={site.name} cx={W / 2} cy={top + cy} width={Math.min(r.w * 0.8, r.h * 2.4)} strong />)}
                    </g>
                ))
            )}

            <rect x={PAD} y={H - foot + 12 * k} width={w} height={3 * k} fill={BRAND} />
        </svg>
    );
}
