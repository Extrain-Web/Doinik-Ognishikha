/*
 * One e-paper page as SVG, 1200 × 1800 units.
 *
 * An uploaded edition has `page.image` (the scanned page) and only the clickable
 * regions are laid over it. An automatic edition has no image: each region's
 * article is typeset here like a printed broadsheet (see epaperType.js).
 * Cropping a region for the side panel is just a different viewBox.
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

/** "Inside" box beside the paper's name. */
function Teaser({ teaser, x, flip }) {
    const cx = flip ? x + 172 : x + 48;
    const tx = flip ? x + 112 : x + 108;
    const id = `ear-${teaser.page}`;
    const lines = breakLines(teaser.title, 108, 14, 'bold').map((l) => l.text);
    return (
        <g>
            <clipPath id={id}><circle cx={cx} cy={112} r={48} /></clipPath>
            <circle cx={cx} cy={112} r={51} fill={BRAND} />
            <image href={teaser.image} x={cx - 76} y={64} width={152} height={96} preserveAspectRatio="xMidYMid slice" clipPath={`url(#${id})`} />
            <text textAnchor={flip ? 'end' : 'start'} style={BOLD}>
                <tspan x={tx} y={80} fontSize={14} fill={BRAND}>{teaser.label} • পৃষ্ঠা {bn(teaser.page)}</tspan>
                {lines.slice(0, 4).map((l, i) => <tspan key={i} x={tx} y={102 + i * 20} fontSize={14} fill="#222">{l}</tspan>)}
            </text>
        </g>
    );
}

function Masthead({ page, siteName, tagline, dateLabel, total }) {
    if (page.number === 1) {
        // Largest size at which the name fits between the two boxes
        const nameWidth = breakLines(siteName, 1e9, 100, 'heading')[0]?.width || 600;
        const size = Math.min(124, (610 / nameWidth) * 100);
        return (
            <>
                {page.teasers?.[0] && <Teaser teaser={page.teasers[0]} x={LEFT} />}
                {page.teasers?.[1] && <Teaser teaser={page.teasers[1]} x={RIGHT - 220} flip />}
                {tagline && <text x={600} y={44} textAnchor="middle" fontSize={18} fill={BRAND} style={BOLD}>{tagline}</text>}
                <text x={600} y={160} textAnchor="middle" fontSize={size} fill="#111" style={HEAD}>{siteName}</text>
                <rect x={LEFT} y={208} width={RIGHT - LEFT} height={36} fill={BRAND} />
                <g fontSize={17} fill="#fff" style={BOLD}>
                    <text x={LEFT + 14} y={232}>{dateLabel}</text>
                    <text x={600} y={232} textAnchor="middle">{page.label}</text>
                    <text x={RIGHT - 14} y={232} textAnchor="end">{total ? `${bn(total)} পৃষ্ঠা` : `পৃষ্ঠা ${bn(page.number)}`}</text>
                </g>
                <rect x={LEFT} y={250} width={RIGHT - LEFT} height={1.5} fill="#111" />
            </>
        );
    }
    return (
        <>
            <rect x={LEFT} y={36} width={RIGHT - LEFT} height={4} fill="#111" />
            <rect x={LEFT} y={52} width={66} height={62} fill={BRAND} />
            <text x={LEFT + 33} y={98} textAnchor="middle" fontSize={42} fill="#fff" style={HEAD}>{bn(page.number)}</text>
            <text x={LEFT + 84} y={78} fontSize={24} fill="#111" style={HEAD}>{siteName}</text>
            <text x={LEFT + 84} y={106} fontSize={15} fill="#555" style={BODY}>{dateLabel}</text>
            <text x={RIGHT} y={101} textAnchor="end" fontSize={52} fill={BRAND} style={HEAD}>{page.label}</text>
            <rect x={LEFT} y={126} width={RIGHT - LEFT} height={1.5} fill="#111" />
        </>
    );
}

/** The drawing only. Memoised: hovering and selecting must not typeset the page again. */
const PageArt = memo(function PageArt({ page, siteName, tagline, dateLabel, total, viewBox, className }) {
    const version = useFontsReady();
    return (
        <svg
            viewBox={viewBox ?? `0 0 ${PAGE_W} ${PAGE_H}`}
            preserveAspectRatio="xMidYMin meet"
            className={className}
            role="img"
            aria-label={`${siteName}, ${page.label}`}
            textRendering="geometricPrecision"
        >
            {page.image ? (
                <image href={page.image} width={PAGE_W} height={PAGE_H} />
            ) : (
                <>
                    <rect width={PAGE_W} height={PAGE_H} fill="#fffefb" />
                    <Masthead page={page} siteName={siteName} tagline={tagline} dateLabel={dateLabel} total={total} />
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

    const pct = (n, of) => `${(n / of) * 100}%`;
    return (
        <div className={`relative ${className}`}>
            <PageArt {...art} className="block w-full" />
            {art.page.regions.map((r, i) => (
                <div
                    key={i}
                    className="group absolute hover:z-10 focus-within:z-10"
                    style={{ left: pct(r.x - 5, PAGE_W), top: pct(r.y - 5, PAGE_H), width: pct(r.w + 10, PAGE_W), height: pct(r.h + 10, PAGE_H) }}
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
