/*
 * The designs of the news card. Each one draws a complete 1080-wide SVG from
 * c = { title, highlight, image, focus, category, date, website, logo, name, H }.
 * No filters and no masks: they come out differently when the SVG is saved as a
 * picture, so shadows are made of a few soft strokes on top of each other.
 */
import { GLOW_PAD } from './logoGlow';
import { useCallback, useEffect, useState } from 'react';
import { bn } from '../utils';
import { CLASSIC } from './newsCardClassic';

const W = 1080;
const BRAND = 'var(--color-brand)';
const DARK = 'var(--color-brand-dark)';
const INK = '#0f131a';
const YELLOW = '#ffd21f';

/* ---------- Type ---------- */
// lead: line height, rise: from the top of a line to its baseline
const SANS = { family: "'Anek Bangla', sans-serif", weight: 800, lead: 1.2, rise: 0.93 };
const SERIF = { family: "'Noto Serif Bengali', serif", weight: 900, lead: 1.27, rise: 0.97 };
const SMALL = { family: "'Anek Bangla', sans-serif", weight: 600 };
// The heavy type runs its words together, so they get a little more room (in em)
const SPACE = 0.07;
const css = (f) => ({ fontFamily: f.family, fontWeight: f.weight, wordSpacing: `${SPACE}em` });
const FONTS = 'https://fonts.googleapis.com/css2?family=Anek+Bangla:wght@600;800&family=Noto+Serif+Bengali:wght@900&display=swap';

let ctx;
let widths = new Map();
let fontsIn;

/** Load the heavy headline fonts, only when somebody opens a card. True once they are in. */
async function loadFonts() {
    for (let turn = 0; turn < 3; turn++) {
        const link = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: FONTS });
        const arrived = await new Promise((resolve) => {
            link.onload = () => resolve(true);
            link.onerror = () => resolve(false);
            document.head.append(link);
        });
        const faces = arrived && (await Promise.all([SANS, SERIF, SMALL].map((f) => document.fonts.load(`${f.weight} 20px ${f.family}`, 'বাংলা a1'))).catch(() => null));
        if (faces?.every((list) => list.length)) {
            widths = new Map();
            return true;
        }
        link.remove();
        await new Promise((resolve) => setTimeout(resolve, 700));
    }
    fontsIn = undefined;
    return false;
}

/** ready: the fonts are in. ensure(): wait for them, trying again if they failed before. */
export function useCardFonts() {
    const [ready, setReady] = useState(false);
    const ensure = useCallback(async () => {
        const ok = await (fontsIn ??= loadFonts());
        if (ok) setReady(true);
        return ok;
    }, []);
    useEffect(() => {
        ensure();
    }, [ensure]);
    return [ready, ensure];
}

function widthOf(text, size, f = SMALL) {
    const key = `${f.weight}${f.family}|${text}`;
    let w = widths.get(key);
    if (w === undefined) {
        ctx ??= document.createElement('canvas').getContext('2d');
        ctx.font = `${f.weight} 100px ${f.family}`;
        w = ctx.measureText(text).width + (text.split(' ').length - 1) * SPACE * 100;
        widths.set(key, w);
    }
    return (w * size) / 100;
}

function breakLines(text, width, size, f) {
    const lines = [];
    for (const word of text.split(/\s+/).filter(Boolean)) {
        const last = lines.at(-1);
        if (last && widthOf(`${last} ${word}`, size, f) <= width) lines[lines.length - 1] = `${last} ${word}`;
        else lines.push(word);
    }
    return lines;
}

/** The largest headline that fits the box, with lines of about the same length. */
function fit(title, w, h, max, maxLines, f) {
    const wide = (lines, limit, size) => lines.some((l) => widthOf(l, size, f) > limit);
    let size = max;
    let lines = [];
    for (; size > 34; size -= 2) {
        lines = breakLines(title, w, size, f);
        if (lines.length <= maxLines && lines.length * size * f.lead <= h && !wide(lines, w, size)) break;
    }
    // A little smaller when that saves a line: narrow columns otherwise get one word per line
    if (w < 600) {
        const smaller = [0.92, 0.85].map((k) => Math.round(size * k)).find((s) => s >= 34 && breakLines(title, w, s, f).length < lines.length);
        if (smaller) size = smaller;
    }
    lines = breakLines(title, w, size, f);
    const room = Math.max(1, Math.min(maxLines, Math.floor(h / (size * f.lead))));
    if (lines.length > room) return { size, lines: [...lines.slice(0, room - 1), `${lines[room - 1]}…`] };
    for (let narrow = w - 20; narrow > w * 0.5; narrow -= 20) {
        const next = breakLines(title, narrow, size, f);
        if (next.length > lines.length || wide(next, narrow, size)) break;
        lines = next;
    }
    return { size, lines };
}

/** Headline in a box. valign: top | middle | bottom. Returns its place too, for things drawn beside it. */
function place(c, { w, h, y, max, maxLines = 5, font = SANS, valign = 'middle' }) {
    const { size, lines } = fit(c.title, w, h, max, maxLines, font);
    const height = lines.length * size * font.lead;
    const free = h - height;
    return { size, lines, font, height, top: y + (valign === 'top' ? 0 : valign === 'bottom' ? free : free / 2) };
}
function Headline({ c, at, x, fill, color, anchor = 'start' }) {
    let n = 0;
    return (
        <g fontSize={at.size} style={css(at.font)} textAnchor={anchor} fill={fill}>
            {at.lines.map((l, i) => (
                <text key={i} x={x} y={at.top + at.size * at.font.rise + i * at.size * at.font.lead}>
                    {l.split(' ').map((word, k) => {
                        const on = c.highlight.has(n++);
                        return <tspan key={k} fill={on ? color : undefined}>{k > 0 && ' '}{word}</tspan>;
                    })}
                </text>
            ))}
        </g>
    );
}

/* ---------- Parts ---------- */
const Text = ({ size = 28, fill = '#fff', anchor, children, ...rest }) => <text fontSize={size} fill={fill} textAnchor={anchor} style={css(SMALL)} {...rest}>{children}</text>;

const Photo = ({ c, x = 0, y = 0, w = W, h, clip }) => (
    <g clipPath={clip}>
        <rect x={x} y={y} width={w} height={h} fill="#cfd4db" />
        <image href={c.image} x={x} y={y} width={w} height={h} preserveAspectRatio={`${c.focus} slice`} />
    </g>
);

/** Soft shadow round a shape. */
const Shadow = ({ d, size = 40, opacity = 0.32, dy = 0 }) => (
    <g fill="none" stroke="#000" strokeLinejoin="round" transform={dy ? `translate(0 ${dy})` : undefined}>
        {Array.from({ length: 24 }, (_, i) => <path key={i} d={d} strokeWidth={((i + 1) * size) / 12} strokeOpacity={opacity / 24} />)}
    </g>
);

/** With its white glow (or the name, which gets a white edge) the logo needs no plate under it. */
const lit = (c) => Boolean(c.glow || !c.logo);

/** Logo, or the name when there is none. Most logos are dark: on a light ground, or with `glow`. */
function Mark({ c, x, y, w, h, align = 'xMid', glow = false }) {
    if (glow && c.glow) {
        // The picture has room for the glow around the logo: the logo itself fills the box
        const lh = Math.min(h, w / c.glow.ratio);
        const lw = lh * c.glow.ratio;
        const pad = lh * GLOW_PAD;
        return <image href={c.glow.src} x={x + (align === 'xMid' ? (w - lw) / 2 : 0) - pad} y={y + (h - lh) / 2 - pad} width={lw + pad * 2} height={lh + pad * 2} />;
    }
    if (c.logo) return <image href={c.logo} x={x} y={y} width={w} height={h} preserveAspectRatio={`${align}YMid meet`} />;
    const size = Math.min(h * 0.72, (w / widthOf(c.name, 100, SERIF)) * 100);
    const mid = align === 'xMid';
    return <text x={mid ? x + w / 2 : x} y={y + h / 2 + size * 0.34} textAnchor={mid ? 'middle' : 'start'} fontSize={size} fill={INK} stroke={glow ? '#fff' : undefined} strokeWidth={glow ? size * 0.16 : undefined} strokeLinejoin="round" paintOrder="stroke" style={css(SERIF)}>{c.name}</text>;
}

/** Category: a small plate with a bright edge. */
const tagWidth = (text, size) => widthOf(text, size) + size * 1.7;
function Tag({ text, x, y, size = 34, fill = BRAND, color = '#fff', edge = YELLOW }) {
    const w = tagWidth(text, size);
    const h = size * 1.7;
    return (
        <g>
            <Shadow d={`M${x} ${y}h${w}v${h}h${-w}z`} size={16} opacity={0.22} dy={5} />
            <rect x={x} y={y} width={w} height={h} fill={fill} />
            <rect x={x} y={y} width={8} height={h} fill={edge} />
            <Text x={x + w / 2 + 4} y={y + h * 0.66} anchor="middle" size={size} fill={color}>{text}</Text>
        </g>
    );
}

const Globe = ({ x, y, color, r = 12 }) => (
    <g transform={`translate(${x} ${y})`} fill="none" stroke={color} strokeWidth={2.4}>
        <circle r={r} /><ellipse rx={r * 0.42} ry={r} /><path d={`M${-r} 0h${r * 2}`} />
    </g>
);
/** Website with its globe; x is the left or the right end. */
function Site({ c, x, y, end, size = 29, fill = '#fff', globe = fill }) {
    const w = widthOf(c.website, size);
    const left = end ? x - w : x + 36;
    return <><Globe x={left - 23} y={y - size * 0.33} color={globe} /><Text x={left} y={y} size={size} fill={fill}>{c.website}</Text></>;
}

const Fade = ({ id, color = '#05070b', stops }) => (
    <linearGradient id={id} x2={0} y2={1}>{stops.map(([at, o]) => <stop key={at} offset={at} stopColor={color} stopOpacity={o} />)}</linearGradient>
);
const Metal = ({ id }) => (
    <linearGradient id={id}><stop stopColor={DARK} /><stop offset="0.45" stopColor={BRAND} /><stop offset="0.7" stopColor={BRAND} /><stop offset="1" stopColor={DARK} /></linearGradient>
);

/* ---------- 1. Waves ---------- */
function Waves({ c, id }) {
    const H = c.H;
    const p = H - 462;
    const line = (l, m, r) => `M-60 ${p + l}C230 ${p + 104 + m} 470 ${p + 62 + m} 690 ${p - 6 + m}S1000 ${p - 84 + r} 1140 ${p - 66 + r}`;
    const area = (l, m, r) => `${line(l, m, r)}V${H + 60}H-60z`;
    const at = place(c, { y: p + 86, w: 968, h: 292, max: 92, maxLines: 4 });
    return (
        <>
            <defs>
                <Metal id={`${id}r`} />
                <Fade id={`${id}t`} stops={[[0, 0.5], [1, 0]]} />
                <Fade id={`${id}b`} stops={[[0, 0], [1, 0.55]]} />
                <linearGradient id={`${id}w`} x2="0" y2="1"><stop offset="0.3" stopColor="#fff" /><stop offset="1" stopColor="#eceff3" /></linearGradient>
            </defs>
            <Photo c={c} h={p + 100} />
            <rect width={W} height={260} fill={`url(#${id}t)`} />
            <rect y={p - 240} width={W} height={340} fill={`url(#${id}b)`} />

            {/* Ribbons, thicker towards the right */}
            <Shadow d={line(-44, -52, -76)} size={56} opacity={0.5} />
            <path d={area(-44, -52, -76)} fill={INK} />
            <path d={area(-30, -34, -50)} fill={YELLOW} />
            <path d={area(-24, -27, -42)} fill={`url(#${id}r)`} />
            <Shadow d={line(0, 0, 0)} size={18} opacity={0.35} />
            <path d={area(0, 0, 0)} fill={`url(#${id}w)`} />
            <g fill="none" stroke={BRAND} strokeOpacity={0.09} strokeWidth={3}>
                {[90, 130, 170, 210, 250, 290].map((r) => <circle key={r} cx={W + 10} cy={H - 60} r={r} />)}
            </g>

            {/* Logo */}
            {!lit(c) && (
                <>
                    <Shadow d="M0 0H440L396 134H0z" size={30} opacity={0.4} dy={6} />
                    <path d="M0 0H470L426 134H0z" fill={`url(#${id}r)`} />
                    <path d="M0 0H446L402 134H0z" fill="#fff" />
                </>
            )}
            <Mark glow c={c} x={44} y={lit(c) ? 34 : 20} w={326} h={94} align="xMin" />

            <Tag text={c.category} x={56} y={p - 4} />
            <Headline c={c} at={at} x={W / 2} anchor="middle" fill={INK} color={BRAND} />

            <rect y={H - 68} width={W} height={68} fill={INK} />
            <path d={`M0 ${H - 68}H376L350 ${H}H0z`} fill={`url(#${id}r)`} />
            <path d={`M376 ${H - 68}h9l-26 68h-9z`} fill={YELLOW} />
            <Text x={172} y={H - 24} anchor="middle" size={29}>{c.date}</Text>
            <Site c={c} x={W - 52} y={H - 24} end globe={YELLOW} />
        </>
    );
}

/* ---------- 2. Full photo ---------- */
function Cinema({ c, id }) {
    const H = c.H;
    const at = place(c, { y: H - 470, w: 948, h: 340, max: 96, maxLines: 4, valign: 'bottom' });
    const tag = at.top - 88;
    return (
        <>
            <defs>
                <Fade id={`${id}g`} stops={[[0, 0], [0.3, 0.42], [0.55, 0.86], [1, 0.98]]} />
                <Fade id={`${id}t`} stops={[[0, 0.62], [1, 0]]} />
                <radialGradient id={`${id}r`} cx="0" cy="1" r="0.95"><stop stopColor={BRAND} stopOpacity={0.62} /><stop offset="1" stopColor={BRAND} stopOpacity={0} /></radialGradient>
                <Metal id={`${id}m`} />
            </defs>
            <Photo c={c} h={H} />
            <rect width={W} height={280} fill={`url(#${id}t)`} />
            <rect y={H - 760} width={W} height={760} fill={`url(#${id}g)`} />
            <rect y={H - 520} width={W} height={520} fill={`url(#${id}r)`} />

            {/* Thin frame, open where the headline begins */}
            <path d={`M30 ${tag - 40}V30H1050V${H - 98}`} fill="none" stroke="#fff" strokeOpacity={0.55} strokeWidth={2.5} />

            {!lit(c) && (
                <>
                    <Shadow d="M66 0H426V146H66z" size={34} opacity={0.45} dy={8} />
                    <rect x={66} width={360} height={146} fill="#fff" />
                    <rect x={66} y={146} width={360} height={9} fill={`url(#${id}m)`} />
                </>
            )}
            <Mark glow c={c} x={lit(c) ? 66 : 92} y={lit(c) ? 58 : 34} w={308} h={92} />
            <Text x={W - 60} y={82} anchor="end" size={31}>{c.date}</Text>

            <Tag text={c.category} x={66} y={tag} size={35} />
            <Headline c={c} at={at} x={66} fill="#fff" color={YELLOW} />

            <rect y={H - 70} width={W} height={70} fill={`url(#${id}m)`} />
            <rect y={H - 74} width={W} height={4} fill={YELLOW} />
            <Site c={c} x={66} y={H - 25} size={30} />
            <Text x={W - 60} y={H - 25} anchor="end" size={30}>বিস্তারিত ওয়েবসাইটে</Text>
        </>
    );
}

/* ---------- 3. Red, cut at an angle ---------- */
function Bold({ c, id }) {
    const H = c.H;
    const p = H - 400; // the cut at the left; it rises to the right
    const cut = (d, e = d) => `M-40 ${p + 8 + d}L1120 ${p - 168 + e}`;
    const below = (d, e) => `${cut(d, e)}V${H + 40}H-40z`;
    const at = place(c, { y: p + 28, w: 940, h: 282, max: 92, maxLines: 4 });
    const w = tagWidth(c.category, 36);
    return (
        <>
            <defs>
                <linearGradient id={`${id}b`} x2="1" y2="1"><stop stopColor={DARK} /><stop offset="0.5" stopColor={BRAND} /><stop offset="1" stopColor={DARK} /></linearGradient>
                <Fade id={`${id}t`} stops={[[0, 0.5], [1, 0]]} />
                <Fade id={`${id}g`} stops={[[0, 0], [1, 0.6]]} />
                <linearGradient id={`${id}f`} x2="0" y2="1"><stop stopColor="#fff" stopOpacity={0.13} /><stop offset="1" stopColor="#fff" stopOpacity={0} /></linearGradient>
            </defs>
            <Photo c={c} h={p + 20} />
            <rect width={W} height={260} fill={`url(#${id}t)`} />
            <rect y={p - 380} width={W} height={400} fill={`url(#${id}g)`} />

            <Shadow d={cut(-46, -92)} size={60} opacity={0.5} />
            <path d={below(-46, -92)} fill={INK} />
            <path d={below(-30, -52)} fill={YELLOW} />
            <path d={below(-20, -36)} fill="#fff" />
            <path d={below(0, 0)} fill={`url(#${id}b)`} />
            {/* Light and dark facets */}
            <path d={`M560 ${H}L880 ${p - 132}L1080 ${p - 162}V${H}z`} fill={`url(#${id}f)`} />
            <path d={`M800 ${H}L1080 ${p - 40}V${H}z`} fill="#000" opacity={0.13} />
            <path d={`M0 ${p + 2}L330 ${H}H0z`} fill="#000" opacity={0.13} />

            {/* Logo hangs from the right corner */}
            {!lit(c) && (
                <>
                    <Shadow d="M684 0H1080V136H728z" size={30} opacity={0.4} dy={6} />
                    <path d="M632 0H1080V136H676z" fill={INK} />
                    <path d="M652 0H1080V136H696z" fill={YELLOW} />
                    <path d="M664 0H1080V136H708z" fill="#fff" />
                </>
            )}
            <Mark glow c={c} x={724} y={lit(c) ? 36 : 20} w={308} h={96} />
            <Text x={56} y={76} size={31}>{c.date}</Text>
            <rect x={56} y={94} width={84} height={5} fill={YELLOW} />

            <g transform={`rotate(-8.630 56 ${p - 52})`}>
                <path d={`M56 ${p - 88}h${w + 16}l-16 62h${-w}z`} fill={YELLOW} />
                <Text x={60 + w / 2} y={p - 44} anchor="middle" size={36} fill={INK}>{c.category}</Text>
            </g>
            <Headline c={c} at={at} x={W / 2} anchor="middle" fill="#fff" color={YELLOW} />

            <rect x={56} y={H - 76} width={W - 112} height={2} fill="#fff" opacity={0.35} />
            <Site c={c} x={56} y={H - 28} globe={YELLOW} />
            <Text x={W - 56} y={H - 28} anchor="end" size={29}>বিস্তারিত ওয়েবসাইটে</Text>
        </>
    );
}

/* ---------- 4. Person / statement ---------- */
const QUOTE = 'M0 62C0 24 22 4 58 0V20C40 24 32 34 32 48H58V96H0zM72 62C72 24 94 4 130 0V20C112 24 104 34 104 48H130V96H72z';
function Statement({ c, id }) {
    const H = c.H;
    const edge = (d) => `M${730 + d} -20C${540 + d} ${H * 0.26} ${540 + d} ${H * 0.7} ${766 + d} ${H + 20}`;
    const right = (d) => `${edge(d)}H${W + 20}V-20z`;
    const said = /[‘’“”'"]/.test(c.title);
    const at = place(c, { y: 290, w: 462, h: H - 290 - 210, max: 78, maxLines: 9, font: SERIF });
    return (
        <>
            <defs>
                <clipPath id={`${id}c`}><path d={right(0)} /></clipPath>
                <linearGradient id={`${id}p`} x2="1" y2="1"><stop stopColor="#fff" /><stop offset="1" stopColor="#ebe6dc" /></linearGradient>
                <Fade id={`${id}g`} stops={[[0, 0.12], [0.35, 0], [0.7, 0], [1, 0.6]]} />
                <Metal id={`${id}m`} />
            </defs>
            <rect width={W} height={H} fill={`url(#${id}p)`} />
            <Shadow d={edge(-46)} size={52} opacity={0.38} />
            <path d={right(-46)} fill={INK} />
            <path d={right(-32)} fill={YELLOW} />
            <path d={right(-25)} fill={BRAND} />
            <Photo c={c} x={540} w={540} h={H} clip={`url(#${id}c)`} />
            <g clipPath={`url(#${id}c)`}><rect x={500} width={580} height={H} fill={`url(#${id}g)`} /></g>

            <Mark c={c} x={56} y={46} w={350} h={100} align="xMin" />
            {said
                ? <path d={QUOTE} transform={`translate(56 ${at.top - 100}) scale(0.860)`} fill={BRAND} />
                : <><rect x={56} y={at.top - 34} width={116} height={10} fill={BRAND} /><rect x={180} y={at.top - 34} width={34} height={10} fill={INK} /></>}
            <Headline c={c} at={at} x={56} fill={INK} color={BRAND} />

            <Tag text={c.category} x={56} y={H - 182} size={33} />
            <Text x={56} y={H - 76} size={28} fill="#444b57">{c.date}</Text>
            <Site c={c} x={56} y={H - 34} size={28} fill={INK} globe={BRAND} />
        </>
    );
}

/* ---------- 5. Torn newspaper ---------- */
/** A torn edge that is the same every time. */
function torn(y, seed, rough = 15) {
    let a = seed;
    const next = () => (a = (a * 16807) % 2147483647) / 2147483647;
    let d = `M-30 ${y}`;
    for (let x = -30; x < W + 30;) {
        x += 5 + next() * 15;
        d += `L${x.toFixed(1)} ${(y + Math.sin(x / 170 + 1) * 15 + Math.sin(x / 47) * 4 + (next() - 0.5) * rough).toFixed(1)}`;
    }
    return d;
}
function Paper({ c, id }) {
    const H = c.H;
    const p = H - 528;
    const edge = torn(p + 6, 9001, 11);
    const at = place(c, { y: p + 104, w: 960, h: 286, max: 86, maxLines: 4, font: SERIF });
    const w = widthOf(c.category, 34) + 60;
    return (
        <>
            <defs>
                <linearGradient id={`${id}p`} x2="0" y2="1"><stop stopColor="#fffdf6" /><stop offset="1" stopColor="#efe7d3" /></linearGradient>
                <pattern id={`${id}l`} width={7} height={7} patternUnits="userSpaceOnUse"><circle cx={2} cy={2} r={0.8} fill="#7d6c45" opacity={0.17} /></pattern>
                <Fade id={`${id}t`} stops={[[0, 0.35], [0.3, 0], [0.7, 0], [1, 0.4]]} />
                <Metal id={`${id}m`} />
            </defs>
            <Photo c={c} h={p + 60} />
            <rect width={W} height={p + 60} fill={`url(#${id}t)`} />

            {/* A red sheet under the paper, both torn */}
            <Shadow d={torn(p - 34, 77, 12)} size={46} opacity={0.5} />
            <path d={`${torn(p - 34, 77, 12)}V${H}H-30z`} fill={`url(#${id}m)`} />
            <Shadow d={torn(p - 10, 4211, 17)} size={26} opacity={0.45} />
            <path d={`${torn(p - 10, 4211, 17)}V${H}H-30z`} fill="#fff" />
            <path d={`${edge}V${H}H-30z`} fill={`url(#${id}p)`} />
            <path d={`${edge}V${H}H-30z`} fill={`url(#${id}l)`} />

            {/* Category between double rules */}
            {[56, W / 2 + w / 2 + 18].map((x) => (
                <g key={x} fill={INK}><rect x={x} y={p + 58} width={W / 2 - w / 2 - 74} height={4} /><rect x={x} y={p + 66} width={W / 2 - w / 2 - 74} height={1.5} /></g>
            ))}
            <rect x={W / 2 - w / 2} y={p + 33} width={w} height={58} fill={BRAND} />
            <Text x={W / 2} y={p + 73} anchor="middle" size={34}>{c.category}</Text>

            <Headline c={c} at={at} x={W / 2} anchor="middle" fill={INK} color={BRAND} />

            {/* Masthead */}
            <rect x={56} y={H - 122} width={968} height={5} fill={INK} />
            <rect x={56} y={H - 113} width={968} height={1.5} fill={INK} />
            <Mark c={c} x={W / 2 - 165} y={H - 104} w={330} h={90} />
            <Text x={56} y={H - 48} size={28} fill="#3d3a33">{c.date}</Text>
            <Text x={W - 56} y={H - 48} anchor="end" size={28} fill="#3d3a33">{c.website}</Text>
        </>
    );
}

export const DESIGNS = [
    { key: 'waves', name: 'ঢেউ', Art: Waves },
    { key: 'cinema', name: 'বড় ছবি', Art: Cinema },
    { key: 'bold', name: 'লাল কাট', Art: Bold },
    { key: 'statement', name: 'ব্যক্তি ও উক্তি', Art: Statement },
    { key: 'paper', name: 'ছেঁড়া কাগজ', Art: Paper },
    ...CLASSIC,
];

/** Words of the headline to colour at first: the quoted part, or the shorter side of a comma or colon. */
export function keyWords(title) {
    const words = title.split(/\s+/).filter(Boolean);
    const range = (from, to) => new Set(Array.from({ length: to - from }, (_, i) => from + i));
    const start = words.findIndex((w) => /^[‘“'"]/.test(w));
    const end = words.findIndex((w, i) => i >= start && /[’”'"][,:।?!]*$/.test(w));
    if (start >= 0 && end >= start && end - start + 1 < words.length) return range(start, end + 1);
    const cut = words.findIndex((w) => /[,:;]$/.test(w)) + 1;
    if (cut > 0 && cut < words.length) return cut <= words.length - cut ? range(0, cut) : range(cut, words.length);
    // Otherwise the end, where a Bangla headline says what happened
    return words.length > 3 ? range(words.length - Math.max(2, Math.round(words.length / 3)), words.length) : new Set();
}

export function CardArt({ design, c, ref, ...rest }) {
    const { Art, key } = DESIGNS.find((d) => d.key === design) ?? DESIGNS[0];
    return (
        <svg ref={ref} viewBox={`0 0 ${W} ${c.H}`} {...rest} role="img" aria-label={c.title}>
            <Art c={{ ...c, category: c.category || c.name, date: bn(c.date ?? '') }} id={`${key}${c.H}`} />
        </svg>
    );
}
