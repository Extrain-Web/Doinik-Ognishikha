import { useEffect, useRef } from 'react';
import { Link } from '@inertiajs/react';
/**
 * Small building blocks shared by every homepage section.
 */
import { ClockIcon, PlayIcon } from './Icons';

export function SectionTitle({ title, url = '#', action, className = '' }) {
    return (
        <div className={`mb-5 flex items-center justify-between border-b-2 border-line pb-2 ${className}`}>
            <Link href={url} className="news-link flex items-center gap-2.5 font-heading text-2xl font-semibold">
                <span className="inline-block h-5 w-2.5 bg-brand" />
                {title}
            </Link>
            {action}
        </div>
    );
}

export function Thumb({ item, ratio = 'aspect-[16/10]', className = '', video = false, children }) {
    return (
        <Link href={item.url} className={`img-zoom relative block bg-card ${ratio} ${className}`}>
            <img src={item.image} alt={item.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
            {(video || item.video) && (
                <span className="absolute inset-0 flex items-center justify-center">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand/90 text-white shadow-lg ring-4 ring-white/40">
                        <PlayIcon width={22} height={22} />
                    </span>
                </span>
            )}
            {children}
        </Link>
    );
}

/** Sub-heading above a headline: always smaller and in another colour. */
function Kicker({ text, className = 'text-brand' }) {
    return text ? <span className={`block text-[0.8em] font-medium ${className}`}>{text}</span> : null;
}

export function Title({ item, className = '', kickerClass, as: Tag = 'h3' }) {
    return (
        <Tag className={`leading-snug ${className}`}>
            <Link href={item.url} className="news-link">
                <Kicker text={item.kicker} className={kickerClass} />
                {item.title}
            </Link>
        </Tag>
    );
}

export function Excerpt({ item, lines = 3, className = '' }) {
    const clamp = { 2: 'line-clamp-2', 3: 'line-clamp-3', 4: 'line-clamp-4' }[lines];
    return <p className={`text-justify text-[15px] leading-relaxed text-muted ${clamp} ${className}`}>{item.excerpt}</p>;
}

export function TimeMeta({ value, className = '' }) {
    return (
        <p className={`flex items-center gap-1 text-sm text-muted ${className}`}>
            <ClockIcon />
            {value}
        </p>
    );
}

/** Headline, then as much body text as still fits in `lines` lines. */
export function CardText({ item, lines = 4, titleClass = 'text-[17px]', className = '' }) {
    return (
        <div className={`card-text ${className}`} style={{ '--lines': lines }}>
            <h3 className={`font-bold ${titleClass}`}>
                <Link href={item.url} className="news-link">
                    <Kicker text={item.kicker} />
                    {item.title}
                </Link>
            </h3>
            <p className="text-[14px] text-muted">{item.summary ?? item.excerpt}</p>
        </div>
    );
}

const PHOTO = {
    // Beside the text at every width
    none: ['flex gap-3', 'card-photo shrink-0'],
    // Photo on top on phones (2-up grids), beside the text from the breakpoint up
    sm: ['flex flex-col gap-2 sm:flex-row sm:gap-3', 'aspect-[16/10] w-full shrink-0 sm:card-photo sm:aspect-auto'],
    md: ['flex flex-col gap-2 md:flex-row md:gap-3', 'aspect-[16/10] w-full shrink-0 md:card-photo md:aspect-auto'],
};

/**
 * Photo and text side by side, always the same height.
 * `lines`: height of the card in text lines. `leading`: class with the line height.
 * `top` / `bottom`: one-line extras (category, time) inside that height.
 */
export function SideCard({ item, lines = 4, leading = 'leading-[24px]', width = 'w-32', stack = 'none', reverse = false, video = false, titleClass, top, bottom, className = '' }) {
    const [wrap, photo] = PHOTO[stack];
    return (
        <article className={`${wrap} ${reverse ? 'flex-row-reverse' : ''} ${leading} ${className}`} style={{ '--rows': lines }}>
            <Thumb item={item} video={video} ratio="" className={`${photo} ${width}`} />
            <div className="min-w-0 flex-1">
                {top && <div className="h-[1lh] truncate text-sm leading-[inherit]">{top}</div>}
                <CardText item={item} lines={lines - (top ? 1 : 0) - (bottom ? 1 : 0)} titleClass={titleClass} />
                {bottom && <div className="flex h-[1lh] items-center">{bottom}</div>}
            </div>
        </article>
    );
}

/** Image on top, headline and body below. All cards of a row end at the same height. */
export function StackCard({ item, lines = 4, leading = 'leading-[24px] sm:leading-[26px]', titleClass = 'text-[15px] sm:text-lg', className = '' }) {
    return (
        <article className={`${leading} ${className}`}>
            <Thumb item={item} />
            <CardText item={item} lines={lines} titleClass={titleClass} className="mt-2" />
        </article>
    );
}

/** Row for long lists (category, search, archive): thumb, headline, body, time. */
export function ListRow({ item, showCategory = false }) {
    return (
        <SideCard
            item={item}
            lines={5}
            leading="leading-[23px] sm:leading-[28px]"
            width="w-28 sm:w-56"
            titleClass="text-[16px] sm:text-xl"
            className="py-3 sm:gap-4 sm:py-4"
            top={showCategory && item.category_url && <Link href={item.category_url} className="text-brand hover:underline">{item.category}</Link>}
            bottom={<TimeMeta value={item.time} />}
        />
    );
}

/**
 * Body text that takes the height left over in a flex column and is cut, with
 * an ellipsis, at the last whole line.
 */
export function FillText({ children, className = '' }) {
    const ref = useRef(null);
    useEffect(() => {
        const el = ref.current;
        const fit = () => {
            const line = parseFloat(getComputedStyle(el).lineHeight);
            el.firstChild.style.webkitLineClamp = Math.max(1, Math.floor((el.clientHeight + 1) / line));
        };
        const observer = new ResizeObserver(fit);
        observer.observe(el);
        return () => observer.disconnect();
    }, []);
    return (
        <div ref={ref} className={`min-h-0 flex-1 overflow-hidden ${className}`}>
            <p className="line-clamp-4">{children}</p>
        </div>
    );
}
