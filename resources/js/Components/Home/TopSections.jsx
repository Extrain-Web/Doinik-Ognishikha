import { Link } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from '../Icons';
import { Excerpt, MediaRow, Thumb, Tile, TimeMeta, Title } from '../News';
import Ad, { useAd } from '../Ad';

export function TrendingBar({ tags }) {
    return (
        <div className="no-scrollbar flex gap-2.5 overflow-x-auto py-1">
            <span className="shrink-0 rounded-full bg-brand px-4 py-1.5 text-[17px] text-white">ট্রেন্ডিং</span>
            {tags.map((tag) => (
                <Link key={tag} href={`/search?q=${encodeURIComponent(tag)}`} className="shrink-0 rounded-full border border-line px-4 py-1.5 text-[17px] whitespace-nowrap hover:border-brand hover:text-brand">
                    {tag}
                </Link>
            ))}
        </div>
    );
}

export function HeroSlider({ items }) {
    const [index, setIndex] = useState(0);
    const go = (step) => setIndex((i) => (i + step + items.length) % items.length);

    useEffect(() => {
        const timer = setInterval(() => go(1), 5000);
        return () => clearInterval(timer);
    }, [items.length]);

    const item = items[index];
    return (
        <div className="group relative overflow-hidden rounded-sm bg-brand">
            <Thumb key={item.id} item={item} ratio="aspect-[16/11]" className="animate-[fade_.5s_ease]" />
            <button onClick={() => go(-1)} aria-label="আগের" className="absolute top-[35%] left-2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 shadow hover:text-brand">
                <ChevronLeft />
            </button>
            <button onClick={() => go(1)} aria-label="পরের" className="absolute top-[35%] right-2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 shadow hover:text-brand">
                <ChevronRight />
            </button>
            <Link href={item.url} className="block min-h-32 px-4 py-4 text-center font-heading text-xl leading-snug font-semibold text-white">
                {item.title}
            </Link>
            <div className="flex justify-center gap-1.5 pb-3">
                {items.map((it, i) => (
                    <button key={it.id} onClick={() => setIndex(i)} aria-label={`স্লাইড ${i + 1}`} className={`h-1.5 rounded-full transition-all ${i === index ? 'w-5 bg-white' : 'w-1.5 bg-white/50'}`} />
                ))}
            </div>
        </div>
    );
}

export function LatestTabs({ latest, popular, height = 'h-[330px]' }) {
    const [tab, setTab] = useState('latest');
    const items = tab === 'latest' ? latest : popular;
    const tabClass = (key) => `flex-1 py-3 text-center text-xl transition ${tab === key ? 'bg-brand text-white' : 'bg-[#dcdcdc] text-ink hover:bg-[#d0d0d0]'}`;

    return (
        <div className="border border-line">
            <div className="flex">
                <button className={tabClass('latest')} onClick={() => setTab('latest')}>সর্বশেষ</button>
                <button className={tabClass('popular')} onClick={() => setTab('popular')}>সর্বাধিক পঠিত</button>
            </div>
            <div className={`thin-scrollbar ${height} overflow-y-auto px-3`}>
                {items.map((item) => (
                    <MediaRow key={item.id} item={item} thumbWidth="w-24" titleClass="text-base" className="border-b border-line py-3 last:border-0" />
                ))}
            </div>
            <Link href="/category/latest" className="block bg-brand py-2.5 text-center text-lg text-white hover:bg-brand-dark">সব খবর</Link>
        </div>
    );
}

/** First screen: lead story, three text headlines, six card headlines; slider + latest tabs on the right. */
export function LeadSection({ lead, slider, latest, popular }) {
    const heroAd = useAd('home_hero').state === 'ad';
    return (
        <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_310px]">
            <div>
                <article className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)]">
                    <div className="order-2 md:order-1">
                        <Title item={lead.main} as="h1" className="text-[26px] font-bold text-brand sm:text-3xl md:text-[34px] md:leading-[1.35]" />
                        <Excerpt item={lead.main} className="mt-3" />
                        <TimeMeta value={lead.main.time} className="mt-3" />
                    </div>
                    <Thumb item={lead.main} ratio="aspect-[16/9]" className="order-1 rounded-sm md:order-2" />
                </article>

                <div className="mt-5 grid gap-4 border-t border-line pt-4 sm:grid-cols-3 sm:gap-6">
                    {lead.headlines.map((item) => (
                        <Title key={item.id} item={item} className="border-b border-line pb-3 text-[17px] sm:border-0 sm:pb-0 sm:text-[19px]" />
                    ))}
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3 sm:mt-6 sm:gap-5 lg:grid-cols-3">
                    {lead.cards.map((item) => (
                        <Tile key={item.id} item={item} thumbClass="sm:w-[100px]" titleClass="sm:text-[18px]" className="bg-card p-2 sm:p-2.5" />
                    ))}
                </div>
            </div>

            <aside className="space-y-6 lg:pt-4">
                {/* The top-right ad; with no ad running the news slider takes the spot */}
                {heroAd ? <Ad slot="home_hero" /> : <HeroSlider items={slider} />}
                <div className="lg:sticky lg:top-16">
                    <LatestTabs latest={latest} popular={popular} />
                </div>
            </aside>
        </section>
    );
}
