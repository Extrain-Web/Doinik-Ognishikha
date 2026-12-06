import { useEffect, useRef, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';

/*
 * Ad slots come from site settings (config/site.php → `ads`).
 *
 * A slot with an active ad shows it: an image with a link, several images
 * that rotate (`images` + `interval` in ms), or ad code (e.g. Google AdSense).
 * In an ad link, `:site` and `:page` become this site's name and the page the
 * reader was on, so the advertiser can see where the click came from (for
 * example a WhatsApp link with a ready-made message).
 *
 * A slot with no ad either disappears (`empty: hide`,
 * the layout closes the gap) or shows a small "advertise here" promo that
 * links to the advertise page (`empty: house`).
 */

const BOX = {
    '970x90': 'h-[90px]',
    '728x90': 'h-[90px]',
    '300x250': 'aspect-[6/5]',
    '300x100': 'h-[100px]',
    '200x400': 'aspect-[1/2]',
};

export function useAd(slot) {
    const { site } = usePage().props;
    const config = site.ads?.[slot];
    if (!config) return { state: 'none' };
    const hasAd = config.active !== false && (config.image || config.images?.length || config.code);
    if (hasAd) return { state: 'ad', config };
    return { state: config.empty === 'house' ? 'house' : 'none', config };
}

/** True when the slot will render something (an ad or the promo). */
export function useAdVisible(slot) {
    return useAd(slot).state !== 'none';
}

/** Fill `:site` and `:page` in an ad link. */
function useAdLink(url) {
    const { site } = usePage().props;
    if (!url) return '#';
    const page = typeof window === 'undefined' ? '' : window.location.href;
    return url.replaceAll(':site', encodeURIComponent(site.name)).replaceAll(':page', encodeURIComponent(page));
}

function AdCode({ code }) {
    const ref = useRef(null);
    useEffect(() => {
        // createContextualFragment runs <script> tags, innerHTML would not
        const el = ref.current;
        el.innerHTML = '';
        el.appendChild(document.createRange().createContextualFragment(code));
    }, [code]);
    return <div ref={ref} className="flex justify-center" />;
}

/** Images that take turns in one slot, crossfading; pauses on hover. */
function AdRotator({ images, interval = 3000, url }) {
    const [index, setIndex] = useState(0);
    const [paused, setPaused] = useState(false);

    useEffect(() => {
        if (paused || images.length < 2) return;
        const id = setInterval(() => setIndex((i) => (i + 1) % images.length), interval);
        return () => clearInterval(id);
    }, [paused, images.length, interval]);

    const item = images[index];
    const link = useAdLink(item.url || url);
    return (
        <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
            <a href={link} target="_blank" rel="sponsored noopener noreferrer" className="grid">
                {images.map((img, i) => (
                    <img
                        key={img.image}
                        src={img.image}
                        alt={img.alt || 'বিজ্ঞাপন'}
                        aria-hidden={i !== index}
                        className={`h-auto w-full transition-opacity duration-300 [grid-area:1/1] ${i === index ? 'opacity-100' : 'opacity-0'}`}
                    />
                ))}
            </a>
            <div className="mt-1.5 flex justify-center gap-1.5">
                {images.map((img, i) => (
                    <button
                        key={img.image}
                        onClick={() => setIndex(i)}
                        aria-label={`বিজ্ঞাপন ${i + 1}`}
                        className={`h-1.5 rounded-full transition-all ${i === index ? 'w-5 bg-brand' : 'w-1.5 bg-line hover:bg-muted'}`}
                    />
                ))}
            </div>
        </div>
    );
}

export default function Ad({ slot, className = '' }) {
    const { state, config } = useAd(slot);
    const link = useAdLink(config?.url);
    if (state === 'none') return null;

    if (state === 'house') {
        return (
            <Link
                href="/advertise"
                className={`group flex w-full flex-col items-center justify-center gap-1 border border-line bg-gradient-to-br from-card to-white px-4 text-center transition hover:border-brand ${BOX[config.size] ?? 'h-[90px]'} ${className}`}
            >
                <span className="text-xs tracking-wider text-muted">বিজ্ঞাপন</span>
                <span className="font-heading text-lg leading-snug group-hover:text-brand">এখানে আপনার বিজ্ঞাপন দিন</span>
                <span className="text-xs text-brand">বিস্তারিত জানুন ›</span>
            </Link>
        );
    }

    return (
        <div className={`w-full ${className}`}>
            <p className="mb-1 text-center text-[11px] tracking-wider text-muted">বিজ্ঞাপন</p>
            {config.code ? (
                <AdCode code={config.code} />
            ) : config.images?.length ? (
                <AdRotator images={config.images} interval={config.interval} url={config.url} />
            ) : (
                <a href={link} target="_blank" rel="sponsored noopener noreferrer" className="block">
                    <img src={config.image} alt={config.alt || 'বিজ্ঞাপন'} loading="lazy" className="mx-auto h-auto w-full max-w-full" />
                </a>
            )}
        </div>
    );
}
