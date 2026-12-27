import { Link } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from '../Icons';
import { FillText, SideCard, Thumb, TimeMeta, Title } from '../News';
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

export function LatestTabs({ latest, popular, height = 'h-[330px]', first = 'latest' }) {
    const [tab, setTab] = useState(first);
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
                    <SideCard key={item.id} item={item} width="w-28" leading="leading-[23px]" titleClass="text-base" className="border-b border-line py-3 last:border-0" />
                ))}
            </div>
            <Link href="/category/latest" className="block bg-brand py-2.5 text-center text-lg text-white hover:bg-brand-dark">সব খবর</Link>
        </div>
    );
}

/** First screen: lead story, six card headlines; slider + latest tabs on the right. */
export function LeadSection({ lead, slider, latest, popular }) {
    const heroAd = useAd('home_hero').state === 'ad';
    return (
        <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_310px]">
            {/* The lead photo grows until this column is as tall as the right one */}
            <div className="lg:flex lg:flex-col">
                <article className="grid gap-5 lg:flex-1 md:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
                    {/* From md up the text is exactly as tall as the photo: the body fills what the headline leaves */}
                    <div className="relative order-2 md:order-1">
                        <div className="flex flex-col md:absolute md:inset-0">
                            <Title item={lead.main} as="h1" kickerClass="text-[0.6em] text-ink" className="line-clamp-4 shrink-0 text-[26px] font-bold text-brand sm:text-3xl md:-mt-2 md:text-[34px] md:leading-[1.35]" />
                            <FillText className="mt-3 text-justify text-[15px] leading-[25px] text-muted">{lead.main.summary ?? lead.main.excerpt}</FillText>
                            <TimeMeta value={lead.main.time} className="mt-2 shrink-0 md:-mb-0.5" />
                        </div>
                    </div>
                    <Thumb item={lead.main} ratio="aspect-[16/9] lg:aspect-auto lg:h-full lg:min-h-[305px]" className="order-1 rounded-sm md:order-2" />
                </article>

                <div className="mt-5 grid grid-cols-2 gap-3 sm:mt-6 sm:gap-5 lg:grid-cols-3">
                    {lead.cards.map((item) => (
                        <SideCard key={item.id} item={item} stack="sm" width="sm:w-[120px]" leading="leading-[24px] sm:leading-[26px]" titleClass="text-[15px] sm:text-[18px]" className="bg-card p-2 sm:p-3" />
                    ))}
                </div>
            </div>

            <aside className="space-y-6 lg:pt-4">
                {/* The top-right ad; with no ad running the news slider takes the spot */}
                {heroAd ? <Ad slot="home_hero" /> : slider.length > 0 && <HeroSlider items={slider} />}
                <div className="lg:sticky lg:top-16">
                    <LatestTabs latest={latest} popular={popular} height="h-[290px]" />
                </div>
            </aside>
        </section>
    );
}
