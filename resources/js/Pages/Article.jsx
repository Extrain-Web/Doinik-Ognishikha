import { useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import MainLayout from '../Layouts/MainLayout';
import Ad, { PhotoAd } from '../Components/Ad';
import { SectionTitle, SideCard, StackCard, TimeMeta } from '../Components/News';
import { LatestTabs } from '../Components/Home/TopSections';
import { SocialIcons } from '../Components/Icons';
import NewsCard from '../Components/NewsCard';

const FONT_SIZES = ['text-[17px]', 'text-[19px]', 'text-[21px]', 'text-[23px]'];

function ShareBar({ article, className = '' }) {
    const [copied, setCopied] = useState(false);
    const url = encodeURIComponent(article.url);
    const text = encodeURIComponent(article.title);
    const links = [
        ['facebook', `https://www.facebook.com/sharer/sharer.php?u=${url}`],
        ['x', `https://twitter.com/intent/tweet?url=${url}&text=${text}`],
        ['linkedin', `https://www.linkedin.com/sharing/share-offsite/?url=${url}`],
        ['whatsapp', `https://wa.me/?text=${text}%20${url}`],
        ['messenger', `https://www.facebook.com/dialog/send?link=${url}`],
    ];
    const btn = 'flex h-8 w-8 items-center justify-center rounded-sm border border-line bg-white text-ink transition hover:border-brand hover:bg-brand hover:text-white';

    const copy = () => {
        navigator.clipboard?.writeText(article.url);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
    };

    return (
        <div className={`flex items-center gap-1.5 ${className}`}>
            {links.map(([key, href]) => {
                const Icon = SocialIcons[key];
                return (
                    <a key={key} href={href} target="_blank" rel="noopener noreferrer" aria-label={key} className={btn}>
                        <Icon width={14} height={14} />
                    </a>
                );
            })}
            <button onClick={copy} aria-label="লিংক কপি" className={btn} title={copied ? 'কপি হয়েছে' : 'লিংক কপি'}>
                {copied ? '✓' : (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" /><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" /></svg>
                )}
            </button>
            <button onClick={() => window.print()} aria-label="প্রিন্ট" className={btn}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><path d="M6 14h12v8H6z" /></svg>
            </button>
        </div>
    );
}

function InlineReadMore({ item }) {
    return (
        <div className="my-6 border-l-4 border-brand bg-card p-3">
            <SideCard item={item} reverse width="w-28 sm:w-36" titleClass="text-[16px] sm:text-lg" top={<span className="text-brand">আরও পড়ুন</span>} />
        </div>
    );
}

export default function Article({ article, preview, related, readMore, latest, popular }) {
    const { site } = usePage().props;
    const [size, setSize] = useState(1);
    const [card, setCard] = useState(false);

    return (
        <MainLayout>
            <Head title={`${article.title} | ${site.name}`} />

            <div className="container-news grid gap-8 pt-6 lg:grid-cols-[minmax(0,1fr)_310px]">
                <article className="min-w-0">
                    {preview && <p className="mb-4 bg-amber-100 px-4 py-2 text-[15px] text-amber-900">প্রিভিউ: খবরটি এখনো প্রকাশিত হয়নি, শুধু নিউজরুমের লোক দেখতে পাচ্ছেন।</p>}
                    {/* Category + tags */}
                    <div className="flex flex-wrap gap-2 text-sm">
                        {article.categories.map((c) => (
                            <Link key={c.url} href={c.url} className="rounded-sm bg-brand px-3 py-1 text-white hover:bg-brand-dark">{c.label}</Link>
                        ))}
                        {article.tags.filter((t) => !article.categories.some((c) => c.label === t)).map((tag) => (
                            <Link key={tag} href={`/search?q=${encodeURIComponent(tag)}`} className="rounded-sm border border-line px-3 py-1 hover:border-brand hover:text-brand"># {tag}</Link>
                        ))}
                    </div>

                    {article.kicker && <p className="mt-4 font-heading text-[17px] leading-snug font-semibold text-brand sm:text-xl">{article.kicker}</p>}
                    <h1 className={`${article.kicker ? 'mt-1' : 'mt-4'} text-[24px] leading-snug font-bold sm:text-[28px] md:text-[36px]`}>{article.title}</h1>
                    {article.lead && <p className="mt-3 border-l-4 border-brand pl-4 text-justify text-[17px] leading-[1.75] text-muted">{article.lead}</p>}

                    {/* Author, time, share */}
                    <div className="mt-5 flex flex-col gap-3 border-y border-line py-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-3">
                            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand font-heading text-lg text-white">
                                {site.name.charAt(0)}
                            </span>
                            <div>
                                <p className="font-semibold">{article.author}</p>
                                <TimeMeta value={`প্রকাশ: ${article.time}`} />
                            </div>
                        </div>
                        <ShareBar article={article} />
                    </div>

                    <figure className="mt-5">
                        {article.embed ? (
                            <iframe src={article.embed} title={article.title} allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" className="aspect-video w-full" />
                        ) : (
                            <div className="relative">
                                <img src={article.image} alt={article.title} className="aspect-[16/9] w-full object-cover" />
                                <PhotoAd slot="article_photo" />
                            </div>
                        )}
                        {article.caption && <figcaption className="bg-card px-3 py-2 text-sm text-muted">{article.caption}</figcaption>}
                        {article.video_url && !article.embed && <a href={article.video_url} target="_blank" rel="noopener" className="mt-2 inline-block text-brand underline">ভিডিও দেখুন</a>}
                    </figure>

                    <div className="mt-6 grid gap-6 md:grid-cols-[200px_minmax(0,1fr)]">
                        {/* Read more column */}
                        <aside className="order-2 md:order-1">
                            <div className="md:sticky md:top-16">
                                <h3 className="border-b-2 border-brand pb-1.5 text-lg font-semibold">আরও পড়ুন</h3>
                                <ul className="divide-y divide-line">
                                    {readMore.map((item) => (
                                        <li key={item.id} className="py-2.5">
                                            <Link href={item.url} className="news-link text-[15px] leading-snug">{item.title}</Link>
                                        </li>
                                    ))}
                                </ul>
                                <div className="mt-5 hidden md:block"><Ad slot="article_left" /></div>
                            </div>
                        </aside>

                        {/* Story body */}
                        <div className="order-1 md:order-2">
                            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
                                <button onClick={() => setCard(true)} className="rounded-sm bg-brand px-3 py-1 text-sm text-white hover:bg-brand-dark">নিউজ কার্ড ডাউনলোড</button>
                                <div className="flex items-center gap-1 text-sm">
                                    <span className="mr-1 text-muted">লেখার আকার</span>
                                    <button onClick={() => setSize((s) => Math.max(0, s - 1))} className="h-7 w-8 border border-line hover:border-brand hover:text-brand">অ-</button>
                                    <button onClick={() => setSize((s) => Math.min(FONT_SIZES.length - 1, s + 1))} className="h-7 w-8 border border-line hover:border-brand hover:text-brand">অ+</button>
                                </div>
                            </div>

                            <div className={`space-y-5 leading-[1.9] ${FONT_SIZES[size]}`}>
                                {/* Blocks were cleaned on the server (NewsHtml) */}
                                {article.body.map((html, i) => (
                                    <div key={i}>
                                        <div className="story" dangerouslySetInnerHTML={{ __html: html }} />
                                        {i === 1 && article.body.length > 2 && readMore[0] && <InlineReadMore item={readMore[0]} />}
                                        {i === 3 && <Ad slot="article_inline" className="my-6" />}
                                    </div>
                                ))}
                            </div>

                            <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-line pt-4 text-sm">
                                <span className="text-muted">বিষয়:</span>
                                {article.tags.map((tag) => (
                                    <Link key={tag} href={`/search?q=${encodeURIComponent(tag)}`} className="rounded-sm bg-card px-3 py-1 hover:bg-brand hover:text-white">{tag}</Link>
                                ))}
                            </div>
                            <div className="mt-4 flex items-center gap-3">
                                <span className="text-sm text-muted">শেয়ার করুন:</span>
                                <ShareBar article={article} />
                            </div>
                        </div>
                    </div>
                </article>

                {/* Right sidebar */}
                <aside className="space-y-6">
                    <Ad slot="article_sidebar_top" />
                    <div className="space-y-6 lg:sticky lg:top-16">
                        <LatestTabs latest={latest} popular={popular} height="h-[380px]" />
                        <Ad slot="article_sidebar_bottom" />
                    </div>
                </aside>
            </div>

            {card && <NewsCard item={article} onClose={() => setCard(false)} />}

            {/* Related news */}
            {related.length > 0 && <section className="container-news mt-12">
                <SectionTitle title={`${article.category} নিয়ে আরও খবর`} url={article.category_url} />
                <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
                    {related.map((item) => (
                        <StackCard key={item.id} item={item} titleClass="text-[15px] sm:text-[17px]" />
                    ))}
                </div>
            </section>}
        </MainLayout>
    );
}
