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
const TOP = 92;
const GAP = 58; // before the next part
const BRAND = 'var(--color-brand)';
const BOLD = { fontFamily: 'var(--font-body)', fontWeight: 600 };
const HEAD = { fontFamily: 'var(--font-heading)', fontWeight: 700 };

export default function EpaperClip({ ref, page, region, parts, site, dateLabel, narrow = false, className }) {
    const version = useFontsReady();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- version: measure again when the fonts arrive
    const clip = useMemo(() => (parts ? null : layoutClip(region.article, narrow)), [parts, region, narrow, version]);
    const paper = site.epaper ?? {};

    // Marked parts in the size of the uploaded picture
    let y = TOP;
    const pieces = (parts ?? []).map(({ sheet, region: r }, i) => {
        const gap = i ? GAP : 0;
        const piece = { sheet, r, gap, y: y + gap };
        y += gap + r.h;
        return piece;
    });
    const w = clip ? (narrow ? 380 : 860) : Math.max(560, ...pieces.map((p) => p.r.w));
    const h = clip ? clip.region.h : y - TOP;
    const W = w + PAD * 2;
    const H = TOP + h + 60;

    return (
        <svg ref={ref} viewBox={`0 0 ${W} ${H}`} width={W} height={H} className={className} role="img" aria-label={region.article.title} textRendering="geometricPrecision">
            <rect width={W} height={H} fill="#fffefb" />
            {paper.logo ? (
                <image href={paper.logo} x={PAD} y={20} width={180} height={46} preserveAspectRatio="xMinYMid meet" />
            ) : (
                <text x={PAD} y={56} fontSize={clip && narrow ? 22 : 30} fill="#111" style={HEAD}>{site.name}</text>
            )}
            <text textAnchor="end" fontSize={clip && narrow ? 11.5 : 15} fill="#444" style={BOLD}>
                <tspan x={W - PAD} y={40}>{dateLabel}</tspan>
                <tspan x={W - PAD} y={62}>{page.label && `${page.label} • `}পৃষ্ঠা {bn(page.number)}</tspan>
            </text>
            <rect x={PAD} y={74} width={w} height={3} fill={BRAND} />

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
                            <image href={sheet.image} width={sheet.w} height={sheet.h} />
                        </svg>
                    </g>
                ))
            )}

            <rect x={PAD} y={H - 44} width={w} height={3} fill={BRAND} />
            <text x={W / 2} y={H - 15} textAnchor="middle" fontSize={clip && narrow ? 12 : 15} fill="#555" style={BOLD}>
                <tspan fill={BRAND} style={HEAD}>{site.name}</tspan>{paper.website && ` • ${paper.website}`}
            </text>
        </svg>
    );
}
