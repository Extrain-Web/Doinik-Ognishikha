/*
 * One story opened large: a newspaper clipping with the whole text, drawn as a
 * single SVG so that it can be saved as PNG or PDF (see epaperDownload.js).
 * On an uploaded edition it is the marked part of the scanned page.
 */
import { useMemo } from 'react';
import { bn } from '../utils';
import { layoutClip, useFontsReady } from './epaperType';
import { PAGE_H, PAGE_W, StoryArt, Watermark } from './EpaperPage';

const PAD = 34;
const TOP = 92;
const BOLD = { fontFamily: 'var(--font-body)', fontWeight: 600 };
const HEAD = { fontFamily: 'var(--font-heading)', fontWeight: 700 };

export default function EpaperClip({ ref, page, region, site, dateLabel, narrow = false, className }) {
    const version = useFontsReady();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- version: measure again when the fonts arrive
    const clip = useMemo(() => (page.image ? null : layoutClip(region.article, narrow)), [page, region, narrow, version]);
    const paper = site.epaper ?? {};

    // Scanned page: show its marked part under the same header
    const w = narrow ? 380 : 860;
    const h = clip ? clip.region.h : (region.h / region.w) * w;
    const W = w + PAD * 2;
    const H = TOP + h + 52;

    return (
        <svg ref={ref} viewBox={`0 0 ${W} ${H}`} width={W} height={H} className={className} role="img" aria-label={region.article.title} textRendering="geometricPrecision">
            <rect width={W} height={H} fill="#fffefb" />
            {paper.logo ? (
                <image href={paper.logo} x={PAD} y={20} width={180} height={46} preserveAspectRatio="xMinYMid meet" />
            ) : (
                <text x={PAD} y={56} fontSize={narrow ? 22 : 30} fill="#111" style={HEAD}>{site.name}</text>
            )}
            <text textAnchor="end" fontSize={narrow ? 11.5 : 15} fill="#444" style={BOLD}>
                <tspan x={W - PAD} y={40}>{dateLabel}</tspan>
                <tspan x={W - PAD} y={62}>{page.label} • পৃষ্ঠা {bn(page.number)}</tspan>
            </text>
            <rect x={PAD} y={74} width={w} height={2} fill="#111" />

            {clip ? (
                <>
                    <svg x={PAD} y={TOP} width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
                        <StoryArt region={clip.region} s={clip.layout} />
                    </svg>
                    <Watermark logo={paper.logo} name={site.name} cx={W / 2} cy={TOP + h / 2} width={w * 0.85} />
                </>
            ) : (
                <svg x={PAD} y={TOP} width={w} height={h} viewBox={`${region.x} ${region.y} ${region.w} ${region.h}`}>
                    <image href={page.image} width={PAGE_W} height={PAGE_H} />
                </svg>
            )}

            <rect x={PAD} y={H - 38} width={w} height={1} fill="#999" />
            <text x={W / 2} y={H - 15} textAnchor="middle" fontSize={13} fill="#555" style={BOLD}>{paper.website || site.name}</text>
        </svg>
    );
}
