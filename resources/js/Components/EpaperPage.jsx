/*
 * One e-paper page as SVG, 1200 × 1800 units.
 *
 * An uploaded edition has `page.image` (the scanned page) and only the clickable
 * regions are laid over it. An automatic edition has no image: each region's
 * article is typeset here like a printed broadsheet (see epaperType.js).
 * A clicked story opens on its own in EpaperClip.jsx.
 */
import { memo, useMemo } from 'react';
import { bn } from '../utils';
import { BODY_SIZE, breakLines, layoutStory, useFontsReady } from './epaperType';

export const PAGE_W = 1200;
export const PAGE_H = 1800;

const LEFT = 39;
const RIGHT = 1161;
const HEAD = { fontFamily: 'var(--font-heading)', fontWeight: 700 };
const BODY = { fontFamily: 'var(--font-body)' };
const BOLD = { fontFamily: 'var(--font-body)', fontWeight: 600 };
const TINT = { blue: '#e8f2f8', cream: '#fbf1dc' };
const BRAND = 'var(--color-brand)';

function Story({ region, version }) {
    // eslint-disable-next-line react-hooks/exhaustive-deps -- version: measure again when the fonts arrive
    const s = useMemo(() => layoutStory(region), [region, version]);
    return <StoryArt region={region} s={s} />;
}

/** Draws a story from its finished layout. */
export function StoryArt({ region, s }) {
    const { style, article, w, h } = region;
    const anchor = style.center ? 'middle' : 'start';

    return (
        <>
            {style.tint && <rect width={w} height={h} fill={TINT[style.tint]} />}
            {s.photo && (
                <>
                    <rect x={s.photo.x} y={s.photo.y} width={s.photo.w} height={s.photo.h} fill="#d5d5d5" />
                    <image href={article.image} x={s.photo.x} y={s.photo.y} width={s.photo.w} height={s.photo.h} preserveAspectRatio="xMidYMid slice" />
                    <text x={s.photo.x + s.photo.w} y={s.photo.y + s.photo.h + 15} textAnchor="end" fontSize={11.5} fill="#666" style={BODY}>ছবি: সংগৃহীত</text>
                </>
            )}
            {s.kicker && <text x={s.kicker.x} y={s.kicker.y} textAnchor={anchor} fontSize={16} fill={BRAND} style={BOLD}>{s.kicker.text}</text>}
            <text textAnchor={anchor} fontSize={s.head.size} fill="#111" style={HEAD}>
                {s.head.lines.map((l, i) => <tspan key={i} x={s.head.x} y={s.head.y + i * s.head.lh}>{l}</tspan>)}
            </text>
            <text x={s.byline.x} y={s.byline.y} fontSize={13} fill="#111" style={BOLD}>{article.author}</text>
            <rect x={s.byline.x} y={s.byline.y + 6} width={s.byline.w} height={0.8} fill="#999" />
            <g fontSize={BODY_SIZE} fill="#222" style={BODY}>
                {s.lines.map((l, i) => <text key={i} x={l.x} y={l.y} style={{ wordSpacing: `${l.gap}px` }}>{l.text}</text>)}
            </g>
            {s.more && <text x={s.more.x} y={s.more.y} fontSize={13.5} fill={BRAND} style={BOLD}>বিস্তারিত পড়ুন ▸</text>}
            {s.quote && (
                <>
                    <rect x={s.quote.x} y={s.quote.y} width={s.quote.w} height={s.quote.h} fill="#f3e9e4" />
                    <rect x={s.quote.x} y={s.quote.y} width={s.quote.w} height={4} fill={BRAND} />
                    <text fontSize={18} fill="#222" style={BOLD}>
                        {s.quote.lines.map((l, i) => <tspan key={i} x={s.quote.x + 12} y={s.quote.y + 34 + i * 27}>{l}</tspan>)}
                    </text>
                </>
            )}
        </>
    );
}

/** Faint logo across the page. Drawn last, otherwise photos would hide most of it. */
/** strong: over a scanned page, whose own print would hide a fainter one. */
export function Watermark({ logo, name, cx, cy, width, strong = false }) {
    if (!logo) return <text x={cx} y={cy} textAnchor="middle" fontSize={width / 7} fill="#000" opacity={strong ? 0.13 : 0.06} style={HEAD}>{name}</text>;
    return <image href={logo} x={cx - width / 2} y={cy - width / 8} width={width} height={width / 4} opacity={strong ? 0.12 : 0.09} style={{ pointerEvents: 'none' }} />;
}

function Masthead({ page, site, dateline, dateLabel }) {
    const paper = site.epaper ?? {};
    if (page.number === 1) {
        // Without a logo: the name in the largest size that fits
        const nameWidth = breakLines(site.name, 1e9, 100, 'heading')[0]?.width || 600;
        return (
            <>
                {paper.logo ? (
                    <image href={paper.logo} x={170} y={10} width={800} height={200} />
                ) : (
                    <text x={600} y={160} textAnchor="middle" fontSize={Math.min(150, (1000 / nameWidth) * 100)} fill="#111" style={HEAD}>{site.name}</text>
                )}
                {paper.website && <text x={970} y={206} textAnchor="end" fontSize={21} fill={BRAND} style={BODY}>{paper.website}</text>}
                <rect x={LEFT} y={220} width={RIGHT - LEFT} height={1.5} fill="#4db3cc" />
                <text x={600} y={244} textAnchor="middle" fontSize={17.5} style={BOLD}>
                    {[...dateline.lead.map((t) => [t, BRAND]), ...dateline.rest.map((t) => [t, '#222'])].map(([t, fill], i) => (
                        <tspan key={i}>
                            {i > 0 && <tspan fill="#777">{'\u00a0 | \u00a0'}</tspan>}
                            <tspan fill={fill}>{t}</tspan>
                        </tspan>
                    ))}
                </text>
                <rect x={LEFT} y={255} width={RIGHT - LEFT} height={1.5} fill="#4db3cc" />
            </>
        );
    }
    return (
        <>
            {paper.logo ? (
                <image href={paper.logo} x={LEFT} y={38} width={290} height={72} preserveAspectRatio="xMinYMid meet" />
            ) : (
                <text x={LEFT} y={90} fontSize={36} fill="#111" style={HEAD}>{site.name}</text>
            )}
            <text x={600} y={94} textAnchor="middle" fontSize={46} fill={BRAND} style={HEAD}>{page.label}</text>
            <text textAnchor="end" fontSize={16} fill="#333" style={BOLD}>
                <tspan x={RIGHT - 78} y={76}>{dateLabel}</tspan>
                {paper.website && <tspan x={RIGHT - 78} y={100} fill={BRAND}>{paper.website}</tspan>}
            </text>
            <rect x={RIGHT - 62} y={48} width={62} height={60} fill="#1a1718" />
            <text x={RIGHT - 31} y={92} textAnchor="middle" fontSize={40} fill="#fff" style={HEAD}>{bn(page.number)}</text>
            <rect x={LEFT} y={122} width={RIGHT - LEFT} height={1.5} fill="#4db3cc" />
            <rect x={LEFT} y={128} width={RIGHT - LEFT} height={1.5} fill="#4db3cc" />
        </>
    );
}

/** The drawing only. Memoised: hovering and selecting must not typeset the page again. */
const PageArt = memo(function PageArt({ page, site, dateline, dateLabel, className }) {
    const version = useFontsReady();
    return (
        <svg
            viewBox={`0 0 ${page.w ?? PAGE_W} ${page.h ?? PAGE_H}`}
            preserveAspectRatio="xMidYMin meet"
            className={className}
            role="img"
            aria-label={`${site.name}, পৃষ্ঠা ${bn(page.number)}`}
            textRendering="geometricPrecision"
        >
            {page.image ? (
                <image href={page.image} width={page.w} height={page.h} />
            ) : (
                <>
                    <rect width={PAGE_W} height={PAGE_H} fill="#fffefb" />
                    <Masthead page={page} site={site} dateline={dateline} dateLabel={dateLabel} />
                    {page.regions.map((r, i) => (
                        <g key={i}>
                            <svg x={r.x} y={r.y} width={r.w} height={r.h} viewBox={`0 0 ${r.w} ${r.h}`} overflow="hidden">
                                <Story region={r} version={version} />
                            </svg>
                            {/* Rules to the next column and the next row */}
                            {r.x + r.w < RIGHT - 5 && <rect x={r.x + r.w + 8.5} y={r.y} width={1} height={r.h} fill="#b5b5b5" />}
                            {r.y + r.h < 1750 && <rect x={r.x} y={r.y + r.h + 11} width={r.w} height={1.2} fill="#555" />}
                        </g>
                    ))}
                    <Watermark logo={site.epaper?.logo} name={site.name} cx={600} cy={1010} width={1000} />
                </>
            )}
        </svg>
    );
});

/**
 * `onSelect(i)` makes the news regions clickable. `actions(region, i)` may return
 * buttons that appear over a region on hover.
 */
export default function EpaperPage({ selected, onSelect, actions, className = '', ...art }) {
    if (!onSelect) return <PageArt {...art} className={className} />;

    // An uploaded page has its own size
    const { w: W = PAGE_W, h: H = PAGE_H } = art.page;
    const gap = W / 240;
    const pct = (n, of) => `${(n / of) * 100}%`;
    return (
        <div className={`relative ${className}`}>
            <PageArt {...art} className="block w-full" />
            {art.page.regions.map((r, i) => (
                <div
                    key={i}
                    className="group absolute hover:z-10 focus-within:z-10"
                    style={{ left: pct(r.x - gap, W), top: pct(r.y - gap, H), width: pct(r.w + gap * 2, W), height: pct(r.h + gap * 2, H) }}
                >
                    <button
                        type="button"
                        onClick={() => onSelect(i)}
                        aria-label={r.article.title}
                        aria-pressed={i === selected}
                        className={`absolute inset-0 cursor-pointer border-2 transition ${i === selected ? 'border-brand' : 'border-transparent group-hover:border-brand/50 group-hover:bg-brand/5'}`}
                    />
                    {actions && (
                        <div className="pointer-events-none absolute bottom-2 left-1/2 flex -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-full bg-ink/90 p-0.5 opacity-0 shadow-lg transition group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100 group-has-[:focus-visible]:pointer-events-auto group-has-[:focus-visible]:translate-y-0 group-has-[:focus-visible]:opacity-100">
                            {actions(r, i)}
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
}
