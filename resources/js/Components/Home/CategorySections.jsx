import { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import Ad, { useAdVisible } from '../Ad';
import { Excerpt, MediaRow, SectionTitle, StackCard, Thumb, Tile, Title } from '../News';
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

/**
 * Design 1: big story on the left, a list with photo, headline and a little text on the right.
 * Items: 1 main + up to 4.
 */
export function ListSection({ title, url, items, video = false }) {
    const [main, ...rest] = items;
    return (
        <section>
            <SectionTitle title={title} url={url} />
            <div className="grid gap-5 md:grid-cols-2">
                <article>
                    <Thumb item={main} ratio="aspect-[16/9]" video={video} />
                    <Title item={main} as="h2" className="mt-3 text-[21px] font-semibold sm:text-[24px]" />
                    <Excerpt item={main} className="mt-2" />
                </article>
                <div className="grid grid-cols-2 gap-3 md:grid-cols-1 md:content-start md:gap-0 md:divide-y md:divide-line">
                    {rest.map((item) => (
                        <Tile key={item.id} item={item} bp="md" excerpt video={video} thumbClass="md:w-36" titleClass="md:text-[17px]" className="md:py-3 md:first:pt-0" />
                    ))}
                </div>
            </div>
        </section>
    );
}

/**
 * Design 2: feature photo with the headline on it and two small stories below,
 * a list on the right. `big` makes the photo larger, `ad` puts an ad slot above the list.
 * Items: 1 main + 2 below + up to 4 in the list.
 */
export function PhotoSection({ title, url, items, big = false, ad = null }) {
    const [main, a, b, ...list] = items;
    const hasAd = useAdVisible(ad);
    // Next to the big photo, with no ad: the first story of the list gets a large picture too
    const top = big && !hasAd ? list.shift() : null;
    return (
        <section>
            <SectionTitle title={title} url={url} />
            <div className={`grid gap-5 ${big ? 'lg:grid-cols-[minmax(0,1fr)_310px] lg:gap-6' : 'md:grid-cols-[1.6fr_1fr]'}`}>
                <div>
                    <Thumb item={main} ratio={big ? 'aspect-[4/3] sm:aspect-[16/9]' : 'aspect-[16/10]'}>
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-4 pt-16 sm:p-5 sm:pt-20">
                            <h2 className={`font-heading leading-snug font-semibold text-white ${big ? 'text-2xl sm:text-[34px]' : 'text-[21px] sm:text-2xl'}`}>{main.title}</h2>
                        </div>
                    </Thumb>
                    <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4">
                        <Tile item={a} thumbClass={big ? 'sm:w-40' : 'sm:w-28'} titleClass={big ? 'sm:text-lg' : 'sm:text-base'} />
                        <Tile item={b} thumbClass={big ? 'sm:w-40' : 'sm:w-28'} titleClass={big ? 'sm:text-lg' : 'sm:text-base'} />
                    </div>
                </div>
                <div>
                    {hasAd && <div className="mb-3 hidden lg:block"><Ad slot={ad} /></div>}
                    {top && <StackCard item={top} titleClass="text-lg" className="mb-3 border-b border-line pb-3" />}
                    <div className="divide-y divide-line">
                        {list.map((item) => (
                            <MediaRow key={item.id} item={item} reverse thumbWidth="w-28" titleClass="text-base" className="py-3 first:pt-0" />
                        ))}
                    </div>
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
