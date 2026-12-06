import { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import Ad from '../Ad';
import { Excerpt, MediaRow, SectionTitle, StackCard, Thumb, Tile, TimeMeta, Title } from '../News';
import { DIVISIONS } from '../../data/districts';

/** Main column + right sidebar, used by most category blocks. */
export function WithSidebar({ children, sidebar }) {
    if (!sidebar) return <div>{children}</div>;
    return (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_310px]">
            <div>{children}</div>
            <aside>{sidebar}</aside>
        </div>
    );
}

/* ---------------- জাতীয় ---------------- */
export function NationalSection({ items }) {
    const [main, a, b, ...rest] = items;
    return (
        <section>
            <SectionTitle title="জাতীয়" url="/category/national" />
            <div className="grid gap-5 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                <article>
                    <Thumb item={main} ratio="aspect-[16/9]" />
                    <Title item={main} as="h2" className="mt-3 text-[21px] sm:text-[26px] font-semibold" />
                    <Excerpt item={main} lines={2} className="mt-2" />
                </article>
                <div className="grid grid-cols-2 gap-3 md:grid-cols-1 md:gap-4">
                    <StackCard item={a} className="md:border-b md:border-line md:pb-4" />
                    <StackCard item={b} />
                </div>
            </div>
            <div className="mt-6 grid gap-4 border-t border-line pt-5 sm:grid-cols-2 sm:gap-5">
                {rest.map((item) => (
                    <MediaRow key={item.id} item={item} />
                ))}
            </div>
        </section>
    );
}

/* ---------------- আন্তর্জাতিক ---------------- */
export function InternationalSection({ items }) {
    const [main, l1, l2, l3, ...bottom] = items;
    return (
        <section>
            <SectionTitle title="আন্তর্জাতিক" url="/category/international" />
            <div className="grid gap-5 md:grid-cols-2 md:gap-0">
                <article className="md:border-r md:border-line md:pr-5">
                    <Thumb item={main} ratio="aspect-[16/9]" />
                    <Title item={main} as="h2" className="mt-3 text-[21px] sm:text-[26px] font-semibold text-brand" />
                    <Excerpt item={main} className="mt-2" />
                </article>
                <div className="divide-y divide-line md:pl-5">
                    {[l1, l2, l3].map((item) => (
                        <MediaRow key={item.id} item={item} reverse thumbWidth="w-28 sm:w-[210px]" titleClass="text-[16px] sm:text-[19px]" className="py-3 first:pt-0" />
                    ))}
                </div>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3 border-t border-line pt-5 sm:gap-5 lg:grid-cols-4">
                {bottom.map((item) => (
                    <StackCard key={item.id} item={item} titleClass="text-[15px] sm:text-[17px]" />
                ))}
            </div>
        </section>
    );
}

/* ---------------- রাজনীতি ---------------- */
export function PoliticsSection({ items }) {
    const [main, ...rest] = items;
    return (
        <section>
            <SectionTitle title="রাজনীতি" url="/category/politics" />
            <div className="grid gap-5 md:grid-cols-2">
                <article>
                    <Thumb item={main} ratio="aspect-[16/9]" />
                    <Title item={main} as="h2" className="mt-3 text-[21px] sm:text-[24px] font-semibold" />
                    <Excerpt item={main} className="mt-2" />
                </article>
                <div className="grid grid-cols-2 gap-3 md:grid-cols-1 md:gap-0 md:divide-y md:divide-line">
                    {rest.map((item) => (
                        <Tile key={item.id} item={item} bp="md" thumbClass="md:w-32" titleClass="md:text-[17px]" className="md:py-3 md:first:pt-0" />
                    ))}
                </div>
            </div>
        </section>
    );
}

/* ---------------- সারাদেশ ---------------- */
export function CountrySection({ items }) {
    return (
        <section>
            <SectionTitle title="সারাদেশ" url="/category/country" />
            <div className="grid gap-x-6 sm:grid-cols-2">
                {items.map((item) => (
                    <article key={item.id} className="flex gap-3 border-b border-line py-4 first:pt-0 sm:[&:nth-child(2)]:pt-0">
                        <Thumb item={item} className="w-28 shrink-0 sm:w-36" />
                        <div className="flex-1">
                            <Title item={item} className="text-[18px]" />
                            <Excerpt item={item} lines={2} className="mt-1 text-sm" />
                        </div>
                    </article>
                ))}
            </div>
        </section>
    );
}

export function AreaNewsSearch() {
    const { site } = usePage().props;
    const [division, setDivision] = useState('');
    const [district, setDistrict] = useState('');
    const districts = DIVISIONS.find((d) => d.slug === division)?.districts ?? [];
    const select = 'w-full border border-line bg-white px-3 py-2 text-[15px] outline-none focus:border-brand disabled:bg-card disabled:text-muted';

    const submit = (e) => {
        e.preventDefault();
        if (!division) return;
        router.get(`/category/${division}`, district ? { district } : {});
    };

    return (
        <section className="space-y-5">
            <form className="border border-line p-4" onSubmit={submit}>
                <h3 className="mb-3 border-b border-line pb-2 text-lg font-semibold">আমার এলাকার খবর</h3>
                <div className="space-y-2.5">
                    <select className={select} value={division} onChange={(e) => { setDivision(e.target.value); setDistrict(''); }} aria-label="বিভাগ">
                        <option value="">বিভাগ বাছুন</option>
                        {DIVISIONS.map((d) => <option key={d.slug} value={d.slug}>{d.name}</option>)}
                    </select>
                    <select className={select} value={district} onChange={(e) => setDistrict(e.target.value)} disabled={!division} aria-label="জেলা">
                        <option value="">সব জেলা</option>
                        {districts.map((d) => <option key={d} value={d}>{d}</option>)}
                    </select>
                    <button disabled={!division} className="w-full bg-brand py-2 text-white hover:bg-brand-dark disabled:opacity-50">খুঁজুন</button>
                </div>
            </form>
            <Link href="/category/country" className="flex items-center justify-center gap-2 border-2 border-line px-4 py-5 hover:border-brand">
                <span className="font-heading text-2xl font-bold">{site.name}</span>
                <span className="bg-brand px-2 py-0.5 text-xl text-white">সারাদেশ</span>
            </Link>
        </section>
    );
}

/* ---------------- অর্থনীতি ---------------- */
export function EconomySection({ items }) {
    const [main, c1, c2, ...rest] = items;
    return (
        <section>
            <SectionTitle title="অর্থনীতি" url="/category/economy" />
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-[1.2fr_1fr_0.9fr]">
                <article>
                    <Thumb item={main} ratio="aspect-[4/3]" />
                    <Title item={main} as="h2" className="mt-3 text-[21px] sm:text-[24px] font-semibold" />
                    <Excerpt item={main} className="mt-2" />
                </article>
                <div className="grid grid-cols-2 gap-3 md:grid-cols-1 md:gap-4">
                    <StackCard item={c1} className="md:border-b md:border-line md:pb-4" />
                    <StackCard item={c2} />
                </div>
                <div className="divide-y divide-line md:col-span-2 lg:col-span-1">
                    {rest.map((item) => (
                        <MediaRow key={item.id} item={item} reverse thumbWidth="w-24" titleClass="text-base" className="py-3 first:pt-0" />
                    ))}
                </div>
            </div>
        </section>
    );
}

/* ---------------- খেলা ---------------- */
export function SportsSection({ items }) {
    const [main, s1, s2, side, ...bottom] = items;
    return (
        <section>
            <SectionTitle title="খেলা" url="/category/sports" />
            <div className="grid gap-5 lg:grid-cols-[1fr_2.1fr_1fr]">
                <div className="order-2 grid grid-cols-2 gap-3 sm:gap-5 lg:order-1 lg:grid-cols-1">
                    <StackCard item={s1} red />
                    <StackCard item={s2} />
                </div>
                <article className="order-1 lg:order-2">
                    <Thumb item={main} ratio="aspect-[16/9]" />
                    <Title item={main} as="h2" className="mt-3 text-[21px] sm:text-[28px] font-semibold" />
                    <Excerpt item={main} lines={2} className="mt-2 text-center" />
                </article>
                <div className="order-3 space-y-5">
                    <div className="hidden lg:block"><Ad slot="home_sports" /></div>
                    <StackCard item={side} className="hidden lg:block" />
                    <MediaRow item={side} titleClass="text-[16px]" className="lg:hidden" />
                </div>
            </div>
            <div className="mt-4 grid gap-4 border-y border-line py-4 sm:grid-cols-3 sm:gap-5 sm:py-5">
                {bottom.map((item) => (
                    <MediaRow key={item.id} item={item} thumbWidth="w-28 sm:w-[150px]" titleClass="text-[16px] sm:text-[18px]" />
                ))}
            </div>
        </section>
    );
}

/* ---------------- ইসলাম ও জীবন ---------------- */
export function ReligionSection({ items }) {
    const [feature, ...list] = items;
    return (
        <section>
            <SectionTitle title="ইসলাম ও জীবন" url="/category/religion" />
            <div className="grid gap-6 md:grid-cols-[1fr_1.2fr]">
                <div>
                    <ul className="divide-y divide-line">
                        {list.map((item) => (
                            <li key={item.id} className="py-3 first:pt-0">
                                <Title item={item} className="flex gap-2 text-[18px] before:mt-2.5 before:h-2 before:w-2 before:shrink-0 before:bg-brand" />
                                <TimeMeta value={item.time} className="mt-1 pl-4" />
                            </li>
                        ))}
                    </ul>
                    <Link href="/category/religion" className="mt-3 inline-block border border-line px-5 py-1.5 text-sm hover:border-brand hover:text-brand">আরও খবর</Link>
                </div>
                <div>
                    <Thumb item={feature} ratio="aspect-[16/9]" />
                    <Title item={feature} as="h2" className="mt-3 text-[22px] font-semibold" />
                    <Excerpt item={feature} lines={2} className="mt-1" />
                </div>
            </div>
        </section>
    );
}

/* ---------------- বিনোদন ---------------- */
export function EntertainmentSection({ items }) {
    const [main, a, b, ...list] = items;
    return (
        <section>
            <SectionTitle title="বিনোদন" url="/category/entertainment" />
            <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr_1fr]">
                <div>
                    <Thumb item={main} ratio="aspect-[16/10]">
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-4 pt-16">
                            <h2 className="font-heading text-2xl leading-snug font-semibold text-white">{main.title}</h2>
                        </div>
                    </Thumb>
                    <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4">
                        <Tile item={a} thumbClass="sm:w-28" titleClass="sm:text-base" />
                        <Tile item={b} thumbClass="sm:w-28" titleClass="sm:text-base" />
                    </div>
                </div>
                <div className="divide-y divide-line">
                    {list.map((item) => (
                        <MediaRow key={item.id} item={item} reverse thumbWidth="w-24" titleClass="text-base" className="py-3 first:pt-0" />
                    ))}
                </div>
                <div className="hidden space-y-4 lg:block">
                    <Ad slot="home_entertainment" />
                    <StackCard item={list[0]} titleClass="text-base" />
                </div>
            </div>
        </section>
    );
}

/* ---------------- ভিডিও ---------------- */
export function VideoSection({ items }) {
    const [a, b, ...small] = items;
    const Big = ({ item }) => (
        <Thumb item={item} ratio="aspect-[16/9]" video>
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-4 pt-14">
                <h3 className="font-heading text-xl leading-snug font-semibold text-white">{item.title}</h3>
            </div>
        </Thumb>
    );
    return (
        <section>
            <SectionTitle title="ভিডিও" url="/category/video" />
            <div className="grid gap-5 md:grid-cols-2">
                <Big item={a} />
                <div className="hidden md:block"><Big item={b} /></div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:mt-5 sm:gap-5 lg:grid-cols-4">
                {small.map((item) => (
                    <article key={item.id}>
                        <Thumb item={item} video />
                        <Title item={item} className="mt-2 text-base" />
                    </article>
                ))}
            </div>
        </section>
    );
}

/* ---------------- চার কলামের ছোট বিভাগ ---------------- */
export function CategoryQuad({ blocks }) {
    return (
        <section className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {blocks.map((block) => {
                const [first, ...rest] = block.items;
                return (
                    <div key={block.title}>
                        <SectionTitle title={block.title} url={block.url} className="[&_a]:text-xl" />
                        <StackCard item={first} titleClass="text-[17px] font-semibold" className="hidden sm:block" />
                        <MediaRow item={first} titleClass="text-[16px] font-semibold" className="sm:hidden" />
                        <ul className="mt-3 divide-y divide-line border-t border-line">
                            {rest.map((item) => (
                                <li key={item.id} className="py-2.5">
                                    <Title item={item} className="text-base" />
                                </li>
                            ))}
                        </ul>
                    </div>
                );
            })}
        </section>
    );
}
