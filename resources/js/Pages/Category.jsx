import { useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import MainLayout from '../Layouts/MainLayout';
import Ad from '../Components/Ad';
import { Excerpt, StackCard, Thumb, TimeMeta, Title } from '../Components/News';
import { LatestTabs } from '../Components/Home/TopSections';

const LIST_STEP = 6;

export default function Category({ category, district, items, latest, popular }) {
    const { site } = usePage().props;
    const [shown, setShown] = useState(LIST_STEP);

    const [lead, sideA, sideB, ...rest] = items;
    const grid = rest.slice(0, 6);
    const list = rest.slice(6);

    return (
        <MainLayout>
            <Head title={`${district ?? category.label} | ${site.name}`} />

            {/* Category heading */}
            <div className="border-b border-line bg-card">
                <div className="container-news py-5">
                    <nav className="flex items-center gap-2 text-sm text-muted">
                        <Link href="/" className="hover:text-brand">প্রচ্ছদ</Link>
                        {category.parent && (
                            <>
                                <span>›</span>
                                <Link href={category.parent.url} className="hover:text-brand">{category.parent.label}</Link>
                            </>
                        )}
                        <span>›</span>
                        {district ? (
                            <>
                                <Link href={`/category/${category.slug}`} className="hover:text-brand">{category.label}</Link>
                                <span>›</span>
                                <span className="text-ink">{district}</span>
                            </>
                        ) : (
                            <span className="text-ink">{category.label}</span>
                        )}
                    </nav>
                    <h1 className="mt-2 flex items-center gap-3 text-3xl font-bold md:text-4xl">
                        <span className="inline-block h-8 w-2.5 bg-brand" />
                        {district ?? category.label}
                    </h1>
                    {category.children.length > 0 && (
                        <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto">
                            {category.children.map((child) => (
                                <Link
                                    key={child.slug}
                                    href={child.url}
                                    className={`shrink-0 rounded-full border px-4 py-1 text-[15px] ${child.slug === category.slug ? 'border-brand bg-brand text-white' : 'border-line bg-white hover:border-brand hover:text-brand'}`}
                                >
                                    {child.label}
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <div className="container-news grid gap-8 pt-6 lg:grid-cols-[minmax(0,1fr)_310px]">
                <div>
                    {/* Lead story + two side stories */}
                    <div className="grid gap-5 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
                        <article>
                            <Thumb item={lead} ratio="aspect-[16/9]" />
                            <Title item={lead} as="h2" className="mt-3 text-[22px] font-bold sm:text-[26px] md:text-[30px]" />
                            <Excerpt item={lead} className="mt-2" />
                            <TimeMeta value={lead.time} className="mt-2" />
                        </article>
                        <div className="grid grid-cols-2 gap-3 md:grid-cols-1 md:gap-4">
                            <StackCard item={sideA} className="md:border-b md:border-line md:pb-4" />
                            <StackCard item={sideB} />
                        </div>
                    </div>

                    {/* Card grid */}
                    <div className="mt-5 grid grid-cols-2 gap-3 border-t border-line pt-5 sm:mt-6 sm:gap-5 sm:pt-6 lg:grid-cols-3">
                        {grid.map((item) => (
                            <article key={item.id}>
                                <Thumb item={item} />
                                <Title item={item} className="mt-2 text-[15px] sm:mt-3 sm:text-lg" />
                                <div className="mt-1.5 hidden sm:block"><TimeMeta value={item.time} /></div>
                            </article>
                        ))}
                    </div>

                    <Ad slot="category_inline" className="mt-8" />

                    {/* List with load more */}
                    <div className="mt-6 divide-y divide-line">
                        {list.slice(0, shown).map((item) => (
                            <article key={item.id} className="flex gap-3 py-3 sm:gap-4 sm:py-4">
                                <Thumb item={item} className="w-28 shrink-0 sm:w-56" />
                                <div className="flex-1">
                                    <Title item={item} className="text-[16px] sm:text-xl" />
                                    <Excerpt item={item} lines={2} className="mt-1 hidden sm:block" />
                                    <TimeMeta value={item.time} className="mt-2" />
                                </div>
                            </article>
                        ))}
                    </div>
                    {shown < list.length && (
                        <div className="mt-4 text-center">
                            <button onClick={() => setShown((n) => n + LIST_STEP)} className="bg-brand px-8 py-2.5 text-white hover:bg-brand-dark">
                                আরও খবর
                            </button>
                        </div>
                    )}
                </div>

                <aside>
                    <div className="space-y-6 lg:sticky lg:top-16">
                        <Ad slot="category_sidebar" />
                        <LatestTabs latest={latest} popular={popular} height="h-[380px]" />
                    </div>
                </aside>
            </div>
        </MainLayout>
    );
}
