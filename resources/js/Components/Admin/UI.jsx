import { useEffect } from 'react';
import { Link } from '@inertiajs/react';
import { bn } from '../../utils';
import { ArrowDownIcon, ArrowUpIcon, CloseIcon } from './AdminIcons';

/** 123456 → ১,২৩,৪৫৬ (Bangladeshi grouping) */
export const num = (n) => bn(Math.round(n ?? 0).toLocaleString('en-IN'));

/** Short form for tight spaces: ১২.৫ হা. / ১.২ লাখ */
export function short(n) {
    if (n >= 100000) return `${bn((n / 100000).toFixed(1))} লাখ`;
    if (n >= 1000) return `${bn((n / 1000).toFixed(1))} হা.`;
    return num(n);
}

export function Card({ title, action, children, className = '', bodyClass = 'p-5' }) {
    return (
        <section className={`min-w-0 rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,.04)] ${className}`}>
            {title && (
                <header className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5">
                    <h2 className="text-[15px] font-bold text-slate-800">{title}</h2>
                    {action}
                </header>
            )}
            <div className={bodyClass}>{children}</div>
        </section>
    );
}

/** Change against the previous period: ▲ green / ▼ red, with the sign in words for screen readers. */
export function Delta({ value, className = '' }) {
    if (value === undefined || value === null) return null;
    const up = value >= 0;
    const Icon = up ? ArrowUpIcon : ArrowDownIcon;
    return (
        <span className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-xs font-semibold ${up ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'} ${className}`}>
            <Icon size={12} strokeWidth={2.4} />
            <span className="sr-only">{up ? 'বেড়েছে' : 'কমেছে'}</span>
            {bn(Math.abs(value).toFixed(1))}%
        </span>
    );
}

export function StatCard({ icon: Icon, label, value, delta, hint, tone = 'blue', children }) {
    const tones = {
        blue: 'bg-blue-50 text-blue-600',
        red: 'bg-red-50 text-brand',
        green: 'bg-emerald-50 text-emerald-600',
        amber: 'bg-amber-50 text-amber-600',
        violet: 'bg-violet-50 text-violet-600',
    };
    return (
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,.04)]">
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <p className="text-sm text-slate-500">{label}</p>
                    <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900">{value}</p>
                </div>
                {Icon && (
                    <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg ${tones[tone]}`}>
                        <Icon size={20} />
                    </span>
                )}
            </div>
            <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                <Delta value={delta} />
                {hint}
            </div>
            {children}
        </div>
    );
}

export function PageHeader({ title, subtitle, children }) {
    return (
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
                <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
                {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
            </div>
            {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
        </div>
    );
}

const BTN = {
    primary: 'bg-brand text-white hover:bg-brand-dark border-brand',
    dark: 'bg-slate-900 text-white hover:bg-slate-700 border-slate-900',
    light: 'bg-white text-slate-700 hover:border-slate-400 border-slate-300',
    ghost: 'bg-transparent text-slate-600 hover:bg-slate-100 border-transparent',
};

export function Button({ as = 'button', href, variant = 'primary', size = 'md', className = '', children, ...props }) {
    const cls = `inline-flex items-center justify-center gap-1.5 rounded-lg border font-semibold transition disabled:opacity-50 ${size === 'sm' ? 'h-8 px-3 text-xs' : 'h-10 px-4 text-sm'} ${BTN[variant]} ${className}`;
    if (href) return <Link href={href} className={cls} {...props}>{children}</Link>;
    const Tag = as;
    return <Tag className={cls} {...props}>{children}</Tag>;
}

export function Badge({ tone = 'slate', children }) {
    const tones = {
        slate: 'bg-slate-100 text-slate-600',
        green: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
        amber: 'bg-amber-50 text-amber-700 ring-amber-600/20',
        red: 'bg-rose-50 text-rose-700 ring-rose-600/20',
        blue: 'bg-blue-50 text-blue-700 ring-blue-600/20',
    };
    return <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ring-inset ring-transparent ${tones[tone]}`}>{children}</span>;
}

export const STATUS = {
    published: ['প্রকাশিত', 'green'],
    draft: ['খসড়া', 'slate'],
    pending: ['অনুমোদনের অপেক্ষায়', 'blue'],
    rejected: ['ফেরত এসেছে', 'red'],
    scheduled: ['নির্ধারিত সময়ে', 'amber'],
};

export function StatusBadge({ status }) {
    const [label, tone] = STATUS[status] ?? [status, 'slate'];
    return <Badge tone={tone}>{label}</Badge>;
}

/** `as="div"` for anything that is not a single input. */
export function Field({ label, hint, error, children, className = '', as: Tag = 'label' }) {
    return (
        <Tag className={`block ${className}`}>
            <span className="mb-1.5 block text-sm font-semibold text-slate-700">{label}</span>
            {children}
            {hint && !error && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
            {error && <span className="mt-1 block text-xs text-rose-600">{error}</span>}
        </Tag>
    );
}

export const inputCls = 'rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-brand focus:ring-2 focus:ring-brand/15';

/** Full width unless the caller gives its own width (w-auto, w-40 ...). */
const width = (cls = '') => (/(^|\s)(min-|max-)?w-/.test(cls) && !/(^|\s)(min-|max-)w-/.test(cls) ? '' : 'w-full');

export function Input(props) {
    return <input {...props} className={`${inputCls} ${width(props.className)} h-10 ${props.className ?? ''}`} />;
}

export function Select({ children, ...props }) {
    return <select {...props} className={`${inputCls} ${width(props.className)} h-10 ${props.className ?? ''}`}>{children}</select>;
}

export function Textarea(props) {
    return <textarea {...props} className={`${inputCls} w-full ${props.className ?? ''}`} />;
}

export function Toggle({ checked, onChange, label }) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={checked}
            aria-label={label}
            onClick={() => onChange(!checked)}
            className={`relative h-6 w-11 shrink-0 rounded-full transition ${checked ? 'bg-emerald-500' : 'bg-slate-300'}`}
        >
            <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? 'left-[22px]' : 'left-0.5'}`} />
        </button>
    );
}

/** Window over the page; closes with Escape or a click outside. */
export function Modal({ title, onClose, children, wide = false }) {
    useEffect(() => {
        const key = (e) => e.key === 'Escape' && onClose();
        window.addEventListener('keydown', key);
        return () => window.removeEventListener('keydown', key);
    }, [onClose]);
    return (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
            <div role="dialog" aria-modal="true" aria-label={title} className={`mx-auto my-4 w-full rounded-xl bg-white shadow-2xl ${wide ? 'max-w-4xl' : 'max-w-2xl'}`}>
                <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5">
                    <h2 className="min-w-0 truncate font-bold">{title}</h2>
                    <button type="button" onClick={onClose} className="rounded-lg p-1.5 hover:bg-slate-100" aria-label="বন্ধ"><CloseIcon /></button>
                </div>
                <div className="p-5">{children}</div>
            </div>
        </div>
    );
}

/** Page links of a Laravel paginator. */
export function Pagination({ data }) {
    if (data.last_page < 2) return null;
    return (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-4 py-3 text-sm">
            <span className="text-slate-500">{bn(data.from)}–{bn(data.to)} / {bn(data.total)}</span>
            <div className="flex flex-wrap gap-1">
                {data.links.map((l, i) => {
                    const text = i === 0 ? '‹' : i === data.links.length - 1 ? '›' : bn(l.label);
                    const cls = `grid h-8 min-w-8 place-items-center rounded-md px-2 font-semibold ${l.active ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`;
                    return l.url ? <Link key={i} href={l.url} preserveState className={cls}>{text}</Link> : <span key={i} className={`${cls} opacity-40`}>{text}</span>;
                })}
            </div>
        </div>
    );
}

/** Photo of a person, or the first letter of the name. */
export function Avatar({ person, size = 'h-9 w-9 text-sm' }) {
    return person.photo
        ? <img src={person.photo} alt="" className={`${size} shrink-0 rounded-full object-cover`} />
        : <span className={`${size} grid shrink-0 place-items-center rounded-full bg-slate-200 font-bold text-slate-600`}>{[...(person.name || '?')][0].toUpperCase()}</span>;
}

/** 7, 30 or 90 days. */
export function RangeTabs({ days, onChange }) {
    return (
        <div className="inline-flex rounded-lg border border-slate-300 bg-white p-0.5" role="tablist" aria-label="সময়সীমা">
            {[7, 30, 90].map((d) => (
                <button key={d} role="tab" aria-selected={d === days} onClick={() => onChange(d)} className={`rounded-md px-3 py-1.5 text-sm font-semibold transition ${d === days ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>{bn(d)} দিন</button>
            ))}
        </div>
    );
}

export function Empty({ children }) {
    return <p className="py-10 text-center text-sm text-slate-500">{children}</p>;
}
