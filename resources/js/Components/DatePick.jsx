/* Date button with a Bangla month calendar, instead of the browser's own English date field. */
import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from './Icons';
import { bn } from '../utils';

const MONTHS = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
const WEEK = ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'];

const CalendarIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="1" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>
);

/** `days`: when given, only these dates can be chosen. */
export default function DatePick({ date, min, max, days, onPick, label = 'তারিখ বাছুন', className = 'h-9' }) {
    const [year, month, day] = date.split('-').map(Number);
    const [open, setOpen] = useState(false);
    const [view, setView] = useState({ y: year, m: month - 1 });
    const box = useRef(null);
    const button = useRef(null);

    useEffect(() => {
        if (!open) return undefined;
        const outside = (e) => !box.current.contains(e.target) && setOpen(false);
        const key = (e) => {
            if (e.key !== 'Escape') return;
            setOpen(false);
            button.current.focus();
        };
        document.addEventListener('pointerdown', outside);
        document.addEventListener('keydown', key);
        return () => {
            document.removeEventListener('pointerdown', outside);
            document.removeEventListener('keydown', key);
        };
    }, [open]);

    const { y, m } = view;
    const iso = (d) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const key = iso(1).slice(0, 7);
    const move = (step) => {
        const to = new Date(y, m + step, 1);
        setView({ y: to.getFullYear(), m: to.getMonth() });
    };
    const count = new Date(y, m + 1, 0).getDate();
    const allowed = (d) => iso(d) >= min && iso(d) <= max && (!days || days.includes(iso(d)));
    const arrow = 'grid h-8 w-8 place-items-center hover:bg-card hover:text-brand disabled:pointer-events-none disabled:opacity-30';

    return (
        <div ref={box} className="relative">
            <button
                ref={button}
                type="button"
                onClick={() => { setView({ y: year, m: month - 1 }); setOpen(!open); }}
                aria-expanded={open}
                aria-label={`${label}: ${bn(day)} ${MONTHS[month - 1]} ${bn(year)}`}
                className={`${className} flex items-center gap-2 whitespace-nowrap border bg-white px-3 text-sm hover:border-brand ${open ? 'border-brand' : 'border-line'}`}
            >
                <CalendarIcon /> {bn(day)} {MONTHS[month - 1]} {bn(year)}
            </button>
            {open && (
                <div className="absolute left-1/2 top-full z-40 mt-1 w-[280px] -translate-x-1/2 max-sm:-left-10 max-sm:translate-x-0 border border-line bg-white p-3 shadow-xl">
                    <div className="mb-2 flex items-center justify-between">
                        <button type="button" onClick={() => move(-1)} disabled={key <= min.slice(0, 7)} aria-label="আগের মাস" className={arrow}><ChevronLeft width={16} height={16} /></button>
                        <b aria-live="polite">{MONTHS[m]} {bn(y)}</b>
                        <button type="button" onClick={() => move(1)} disabled={key >= max.slice(0, 7)} aria-label="পরের মাস" className={arrow}><ChevronRight width={16} height={16} /></button>
                    </div>
                    <div className="grid grid-cols-7 gap-0.5 text-center text-sm">
                        {WEEK.map((w) => <span key={w} className="pb-1 text-[11px] text-muted">{w}</span>)}
                        {Array.from({ length: new Date(y, m, 1).getDay() }, (_, i) => <span key={`e${i}`} />)}
                        {Array.from({ length: count }, (_, i) => i + 1).map((d) => (
                            <button
                                key={d}
                                type="button"
                                disabled={!allowed(d)}
                                aria-current={iso(d) === date ? 'date' : undefined}
                                onClick={() => { setOpen(false); if (iso(d) !== date) onPick(iso(d)); }}
                                className={`h-9 ${iso(d) === date ? 'bg-brand font-bold text-white' : allowed(d) ? 'hover:bg-card hover:text-brand' : 'text-gray-300'}`}
                            >
                                {bn(d)}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
