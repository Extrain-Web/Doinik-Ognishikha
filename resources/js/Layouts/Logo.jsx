import { usePage } from '@inertiajs/react';

/** Uploaded logo if set in site settings, otherwise a text wordmark of the site name. */
export default function Logo({ footer = false, className = '' }) {
    const { site } = usePage().props;
    const src = footer ? site.logo_footer : site.logo;

    return (
        <a href="/" className={`inline-flex items-center ${className}`} aria-label={site.name}>
            {src ? (
                <img src={src} alt={site.name} className="h-full w-auto object-contain" />
            ) : (
                <span className="font-heading text-[1.9em] leading-none font-bold tracking-tight whitespace-nowrap">
                    {site.name}
                </span>
            )}
        </a>
    );
}
