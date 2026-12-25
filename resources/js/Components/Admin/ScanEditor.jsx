/*
 * An uploaded page on which stories are marked: drag on the page to draw a box,
 * drag a box to move it, drag its corners and sides to resize it.
 */
import { useEffect, useRef, useState } from 'react';
import { bn } from '../../utils';

const HANDLES = [
    ['nw', 0, 0], ['n', 50, 0], ['ne', 100, 0], ['e', 100, 50], ['se', 100, 100], ['s', 50, 100], ['sw', 0, 100], ['w', 0, 50],
];
const CURSOR = { nw: 'nwse-resize', se: 'nwse-resize', ne: 'nesw-resize', sw: 'nesw-resize', n: 'ns-resize', s: 'ns-resize', e: 'ew-resize', w: 'ew-resize' };
const MIN = 30;

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

/** The box after the pointer moved from `from` to `to`. */
function moved({ kind, box, from }, to, W, H) {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    if (kind === 'draw') {
        return { x: Math.min(from.x, to.x), y: Math.min(from.y, to.y), w: Math.abs(dx), h: Math.abs(dy) };
    }
    if (kind === 'move') return { ...box, x: clamp(box.x + dx, 0, W - box.w), y: clamp(box.y + dy, 0, H - box.h) };
    let [l, t, r, b] = [box.x, box.y, box.x + box.w, box.y + box.h];
    if (kind.includes('w')) l = clamp(l + dx, 0, r - MIN);
    if (kind.includes('e')) r = clamp(r + dx, l + MIN, W);
    if (kind.includes('n')) t = clamp(t + dy, 0, b - MIN);
    if (kind.includes('s')) b = clamp(b + dy, t + MIN, H);
    return { x: l, y: t, w: r - l, h: b - t };
}

export default function ScanEditor({ sheet, selected, onSelect, onAdd, onChange, zoom }) {
    const area = useRef(null);
    const drag = useRef(null);
    // Box being drawn or changed, also shown until the server has answered: { id, box }
    const [live, setLive] = useState(null);

    useEffect(() => setLive(null), [sheet]);

    const point = (e) => {
        const r = area.current.getBoundingClientRect();
        return { x: clamp(((e.clientX - r.left) / r.width) * sheet.w, 0, sheet.w), y: clamp(((e.clientY - r.top) / r.height) * sheet.h, 0, sheet.h) };
    };
    const start = (e, kind, region = null) => {
        if (e.button !== 0) return;
        e.preventDefault();
        e.stopPropagation();
        document.activeElement?.blur();
        area.current.setPointerCapture(e.pointerId);
        drag.current = { kind, id: region?.id ?? null, box: region, from: point(e), moved: false };
        onSelect(region?.id ?? null);
    };
    const move = (e) => {
        const d = drag.current;
        if (!d) return;
        const to = point(e);
        if (!d.moved && Math.hypot(to.x - d.from.x, to.y - d.from.y) < 6) return;
        d.moved = true;
        d.now = moved(d, to, sheet.w, sheet.h);
        setLive({ id: d.id, box: d.now });
    };
    const end = () => {
        const d = drag.current;
        drag.current = null;
        if (!d?.moved) return;
        if (d.kind !== 'draw') onChange(d.id, d.now);
        else if (d.now.w >= MIN && d.now.h >= MIN) onAdd(d.now);
        else setLive(null);
    };

    const style = (b) => ({ left: `${(b.x / sheet.w) * 100}%`, top: `${(b.y / sheet.h) * 100}%`, width: `${(b.w / sheet.w) * 100}%`, height: `${(b.h / sheet.h) * 100}%` });

    return (
        <div className="thin-scrollbar max-h-[82vh] overflow-auto bg-slate-200 p-3">
            <div
                ref={area}
                onPointerDown={(e) => start(e, 'draw')}
                onPointerMove={move}
                onPointerUp={end}
                onPointerCancel={() => { drag.current = null; setLive(null); }}
                className="relative mx-auto cursor-crosshair touch-none select-none bg-white shadow"
                style={{ width: `${zoom * 100}%` }}
            >
                <img src={sheet.image} alt={`পৃষ্ঠা ${bn(sheet.number)}`} width={sheet.w} height={sheet.h} draggable={false} className="pointer-events-none block h-auto w-full" />
                {sheet.regions.map((r, i) => {
                    const box = live?.id === r.id ? live.box : r;
                    const on = r.id === selected;
                    return (
                        <div
                            key={r.id}
                            onPointerDown={(e) => start(e, 'move', r)}
                            style={style(box)}
                            className={`absolute cursor-move border-2 ${on ? 'z-10 border-brand bg-brand/15' : 'border-blue-600 bg-blue-500/10 hover:bg-blue-500/20'}`}
                        >
                            <span className={`absolute left-0 top-0 px-1.5 text-xs font-bold text-white ${on ? 'bg-brand' : 'bg-blue-600'}`}>
                                {bn(i + 1)}{r.previous && ' ←'}{r.next && ' →'}
                            </span>
                            {on && HANDLES.map(([k, x, y]) => (
                                <span
                                    key={k}
                                    onPointerDown={(e) => start(e, k, r)}
                                    style={{ left: `${x}%`, top: `${y}%`, cursor: CURSOR[k] }}
                                    className="absolute h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-sm border-2 border-brand bg-white"
                                />
                            ))}
                        </div>
                    );
                })}
                {live && live.id === null && <div style={style(live.box)} className="pointer-events-none absolute z-20 border-2 border-dashed border-brand bg-brand/15" />}
            </div>
        </div>
    );
}
