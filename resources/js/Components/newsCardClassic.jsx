/*
 * The first five news card designs: lighter type, set in the site's own fonts.
 * Same rules as newsCardArt.jsx, which lists them after its own.
 */
import { GLOW_PAD } from './logoGlow';
import { breakLines } from './epaperType';

const W = 1080;
const HEAD = { fontFamily: 'var(--font-heading)', fontWeight: 700 };
const BOLD = { fontFamily: 'var(--font-body)', fontWeight: 600 };
const BRAND = 'var(--color-brand)';
const DARK = 'var(--color-brand-dark)';
const INK = '#11151c';
const YELLOW = '#ffd43b';
const LEAD = 1.3; // line height of the headline

const widthOf = (text, size, font = 'body') => breakLines(text || ' ', 1e6, size, font)[0]?.width ?? 0;

/** The largest headline that fits the box, with lines of about the same length. */
function fit(title, w, h, max, maxLines = 5) {
    let size = max;
    let lines = [];
    for (; size >= 34; size -= 2) {
        lines = breakLines(title, w, size, 'heading');
        if (lines.length <= maxLines && lines.length * size * LEAD <= h && lines.every((l) => l.width <= w)) break;
    }
    size = Math.max(size, 34);
    const room = Math.max(1, Math.min(maxLines, Math.floor(h / (size * LEAD))));
    if (lines.length > room) {
        lines = lines.slice(0, room);
        lines[room - 1] = { ...lines[room - 1], text: `${lines[room - 1].text}…` };
        return { size, lines };
    }
    for (let narrow = w - 20; narrow > w * 0.5; narrow -= 20) {
        const next = breakLines(title, narrow, size, 'heading');
        if (next.length > lines.length || next.some((l) => l.width > narrow)) break;
        lines = next;
    }
    return { size, lines };
}

/** Headline in a box. `on`: numbers of the coloured words. valign: top | middle | bottom */
function Headline({ c, x, y, w, h, max = 78, maxLines, fill, color, anchor = 'start', valign = 'middle' }) {
    const { size, lines } = fit(c.title, w, h, max, maxLines);
    const lh = size * LEAD;
    const free = h - lines.length * lh;
    const top = y + (valign === 'top' ? 0 : valign === 'bottom' ? free : free / 2) + size * 0.98;
    let n = 0;
    return (
        <g fontSize={size} style={HEAD} textAnchor={anchor} fill={fill}>
            {lines.map((l, i) => (
                <text key={i} x={x} y={top + i * lh}>
                    {l.text.split(' ').map((word, k) => {
                        const on = c.highlight.has(n++);
                        return <tspan key={k} fill={on ? color : undefined}>{k > 0 && ' '}{word}</tspan>;
                    })}
                </text>
            ))}
        </g>
    );
}

const Photo = ({ c, x = 0, y = 0, w = W, h, clip }) => (
    <g clipPath={clip}>
        <rect x={x} y={y} width={w} height={h} fill="#cfd4db" />
        <image href={c.image} x={x} y={y} width={w} height={h} preserveAspectRatio={`${c.focus} slice`} />
    </g>
);

/** With its white glow (or the name, which gets a white edge) the logo needs no plate under it. */
const lit = (c) => Boolean(c.glow || !c.logo);

/** Logo, or the name when there is none. Most logos are dark: on a light ground, or with `glow`. */
function Mark({ c, x, y, w, h, align = 'xMid', fill = INK, glow = false }) {
    if (glow && c.glow) {
        // The picture has room for the glow around the logo: the logo itself fills the box
        const lh = Math.min(h, w / c.glow.ratio);
        const lw = lh * c.glow.ratio;
        const pad = lh * GLOW_PAD;
        return <image href={c.glow.src} x={x + (align === 'xMid' ? (w - lw) / 2 : 0) - pad} y={y + (h - lh) / 2 - pad} width={lw + pad * 2} height={lh + pad * 2} />;
    }
    if (c.logo) return <image href={c.logo} x={x} y={y} width={w} height={h} preserveAspectRatio={`${align}YMid meet`} />;
    const size = Math.min(h * 0.62, (w / widthOf(c.name, 100, 'heading')) * 100);
    const mid = align === 'xMid';
    return <text x={mid ? x + w / 2 : x} y={y + h / 2 + size * 0.34} textAnchor={mid ? 'middle' : 'start'} fontSize={size} fill={fill} stroke={glow ? '#fff' : undefined} strokeWidth={glow ? size * 0.16 : undefined} strokeLinejoin="round" paintOrder="stroke" style={HEAD}>{c.name}</text>;
}

/** Slanted label. Gives its width through `labelWidth`. */
const labelWidth = (text, size) => widthOf(text, size) + size * 2.1;
function Label({ text, x, y, size = 32, fill = BRAND, color = '#fff', shade = DARK }) {
    const w = labelWidth(text, size);
    const h = size * 1.75;
    const s = h * 0.28;
    return (
        <g>
            {shade && <path d={`M${x + s + 10} ${y + 9}h${w - s}l${-s} ${h}h${s - w}z`} fill={shade} />}
            <path d={`M${x + s} ${y}h${w - s}l${-s} ${h}h${s - w}z`} fill={fill} />
            <text x={x + w / 2} y={y + h / 2 + size * 0.36} textAnchor="middle" fontSize={size} fill={color} style={BOLD}>{text}</text>
        </g>
    );
}

const Dots = ({ id, color, opacity = 0.2 }) => (
    <pattern id={id} width={20} height={20} patternUnits="userSpaceOnUse"><circle cx={5} cy={5} r={3} fill={color} opacity={opacity} /></pattern>
);

const Globe = ({ x, y, color }) => (
    <g transform={`translate(${x} ${y})`} fill="none" stroke={color} strokeWidth={2.4}>
        <circle r={12} /><ellipse rx={5} ry={12} /><path d="M-12 0h24" />
    </g>
);

/* ---------- 1. Waves ---------- */
function Waves({ c, id }) {
    const p = c.H - 478;
    const wave = (d) => `M0 ${p + 24 + d}C260 ${p + 92 + d} 500 ${p + 34 + d} 700 ${p - 14 + d}S980 ${p - 66 + d} ${W} ${p - 34 + d}V${c.H}H0z`;
    return (
        <>
            <defs>
                <Dots id={`${id}d`} color={BRAND} opacity={0.13} />
                <linearGradient id={`${id}r`}><stop stopColor={DARK} /><stop offset="0.55" stopColor={BRAND} /><stop offset="1" stopColor={DARK} /></linearGradient>
                <linearGradient id={`${id}t`} x2="0" y2="1"><stop stopColor="#000" stopOpacity={0.45} /><stop offset="1" stopColor="#000" stopOpacity={0} /></linearGradient>
            </defs>
            <Photo c={c} h={p + 90} />
            <rect width={W} height={190} fill={`url(#${id}t)`} />
            <path d={wave(-42)} fill={INK} opacity={0.88} />
            <path d={wave(-26)} fill={`url(#${id}r)`} />
            <path d={wave(0)} fill="#fff" />
            <rect x={820} y={c.H - 250} width={260} height={170} fill={`url(#${id}d)`} />
            <rect x={0} y={c.H - 170} width={150} height={90} fill={`url(#${id}d)`} />

            {/* Logo tab */}
            {!lit(c) && (
                <>
                    <path d="M0 0H452L404 128H0z" fill={BRAND} />
                    <path d="M0 0H436L391 118H0z" fill="#fff" />
                </>
            )}
            <Mark glow c={c} x={44} y={lit(c) ? 34 : 18} w={330} h={82} align="xMin" />

            <Label text={c.category} x={64} y={p - 14} size={34} />
            <Headline c={c} x={W / 2} y={p + 82} w={960} h={312} max={79} anchor="middle" fill={INK} color={BRAND} />

            <rect y={c.H - 76} width={W} height={76} fill={INK} />
            <path d={`M0 ${c.H - 76}H392L360 ${c.H}H0z`} fill={`url(#${id}r)`} />
            <text x={180} y={c.H - 28} textAnchor="middle" fontSize={28} fill="#fff" style={BOLD}>{c.date}</text>
            <text x={W - 48} y={c.H - 28} textAnchor="end" fontSize={28} fill="#fff" style={BOLD}>{c.website}</text>
            <Globe x={W - 48 - widthOf(c.website, 28) - 34} y={c.H - 38} color="#fff" />
        </>
    );
}

/* ---------- 2. Full photo ---------- */
function Cinema({ c, id }) {
    const H = c.H;
    return (
        <>
            <defs>
                <linearGradient id={`${id}g`} x2="0" y2="1">
                    <stop offset="0.3" stopColor="#07090d" stopOpacity={0} /><stop offset="0.6" stopColor="#07090d" stopOpacity={0.72} /><stop offset="1" stopColor="#07090d" stopOpacity={0.98} />
                </linearGradient>
                <linearGradient id={`${id}t`} x2="0" y2="1"><stop stopColor="#07090d" stopOpacity={0.6} /><stop offset="1" stopColor="#07090d" stopOpacity={0} /></linearGradient>
                <radialGradient id={`${id}r`} cx="0" cy="1" r="0.9"><stop stopColor={BRAND} stopOpacity={0.6} /><stop offset="0.7" stopColor={BRAND} stopOpacity={0} /></radialGradient>
            </defs>
            <Photo c={c} h={H} />
            <rect width={W} height={240} fill={`url(#${id}t)`} />
            <rect width={W} height={H} fill={`url(#${id}g)`} />
            <rect y={H - 620} width={W} height={620} fill={`url(#${id}r)`} />

            {!lit(c) && (
                <>
                    <path d="M56 0H416V112a14 14 0 0 1-14 14H70a14 14 0 0 1-14-14z" fill="#fff" />
                    <rect x={56} width={360} height={10} fill={BRAND} />
                </>
            )}
            <Mark glow c={c} x={lit(c) ? 56 : 82} y={lit(c) ? 36 : 26} w={308} h={82} />
            <text x={W - 56} y={70} textAnchor="end" fontSize={29} fill="#fff" style={BOLD}>{c.date}</text>
            <rect x={W - 56 - 90} y={88} width={90} height={5} fill={BRAND} />

            <Label text={c.category} x={56} y={H - 512} size={33} />
            <rect x={56} y={H - 418} width={9} height={294} fill={YELLOW} />
            <Headline c={c} x={94} y={H - 424} w={920} h={306} max={84} fill="#fff" color={YELLOW} />

            <rect x={56} y={H - 92} width={W - 112} height={2} fill="#fff" opacity={0.3} />
            <Globe x={70} y={H - 47} color={YELLOW} />
            <text x={96} y={H - 37} fontSize={28} fill="#fff" style={BOLD}>{c.website}</text>
            <text x={W - 56} y={H - 37} textAnchor="end" fontSize={28} fill="#fff" style={BOLD}>বিস্তারিত ওয়েবসাইটে</text>
        </>
    );
}

/* ---------- 3. Red ---------- */
function Bold({ c, id }) {
    const H = c.H;
    const h = H - 612;
    const chip = widthOf(c.category, 34) + 84;
    return (
        <>
            <defs>
                <radialGradient id={`${id}b`} cx="0.5" cy="0.3" r="0.85"><stop stopColor={BRAND} /><stop offset="1" stopColor={DARK} /></radialGradient>
                <pattern id={`${id}s`} width={46} height={46} patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width={18} height={46} fill="#fff" opacity={0.045} /></pattern>
                <Dots id={`${id}d`} color="#fff" opacity={0.32} />
                <clipPath id={`${id}c`}><rect x={64} y={160} width={952} height={h} rx={26} /></clipPath>
            </defs>
            <rect width={W} height={H} fill={`url(#${id}b)`} />
            <rect width={W} height={H} fill={`url(#${id}s)`} />
            <circle cx={W} cy={H} r={330} fill="#000" opacity={0.1} />
            <circle cx={W} cy={H} r={220} fill="#000" opacity={0.1} />
            <rect x={0} y={H - 330} width={120} height={200} fill={`url(#${id}d)`} />

            {!lit(c) && (
                <>
                    <path d="M0 26H420a47 47 0 0 1 0 104H0z" fill="#fff" />
                </>
            )}
            <Mark glow c={c} x={64} y={38} w={340} h={80} align="xMin" />
            <text x={W - 64} y={96} textAnchor="end" fontSize={30} fill="#fff" style={BOLD}>{c.date}</text>

            {/* Photo with a tilted plate behind it */}
            <rect x={56} y={152} width={968} height={h + 16} rx={34} fill={YELLOW} transform={`rotate(-1.600 540 ${160 + h / 2})`} />
            <rect x={52} y={148} width={976} height={h + 24} rx={36} fill="#fff" />
            <Photo c={c} x={64} y={160} w={952} h={h} clip={`url(#${id}c)`} />
            <rect x={(W - chip) / 2} y={h + 136} width={chip} height={66} rx={33} fill={INK} stroke="#fff" strokeWidth={6} />
            <text x={W / 2} y={h + 181} textAnchor="middle" fontSize={34} fill={YELLOW} style={BOLD}>{c.category}</text>

            <Headline c={c} x={W / 2} y={h + 214} w={950} h={312} max={79} anchor="middle" fill="#fff" color={YELLOW} />

            <rect x={W / 2 - 260} y={H - 70} width={520} height={2} fill="#fff" opacity={0.35} />
            <text x={W / 2 + 18} y={H - 26} textAnchor="middle" fontSize={28} fill="#fff" style={BOLD}>{c.website}</text>
            <Globe x={W / 2 - widthOf(c.website, 28) / 2 - 10} y={H - 36} color="#fff" />
        </>
    );
}

/* ---------- 4. Person / statement ---------- */
function Statement({ c, id }) {
    const H = c.H;
    const edge = (d) => `M${650 + d} 0C${500 + d} ${H * 0.28} ${510 + d} ${H * 0.62} ${690 + d} ${H}`;
    return (
        <>
            <defs>
                <clipPath id={`${id}c`}><path d={`${edge(0)}H${W}V0z`} /></clipPath>
                <Dots id={`${id}d`} color={INK} opacity={0.13} />
                <linearGradient id={`${id}g`} x2="0" y2="1"><stop offset="0.6" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.6} /></linearGradient>
            </defs>
            <rect width={W} height={H} fill="#f7f4ee" />
            <rect x={0} y={H - 330} width={420} height={220} fill={`url(#${id}d)`} />
            <Photo c={c} x={500} w={580} h={H} clip={`url(#${id}c)`} />
            <g clipPath={`url(#${id}c)`}><rect x={500} width={580} height={H} fill={`url(#${id}g)`} /></g>
            <path d={edge(-26)} fill="none" stroke={INK} strokeWidth={14} />
            <path d={edge(-6)} fill="none" stroke={BRAND} strokeWidth={26} />

            <Mark c={c} x={56} y={48} w={350} h={90} align="xMin" />
            <rect x={56} y={158} width={96} height={7} fill={BRAND} />
            <rect x={160} y={158} width={200} height={7} fill={INK} opacity={0.14} />

            {/* Quotation mark only for somebody's words */}
            <g fill={BRAND} transform="translate(56 208)">
                {!/[‘’“”'"]/.test(c.title) ? <path d="M30 0h34L34 96H0zM86 0h34L90 96H56zM142 0h34L146 96H112z" /> : <>
                <path d="M0 62C0 24 22 4 58 0V20C40 24 32 34 32 48H58V96H0z" /><path d="M72 62C72 24 94 4 130 0V20C112 24 104 34 104 48H130V96H72z" />
                </>}
            </g>
            <Headline c={c} x={56} y={326} w={452} h={H - 326 - 250} max={70} maxLines={9} fill={INK} color={BRAND} valign="top" />

            <Label text={c.category} x={48} y={H - 210} size={32} />
            <text x={56} y={H - 86} fontSize={27} fill="#444" style={BOLD}>{c.date}</text>
            <text x={56} y={H - 46} fontSize={27} fill={BRAND} style={BOLD}>{c.website}</text>
        </>
    );
}

/* ---------- 5. Torn newspaper ---------- */
/** A torn edge that is the same every time. */
function torn(y, seed) {
    let a = seed;
    const next = () => (a = (a * 16807) % 2147483647) / 2147483647;
    let d = `M0 ${y}`;
    for (let x = 0; x < W;) {
        x += 9 + next() * 22;
        d += `L${Math.min(W, x).toFixed(1)} ${(y + Math.sin(x / 130) * 13 + (next() - 0.5) * 17).toFixed(1)}`;
    }
    return d;
}
function Paper({ c, id }) {
    const H = c.H;
    const p = H - 526;
    const chip = widthOf(c.category, 32);
    return (
        <>
            <defs>
                <linearGradient id={`${id}p`} x2="0" y2="1"><stop stopColor="#fdfaf1" /><stop offset="1" stopColor="#f1ead8" /></linearGradient>
                <pattern id={`${id}l`} width={8} height={8} patternUnits="userSpaceOnUse"><circle cx={2} cy={2} r={0.9} fill="#8a7a55" opacity={0.17} /></pattern>
            </defs>
            <Photo c={c} h={p + 60} />
            <path d={`${torn(p - 20, 77)}V${H}H0z`} fill="#000" opacity={0.28} />
            <path d={`${torn(p - 8, 4211)}V${H}H0z`} fill="#fff" />
            <path d={`${torn(p + 8, 9001)}V${H}H0z`} fill={`url(#${id}p)`} />
            <path d={`${torn(p + 8, 9001)}V${H}H0z`} fill={`url(#${id}l)`} />

            {/* Date stamp on the photo */}
            <g transform="rotate(-3 160 80)">
                <rect x={44} y={46} width={widthOf(c.date, 30) + 60} height={64} fill={BRAND} />
                <text x={74} y={89} fontSize={30} fill="#fff" style={BOLD}>{c.date}</text>
            </g>

            {/* Category between two rules */}
            <rect x={60} y={p + 64} width={(960 - chip - 60) / 2} height={2.5} fill={INK} />
            <rect x={540 + chip / 2 + 30} y={p + 64} width={(960 - chip - 60) / 2} height={2.5} fill={INK} />
            <text x={W / 2} y={p + 76} textAnchor="middle" fontSize={32} fill={BRAND} style={BOLD}>{c.category}</text>

            <Headline c={c} x={W / 2} y={p + 90} w={960} h={308} max={78} anchor="middle" fill={INK} color={BRAND} />

            <rect x={60} y={H - 124} width={960} height={5} fill={INK} />
            <rect x={60} y={H - 115} width={960} height={1.5} fill={INK} />
            <Mark c={c} x={60} y={H - 100} w={330} h={76} align="xMin" />
            <text x={W - 60} y={H - 66} textAnchor="end" fontSize={25} fill="#555" style={BOLD}>বিস্তারিত পড়ুন</text>
            <text x={W - 60} y={H - 30} textAnchor="end" fontSize={29} fill={BRAND} style={BOLD}>{c.website}</text>
        </>
    );
}

export const CLASSIC = [
    { key: 'classic-waves', name: 'সাদা ঢেউ', Art: Waves },
    { key: 'classic-cinema', name: 'ছবিতে লেখা', Art: Cinema },
    { key: 'classic-bold', name: 'লাল ফ্রেম', Art: Bold },
    { key: 'classic-statement', name: 'সাদা উক্তি', Art: Statement },
    { key: 'classic-paper', name: 'সাদা কাগজ', Art: Paper },
];
