import { usePage } from '@inertiajs/react';
import { SmartLink } from '../Layouts/Header';

/** Scrolling line under the header; nothing when no breaking news is running. Stops while the mouse is on it. */
export default function BreakingBar() {
    const items = usePage().props.breaking ?? [];
    if (!items.length) return null;
    const duration = `${Math.max(15, items.reduce((n, i) => n + i.text.length, 0) / 5)}s`;

    // Two equal copies follow each other, so the line never runs empty
    const list = (copy) => (
        <ul
            key={copy}
            aria-hidden={copy > 0 || undefined}
            style={{ animation: `ticker ${duration} linear infinite` }}
            className={`flex min-w-full shrink-0 group-hover:[animation-play-state:paused]! motion-reduce:animate-none! ${copy > 0 ? 'motion-reduce:hidden' : ''}`}
        >
            {items.map((item, i) => (
                <li key={i} className="flex shrink-0 items-center text-[17px] whitespace-nowrap">
                    {item.url ? <SmartLink href={item.url} tabIndex={copy > 0 ? -1 : undefined} className="hover:underline">{item.text}</SmartLink> : item.text}
                    <span className="mx-5 h-2 w-2 rounded-full bg-white/70" />
                </li>
            ))}
        </ul>
    );

    return (
        <section aria-label="ব্রেকিং নিউজ" className="group flex items-stretch overflow-hidden bg-brand text-white">
            <strong className="z-10 flex shrink-0 items-center bg-brand-dark px-4 py-2 text-[17px]">ব্রেকিং</strong>
            <div className="flex min-w-0 flex-1 items-center overflow-hidden py-2 pl-4">{[0, 1].map(list)}</div>
        </section>
    );
}
