/*
 * Small SVG charts for the admin panel, no chart library.
 *
 * Colors (validated categorical slots, light mode): series 1 blue, 2 orange,
 * 3 aqua. A single-series chart has no legend (the card title names it);
 * text always uses slate text colors, never the series color.
 */
import { useEffect, useId, useRef, useState } from 'react';
import { num, short } from './UI';
import { bn } from '../../utils';

export const SERIES = ['#257de0', '#f47230', '#00b894'];
const MUTED = '#94a3b8';

function useWidth() {
    const ref = useRef(null);
    const [width, setWidth] = useState(0);
    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const ro = new ResizeObserver(([e]) => setWidth(Math.round(e.contentRect.width)));
        ro.observe(el);
        return () => ro.disconnect();
    }, []);
    return [ref, width];
}

/** A round maximum and evenly spaced ticks: 0, 5k, 10k ... */
function niceScale(max, count = 4) {
    if (!max) return { max: 1, ticks: [0, 1] };
    const raw = Math.max(max / count, 1); // whole numbers only
    const pow = 10 ** Math.floor(Math.log10(raw));
    const step = [1, 2, 2.5, 5, 10].map((m) => m * pow).find((s) => s >= raw);
    const top = Math.ceil(max / step) * step;
    return { max: top, ticks: Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step) };
}

/** Smooth line through points without overshooting (monotone cubic). */
function smoothPath(pts) {
    if (pts.length < 2) return '';
    const n = pts.length;
    const dx = [], m = [], t = [];
    for (let i = 0; i < n - 1; i++) {
        dx[i] = pts[i + 1][0] - pts[i][0];
        m[i] = (pts[i + 1][1] - pts[i][1]) / dx[i];
    }
    t[0] = m[0];
    t[n - 1] = m[n - 2];
    for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
    let d = `M${pts[0][0]},${pts[0][1]}`;
    for (let i = 0; i < n - 1; i++) {
        const h = dx[i] / 3;
        d += ` C${pts[i][0] + h},${pts[i][1] + t[i] * h} ${pts[i + 1][0] - h},${pts[i + 1][1] - t[i + 1] * h} ${pts[i + 1][0]},${pts[i + 1][1]}`;
    }
    return d;
}

function Tooltip({ x, y, width, children }) {
    const left = Math.min(Math.max(x, 70), width - 70);
    return (
        <div
            className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg"
            style={{ left, top: y - 10 }}
        >
            {children}
        </div>
    );
}

function Legend({ series }) {
    return (
        <div className="mb-2 flex flex-wrap justify-end gap-4 text-xs text-slate-600">
            {series.map((s) => (
                <span key={s.key} className="inline-flex items-center gap-1.5">
                    <svg width="18" height="8" aria-hidden="true">
                        <line x1="1" y1="4" x2="17" y2="4" stroke={s.color} strokeWidth="2" strokeDasharray={s.dashed ? '4 3' : undefined} strokeLinecap="round" />
                    </svg>
                    {s.label}
                </span>
            ))}
        </div>
    );
}

/**
 * Line / area chart over time with crosshair + tooltip.
 * series: [{ key, label, color, dashed, area }]
 */
export function AreaChart({ data, series, x = 'label', height = 280, format = num }) {
    const [ref, width] = useWidth();
    const [hover, setHover] = useState(null);
    const gid = useId().replace(/:/g, '');
    const pad = { l: 52, r: 14, t: 12, b: 30 };
    const w = Math.max(width - pad.l - pad.r, 10);
    const h = height - pad.t - pad.b;
    const values = data.flatMap((d) => series.map((s) => d[s.key] ?? 0));
    const { max, ticks } = niceScale(Math.max(...values));
    const px = (i) => pad.l + (data.length === 1 ? w / 2 : (i / (data.length - 1)) * w);
    const py = (v) => pad.t + h - (v / max) * h;
    const every = Math.max(1, Math.ceil(data.length / Math.max(2, Math.floor(w / 80))));

    const onMove = (e) => {
        const box = e.currentTarget.getBoundingClientRect();
        const i = Math.round(((e.clientX - box.left - pad.l) / w) * (data.length - 1));
        setHover(Math.max(0, Math.min(data.length - 1, i)));
    };

    return (
        <div>
            {series.length > 1 && <Legend series={series} />}
            <div ref={ref} className="relative" style={{ height }}>
                {width > 0 && (
                    <svg width={width} height={height} onMouseMove={onMove} onMouseLeave={() => setHover(null)} role="img" aria-label={series.map((s) => s.label).join(', ')}>
                        <defs>
                            {series.map((s) => (
                                <linearGradient key={s.key} id={`${gid}${s.key}`} x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0" stopColor={s.color} stopOpacity=".22" />
                                    <stop offset="1" stopColor={s.color} stopOpacity="0" />
                                </linearGradient>
                            ))}
                        </defs>
                        {ticks.map((t) => (
                            <g key={t}>
                                <line x1={pad.l} x2={pad.l + w} y1={py(t)} y2={py(t)} stroke="#e2e8f0" strokeDasharray={t ? '3 4' : undefined} />
                                <text x={pad.l - 10} y={py(t) + 4} textAnchor="end" fontSize="11" fill="#64748b">{short(t)}</text>
                            </g>
                        ))}
                        {data.map((d, i) =>
                            i % every === 0 || i === data.length - 1 ? (
                                <text key={i} x={px(i)} y={height - 8} textAnchor="middle" fontSize="11" fill="#64748b">{d[x]}</text>
                            ) : null,
                        )}
                        {[...series].reverse().map((s) => {
                            const pts = data.map((d, i) => [px(i), py(d[s.key] ?? 0)]);
                            const line = smoothPath(pts);
                            return (
                                <g key={s.key}>
                                    {s.area && <path d={`${line} L${pts.at(-1)[0]},${py(0)} L${pts[0][0]},${py(0)} Z`} fill={`url(#${gid}${s.key})`} />}
                                    <path d={line} fill="none" stroke={s.color} strokeWidth="2" strokeDasharray={s.dashed ? '5 4' : undefined} strokeLinecap="round" />
                                </g>
                            );
                        })}
                        {hover !== null && (
                            <g>
                                <line x1={px(hover)} x2={px(hover)} y1={pad.t} y2={pad.t + h} stroke="#94a3b8" strokeDasharray="3 3" />
                                {series.map((s) => (
                                    <circle key={s.key} cx={px(hover)} cy={py(data[hover][s.key] ?? 0)} r="5" fill={s.color} stroke="#fff" strokeWidth="2" />
                                ))}
                            </g>
                        )}
                    </svg>
                )}
                {hover !== null && (
                    <Tooltip x={px(hover)} y={py(Math.max(...series.map((s) => data[hover][s.key] ?? 0)))} width={width}>
                        <p className="mb-1 font-semibold text-slate-800">{data[hover].tooltip ?? data[hover][x]}</p>
                        {series.map((s) => (
                            <p key={s.key} className="flex items-center gap-2 whitespace-nowrap text-slate-600">
                                <span className="h-2 w-2 rounded-full" style={{ background: s.color }} />
                                {s.label}: <b className="text-slate-900">{format(data[hover][s.key] ?? 0)}</b>
                            </p>
                        ))}
                    </Tooltip>
                )}
            </div>
        </div>
    );
}

/** Vertical bars (e.g. visitors by hour). Null values are not drawn. */
export function ColumnChart({ data, valueKey, x = 'label', height = 220, color = SERIES[0], tooltip }) {
    const [ref, width] = useWidth();
    const [hover, setHover] = useState(null);
    const pad = { l: 44, r: 6, t: 10, b: 26 };
    const w = Math.max(width - pad.l - pad.r, 10);
    const h = height - pad.t - pad.b;
    const { max, ticks } = niceScale(Math.max(...data.map((d) => d[valueKey] ?? 0)));
    const slot = w / data.length;
    const bw = Math.max(2, slot - Math.min(4, slot / 3));
    const round = Math.min(4, bw / 2);
    const every = Math.ceil((String(data[0]?.[x] ?? '').length * 7 + 12) / slot);
    const py = (v) => pad.t + h - (v / max) * h;

    return (
        <div ref={ref} className="relative" style={{ height }}>
            {width > 0 && (
                <svg width={width} height={height} onMouseLeave={() => setHover(null)} role="img">
                    {ticks.map((t) => (
                        <g key={t}>
                            <line x1={pad.l} x2={pad.l + w} y1={py(t)} y2={py(t)} stroke="#e2e8f0" strokeDasharray={t ? '3 4' : undefined} />
                            <text x={pad.l - 8} y={py(t) + 4} textAnchor="end" fontSize="11" fill="#64748b">{short(t)}</text>
                        </g>
                    ))}
                    {data.map((d, i) => {
                        const v = d[valueKey];
                        const bx = pad.l + i * slot + (slot - bw) / 2;
                        return (
                            <g key={i} onMouseEnter={() => setHover(v == null ? null : i)}>
                                <rect x={pad.l + i * slot} y={pad.t} width={slot} height={h} fill="transparent" />
                                {v > 0 && (
                                    <path
                                        d={`M${bx},${py(0)} V${py(v) + round} Q${bx},${py(v)} ${bx + round},${py(v)} H${bx + bw - round} Q${bx + bw},${py(v)} ${bx + bw},${py(v) + round} V${py(0)} Z`}
                                        fill={color}
                                        opacity={hover === null || hover === i ? 1 : 0.45}
                                    />
                                )}
                                {i % every === 0 && <text x={bx + bw / 2} y={height - 8} textAnchor="middle" fontSize="11" fill="#64748b">{d[x]}</text>}
                            </g>
                        );
                    })}
                </svg>
            )}
            {hover !== null && (
                <Tooltip x={pad.l + hover * slot + slot / 2} y={py(data[hover][valueKey])} width={width}>
                    {tooltip(data[hover])}
                </Tooltip>
            )}
        </div>
    );
}

/** Donut with a legend (max three slices, validated as a set). */
export function Donut({ data, valueKey = 'share', size = 170, center }) {
    const [hover, setHover] = useState(null);
    const total = data.reduce((s, d) => s + d[valueKey], 0) || 1;
    const r = size / 2 - 12;
    const c = 2 * Math.PI * r;
    let offset = 0;

    return (
        <div className="flex flex-wrap items-center gap-6">
            <div className="relative" style={{ width: size, height: size }}>
                <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
                    {data.map((d, i) => {
                        const len = (d[valueKey] / total) * c;
                        const el = (
                            <circle
                                key={d.label}
                                cx={size / 2}
                                cy={size / 2}
                                r={r}
                                fill="none"
                                stroke={SERIES[i]}
                                strokeWidth={hover === i ? 24 : 20}
                                strokeDasharray={`${Math.max(len - 2, 0)} ${c - Math.max(len - 2, 0)}`}
                                strokeDashoffset={-offset}
                                onMouseEnter={() => setHover(i)}
                                onMouseLeave={() => setHover(null)}
                                className="cursor-pointer transition-all"
                            />
                        );
                        offset += len;
                        return el;
                    })}
                </svg>
                <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
                    <div>
                        <p className="text-xl font-bold text-slate-900">{hover === null ? center?.value : `${bn(data[hover][valueKey])}%`}</p>
                        <p className="text-xs text-slate-500">{hover === null ? center?.label : data[hover].label}</p>
                    </div>
                </div>
            </div>
            <ul className="min-w-[140px] flex-1 space-y-2.5 text-sm">
                {data.map((d, i) => (
                    <li key={d.label} className="flex items-center gap-2" onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
                        <span className="h-2.5 w-2.5 rounded-full" style={{ background: SERIES[i] }} />
                        <span className="text-slate-600">{d.label}</span>
                        <b className="ml-auto text-slate-900">{bn(d[valueKey])}%</b>
                    </li>
                ))}
            </ul>
        </div>
    );
}

/** Ranked list with a thin bar per row (one hue: it shows size, not identity). */
export function BarList({ items, valueKey, labelKey = 'label', format = num, suffix = '', color = SERIES[0], render }) {
    const max = Math.max(...items.map((d) => d[valueKey]), 1);
    return (
        <ul className="space-y-3.5">
            {items.map((d, i) => (
                <li key={d.id ?? d[labelKey] ?? i} title={`${d[labelKey]}: ${format(d[valueKey])}${suffix}`}>
                    <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
                        <span className="min-w-0 truncate text-slate-700">{render ? render(d, i) : d[labelKey]}</span>
                        <b className="shrink-0 text-slate-900">{format(d[valueKey])}{suffix}</b>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100">
                        <div className="h-1.5 rounded-full" style={{ width: `${(d[valueKey] / max) * 100}%`, background: color }} />
                    </div>
                </li>
            ))}
        </ul>
    );
}

/** Tiny trend line for stat cards. */
export function Sparkline({ values, color = SERIES[0], height = 36 }) {
    const [ref, width] = useWidth();
    const max = Math.max(...values), min = Math.min(...values);
    const pts = values.map((v, i) => [(i / (values.length - 1)) * width, height - 3 - ((v - min) / (max - min || 1)) * (height - 6)]);
    return (
        <div ref={ref} className="mt-3" style={{ height }}>
            {width > 0 && (
                <svg width={width} height={height} aria-hidden="true">
                    <path d={smoothPath(pts)} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" />
                </svg>
            )}
        </div>
    );
}

export { MUTED };
