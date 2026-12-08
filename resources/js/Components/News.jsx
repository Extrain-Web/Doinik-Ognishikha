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
            <img src={item.image} alt={item.title} loading="lazy" className="h-full w-full object-cover" />
            {video && (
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

export function Title({ item, className = '', as: Tag = 'h3' }) {
    return (
        <Tag className={`leading-snug ${className}`}>
            <Link href={item.url} className="news-link">
                {item.kicker && <span className="text-brand">{item.kicker} <span className="text-muted">•</span> </span>}
                {item.title}
            </Link>
        </Tag>
    );
}

export function Excerpt({ item, lines = 3, className = '' }) {
    const clamp = { 2: 'line-clamp-2', 3: 'line-clamp-3', 4: 'line-clamp-4' }[lines];
    return <p className={`text-[15px] leading-relaxed text-muted ${clamp} ${className}`}>{item.excerpt}</p>;
}

export function TimeMeta({ value, className = '' }) {
    return (
        <p className={`flex items-center gap-1 text-sm text-muted ${className}`}>
            <ClockIcon />
            {value}
        </p>
    );
}

/** Thumbnail left (or right), headline beside it. */
export function MediaRow({ item, reverse = false, thumbWidth = 'w-28 sm:w-32', titleClass = 'text-[17px]', className = '' }) {
    return (
        <article className={`flex items-start gap-3 ${reverse ? 'flex-row-reverse' : ''} ${className}`}>
            <Thumb item={item} className={`${thumbWidth} shrink-0`} />
            <Title item={item} className={`flex-1 ${titleClass}`} />
        </article>
    );
}

/**
 * Phone: image on top, small headline (made for 2-up grids).
 * From the `bp` breakpoint up: thumbnail beside the headline.
 */
const TILE_WRAP = {
    sm: 'flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-3',
    md: 'flex flex-col gap-2 md:flex-row md:items-start md:gap-3',
};
export function Tile({ item, bp = 'sm', thumbClass = 'sm:w-[100px]', titleClass = '', className = '', excerpt = false, video = false }) {
    return (
        <article className={`${TILE_WRAP[bp]} ${className}`}>
            <Thumb item={item} video={video} className={`w-full shrink-0 ${thumbClass}`} />
            <div className="min-w-0 flex-1">
                <Title item={item} className={`text-[15px] ${titleClass}`} />
                {excerpt && <Excerpt item={item} lines={2} className="mt-1 text-sm" />}
            </div>
        </article>
    );
}

/** Image on top, headline below. Small headline on phones so two fit side by side. */
export function StackCard({ item, titleClass = 'text-[15px] sm:text-lg', excerpt = false, red = false, className = '' }) {
    return (
        <article className={className}>
            <Thumb item={item} />
            <Title item={item} className={`mt-2 sm:mt-3 ${titleClass} ${red ? 'text-brand' : ''}`} />
            {excerpt && <Excerpt item={item} className="mt-2" />}
        </article>
    );
}

/** Row for long lists (category, search, archive): thumb, headline, excerpt, time. */
export function ListRow({ item, showCategory = false }) {
    return (
        <article className="flex gap-3 py-3 sm:gap-4 sm:py-4">
            <Thumb item={item} className="w-28 shrink-0 sm:w-56" />
            <div className="flex-1">
                {showCategory && item.category_url && (
                    <Link href={item.category_url} className="text-sm text-brand hover:underline">{item.category}</Link>
                )}
                <Title item={item} className="text-[16px] sm:text-xl" />
                <Excerpt item={item} lines={2} className="mt-1 hidden sm:block" />
                <TimeMeta value={item.time} className="mt-2" />
            </div>
        </article>
    );
}
