/*
 * One e-paper page as SVG, 1200 × 1800 units.
 *
 * A real edition has `page.image` (the scanned page) and only the clickable
 * regions are drawn over it. The demo edition has no image, so each region's
 * article (headline, photo, text) is typeset here from the site's news.
 * Cropping a region for the side panel is just a different viewBox.
 */
import { bn } from '../utils';

export const PAGE_W = 1200;
export const PAGE_H = 1800;

const HEAD = { fontFamily: 'var(--font-heading)', fontWeight: 700 };
const BODY = { fontFamily: 'var(--font-body)' };

/** Split text into lines of at most `max` characters, on word boundaries. */
function wrap(text, max) {
    const lines = [''];
    for (const word of text.split(/\s+/)) {
        const cur = lines[lines.length - 1];
        if (cur && (cur + ' ' + word).length > max) lines.push(word);
        else lines[lines.length - 1] = cur ? `${cur} ${word}` : word;
    }
    return lines;
}

function Lines({ x, y, size, lineHeight, lines, style, fill = '#1a1a1a' }) {
    return (
        <text x={x} y={y} fontSize={size} fill={fill} style={style}>
            {lines.map((l, i) => (
                <tspan key={i} x={x} dy={i === 0 ? 0 : lineHeight}>{l}</tspan>
            ))}
        </text>
    );
}

/** Body text filling a box, cut at the box bottom. */
function TextBlock({ x, y, w, h, text, size = 17 }) {
    if (w < 60 || h < 20) return null;
    const lh = Math.round(size * 1.6);
    const max = Math.floor(w / (size * 0.47));
    const count = Math.floor(h / lh);
    let lines = wrap(text, max);
    while (lines.length < count) lines = lines.concat(lines);
    return <Lines x={x} y={y + size} size={size} lineHeight={lh} lines={lines.slice(0, count)} style={BODY} fill="#333" />;
}

function Photo({ article, x, y, w, h }) {
    return (
        <g>
            <rect x={x} y={y} width={w} height={h} fill="#d9d9d9" />
            <image href={article.image} x={x} y={y} width={w} height={h} preserveAspectRatio="xMidYMid slice" />
        </g>
    );
}

/** Region content in its own coordinate box. */
function Story({ region, body }) {
    const { kind, w, h, article } = region;
    const text = `${article.excerpt} ${body.join(' ')}`;

    if (kind === 'lead') {
        const size = 50;
        const head = wrap(article.title, Math.floor(w / (size * 0.5)));
        const hb = head.length * size * 1.3;
        const pw = Math.round(w * 0.6);
        const ph = 360;
        const py = hb + 25;
        return (
            <>
                <Lines x={0} y={size} size={size} lineHeight={size * 1.3} lines={head} style={HEAD} />
                <Photo article={article} x={0} y={py} w={pw} h={ph} />
                <TextBlock x={pw + 25} y={py} w={w - pw - 25} h={ph} text={text} />
                <TextBlock x={0} y={py + ph + 15} w={(w - 25) / 2} h={h - py - ph - 15} text={body.join(' ')} />
                <TextBlock x={(w + 25) / 2} y={py + ph + 15} w={(w - 25) / 2} h={h - py - ph - 15} text={body.slice(2).join(' ')} />
            </>
        );
    }

    if (kind === 'column') {
        const size = 28;
        const head = wrap(article.title, Math.floor(w / (size * 0.5)));
        const hb = head.length * size * 1.3;
        return (
            <>
                <Lines x={0} y={size} size={size} lineHeight={size * 1.3} lines={head} style={HEAD} />
                <Photo article={article} x={0} y={hb + 15} w={w} h={170} />
                <TextBlock x={0} y={hb + 200} w={w} h={h - hb - 200} text={text} size={16} />
            </>
        );
    }

    // strip: photo left, headline and text right
    const size = 26;
    const pw = 180;
    const head = wrap(article.title, Math.floor((w - pw - 20) / (size * 0.5)));
    const hb = head.length * size * 1.3;
    return (
        <>
            <Photo article={article} x={0} y={0} w={pw} h={Math.min(h, 160)} />
            <Lines x={pw + 20} y={size} size={size} lineHeight={size * 1.3} lines={head} style={HEAD} />
            <TextBlock x={pw + 20} y={hb + 10} w={w - pw - 20} h={h - hb - 10} text={text} size={15} />
        </>
    );
}

function Masthead({ page, siteName, dateLabel, brand }) {
    if (page.number === 1) {
        return (
            <>
                <text x={600} y={150} textAnchor="middle" fontSize={120} style={HEAD} fill="#111">{siteName}</text>
                <rect x={60} y={185} width={1080} height={3} fill="#111" />
                <text x={60} y={220} fontSize={22} style={BODY} fill="#444">{dateLabel}</text>
                <text x={1140} y={220} textAnchor="end" fontSize={22} style={BODY} fill="#444">পৃষ্ঠা {bn(page.number)}</text>
                <rect x={60} y={234} width={1080} height={1} fill="#111" />
            </>
        );
    }
    return (
        <>
            <text x={60} y={95} fontSize={48} style={HEAD} fill="#111">{siteName}</text>
            <rect x={860} y={55} width={280} height={54} fill={brand} />
            <text x={1000} y={93} textAnchor="middle" fontSize={30} style={HEAD} fill="#fff">{page.label}</text>
            <rect x={60} y={125} width={1080} height={3} fill="#111" />
            <text x={60} y={155} fontSize={20} style={BODY} fill="#444">{dateLabel}</text>
            <text x={1140} y={155} textAnchor="end" fontSize={20} style={BODY} fill="#444">পৃষ্ঠা {bn(page.number)}</text>
        </>
    );
}

export default function EpaperPage({ page, body, siteName, dateLabel, viewBox, selected, onSelect, className = '', style }) {
    const brand = 'var(--color-brand)';
    return (
        <svg
            viewBox={viewBox ?? `0 0 ${PAGE_W} ${PAGE_H}`}
            preserveAspectRatio="xMidYMin meet"
            className={className}
            style={style}
            role="img"
            aria-label={`${siteName}, ${page.label}`}
        >
            {page.image ? (
                <image href={page.image} width={PAGE_W} height={PAGE_H} />
            ) : (
                <>
                    <rect width={PAGE_W} height={PAGE_H} fill="#fbfaf6" />
                    <Masthead page={page} siteName={siteName} dateLabel={dateLabel} brand={brand} />
                    {page.regions.map((r, i) => (
                        <svg key={i} x={r.x} y={r.y} width={r.w} height={r.h} viewBox={`0 0 ${r.w} ${r.h}`} overflow="hidden">
                            <Story region={r} body={body} />
                        </svg>
                    ))}
                    {/* Column rules */}
                    {page.regions.slice(1, 3).map((r, i) => (
                        <rect key={i} x={r.x + r.w + 6} y={r.y} width={1} height={r.h} fill="#bbb" />
                    ))}
                    <rect x={60} y={page.regions[1].y - 12} width={1080} height={1} fill="#999" />
                    <rect x={60} y={page.regions[4].y - 12} width={1080} height={1} fill="#999" />
                </>
            )}

            {/* Clickable news regions */}
            {onSelect &&
                page.regions.map((r, i) => (
                    <rect
                        key={`hit-${i}`}
                        x={r.x - 6}
                        y={r.y - 6}
                        width={r.w + 12}
                        height={r.h + 12}
                        onClick={() => onSelect(i)}
                        className={`cursor-pointer transition ${i === selected ? 'fill-brand/10 stroke-brand' : 'fill-transparent stroke-transparent hover:fill-brand/5 hover:stroke-brand/60'}`}
                        strokeWidth={4}
                    >
                        <title>{r.article.title}</title>
                    </rect>
                ))}
        </svg>
    );
}
