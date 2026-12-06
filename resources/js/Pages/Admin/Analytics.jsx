import { useState } from 'react';
import { Link, router } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';
import { AreaChart, BarList, ColumnChart, Donut, SERIES } from '../../Components/Admin/Charts';
import { Card, Delta, PageHeader, StatCard, num, short } from '../../Components/Admin/UI';
import { ClockIcon, EyeIcon, GlobeIcon, UsersIcon } from '../../Components/Admin/AdminIcons';
import { bn } from '../../utils';

const RANGES = [[7, '৭ দিন'], [30, '৩০ দিন'], [90, '৯০ দিন']];

const duration = (s) => `${bn(Math.floor(s / 60))} মি. ${bn(s % 60)} সে.`;

export default function Analytics({ days, summary, daily, hourly, online, posts, lowPosts, categories, sources, devices, locations }) {
    const [metric, setMetric] = useState('visitors');
    const [table, setTable] = useState(false);
    const chart = daily.map((d, i) => ({ ...d, previous: summary.previous[i] }));
    const label = metric === 'visitors' ? 'ভিজিটর' : 'পেজ ভিউ';
    const prevChart = metric === 'visitors' ? chart : daily.map((d) => ({ ...d }));
    const avgTime = Math.round(posts.reduce((s, p) => s + p.avg_time, 0) / posts.length);

    return (
        <AdminLayout title="অ্যানালিটিক্স">
            <PageHeader title="অ্যানালিটিক্স" subtitle="কে কখন কোথা থেকে কোন খবর পড়ছে">
                <div className="inline-flex rounded-lg border border-slate-300 bg-white p-0.5" role="tablist" aria-label="সময়সীমা">
                    {RANGES.map(([d, l]) => (
                        <button
                            key={d}
                            role="tab"
                            aria-selected={d === days}
                            onClick={() => router.get('/admin/analytics', { days: d }, { preserveScroll: true, preserveState: true })}
                            className={`rounded-md px-3 py-1.5 text-sm font-semibold transition ${d === days ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
                        >
                            {l}
                        </button>
                    ))}
                </div>
            </PageHeader>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard icon={UsersIcon} label={`মোট ভিজিটর (${bn(days)} দিন)`} value={num(summary.visitors)} delta={summary.visitors_change} hint="আগের সময়ের তুলনায়" />
                <StatCard icon={EyeIcon} label="মোট পেজ ভিউ" value={num(summary.views)} delta={summary.views_change} hint="আগের সময়ের তুলনায়" tone="violet" />
                <StatCard icon={ClockIcon} label="গড় পড়ার সময়" value={duration(avgTime)} hint="প্রতি খবরে" tone="amber" />
                <StatCard icon={GlobeIcon} label="এখন অনলাইনে" value={num(online)} hint={<span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" /> লাইভ ভিজিটর</span>} tone="green" />
            </div>

            {/* Main trend */}
            <Card
                className="mt-5"
                title={`দৈনিক ${label}`}
                action={
                    <div className="flex items-center gap-2">
                        <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-sm">
                            {[['visitors', 'ভিজিটর'], ['views', 'পেজ ভিউ']].map(([k, l]) => (
                                <button key={k} onClick={() => setMetric(k)} className={`rounded-md px-3 py-1 font-semibold ${metric === k ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'}`}>{l}</button>
                            ))}
                        </div>
                        <button onClick={() => setTable((t) => !t)} className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:border-slate-400">
                            {table ? 'চার্ট' : 'টেবিল'}
                        </button>
                    </div>
                }
            >
                {table ? (
                    <div className="thin-scrollbar max-h-[320px] overflow-y-auto">
                        <table className="w-full text-sm">
                            <thead className="sticky top-0 bg-white text-left text-xs text-slate-500"><tr><th className="py-2">তারিখ</th><th className="text-right">ভিজিটর</th><th className="text-right">পেজ ভিউ</th></tr></thead>
                            <tbody className="divide-y divide-slate-100">
                                {[...daily].reverse().map((d) => (
                                    <tr key={d.date}><td className="py-2">{d.label}</td><td className="text-right">{num(d.visitors)}</td><td className="text-right">{num(d.views)}</td></tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <AreaChart
                        data={prevChart}
                        height={320}
                        series={
                            metric === 'visitors'
                                ? [
                                      { key: 'visitors', label: `এই ${bn(days)} দিন`, color: SERIES[0], area: true },
                                      { key: 'previous', label: `আগের ${bn(days)} দিন`, color: '#94a3b8', dashed: true },
                                  ]
                                : [{ key: 'views', label: 'পেজ ভিউ', color: '#6a4ce2', area: true }]
                        }
                    />
                )}
            </Card>

            <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
                <Card title="আজ ঘণ্টা অনুযায়ী ভিজিটর" action={<span className="text-xs text-slate-500">কখন সবচেয়ে বেশি মানুষ আসে</span>}>
                    <ColumnChart
                        data={hourly}
                        valueKey="visitors"
                        tooltip={(d) => (
                            <>
                                <p className="font-semibold text-slate-800">{bn(d.hour)}টা – {bn((d.hour + 1) % 24)}টা</p>
                                <p className="text-slate-600">ভিজিটর: <b className="text-slate-900">{num(d.visitors)}</b></p>
                            </>
                        )}
                    />
                </Card>
                <Card title="ডিভাইস">
                    <Donut data={devices} center={{ value: num(summary.visitors), label: 'ভিজিটর' }} />
                </Card>
            </div>

            {/* Per-post views */}
            <Card className="mt-5" title="কোন খবর কত ভিউ" action={<span className="text-xs text-slate-500">সবচেয়ে বেশি থেকে কম</span>} bodyClass="p-0">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="bg-slate-50 text-left text-xs text-slate-500">
                            <tr>
                                <th className="w-10 px-5 py-2.5">#</th>
                                <th className="px-3 font-semibold">খবর</th>
                                <th className="px-3 font-semibold">ক্যাটাগরি</th>
                                <th className="px-3 text-right font-semibold">আজ</th>
                                <th className="px-3 text-right font-semibold">মোট ভিউ</th>
                                <th className="hidden px-3 font-semibold md:table-cell">তুলনা</th>
                                <th className="px-5 text-right font-semibold">গড় সময়</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {posts.map((p, i) => (
                                <tr key={p.id} className="hover:bg-slate-50">
                                    <td className="px-5 py-2.5 font-semibold text-slate-500">{bn(i + 1)}</td>
                                    <td className="max-w-[340px] px-3">
                                        <a href={p.url} target="_blank" rel="noopener" className="line-clamp-1 font-medium text-slate-800 hover:text-brand">{p.title}</a>
                                    </td>
                                    <td className="whitespace-nowrap px-3 text-slate-600">{p.category}</td>
                                    <td className="px-3 text-right text-slate-600">{num(p.views_today)}</td>
                                    <td className="px-3 text-right font-bold">{num(p.views)}</td>
                                    <td className="hidden w-40 px-3 md:table-cell">
                                        <div className="h-1.5 rounded-full bg-slate-100"><div className="h-1.5 rounded-full bg-[#257de0]" style={{ width: `${(p.views / posts[0].views) * 100}%` }} /></div>
                                    </td>
                                    <td className="whitespace-nowrap px-5 text-right text-slate-600">{duration(p.avg_time)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>

            <div className="mt-5 grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
                <Card title="ভিজিটর কোথা থেকে আসছে">
                    <BarList items={sources} valueKey="share" format={bn} suffix="%" />
                </Card>
                <Card title="এলাকা অনুযায়ী">
                    <BarList items={locations} valueKey="share" format={bn} suffix="%" color="#00b894" />
                </Card>
                <Card title="ক্যাটাগরি অনুযায়ী ভিউ">
                    <BarList items={categories.slice(0, 7)} valueKey="views" format={short} color="#f47230" />
                </Card>
            </div>

            <Card className="mt-5" title="কম পড়া খবর" action={<span className="text-xs text-slate-500">শিরোনাম বা ছবি বদলে দেখতে পারেন</span>} bodyClass="p-0">
                <ul className="divide-y divide-slate-100">
                    {lowPosts.map((p) => (
                        <li key={p.id} className="flex items-center gap-3 px-5 py-3 text-sm">
                            <img src={p.image} alt="" className="h-10 w-14 rounded object-cover" loading="lazy" />
                            <Link href={`/admin/posts/${p.id}/edit`} className="line-clamp-1 flex-1 font-medium hover:text-brand">{p.title}</Link>
                            <span className="text-slate-500">{p.category}</span>
                            <b className="w-20 text-right">{num(p.views)}</b>
                        </li>
                    ))}
                </ul>
            </Card>
        </AdminLayout>
    );
}
