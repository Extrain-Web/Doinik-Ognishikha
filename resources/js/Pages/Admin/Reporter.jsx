import { useState } from 'react';
import { Link, router } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';
import StaffForm from '../../Components/Admin/StaffForm';
import { AreaChart, BarList, ColumnChart, SERIES } from '../../Components/Admin/Charts';
import { Avatar, Badge, Button, Card, Empty, RangeTabs, StatCard, StatusBadge, num } from '../../Components/Admin/UI';
import { ChartIcon, CheckIcon, ChevronLeftIcon, EditIcon, EyeIcon, NewsIcon, PlusIcon, TrashIcon } from '../../Components/Admin/AdminIcons';
import { DIVISIONS } from '../../data/districts';
import { bn } from '../../utils';

/** A reporter's details and report. The reporter sees the same page as their dashboard. */
export default function Reporter({ person: p, self, days, stats, daily, posts, best, categories, todo }) {
    const [editing, setEditing] = useState(false);
    const base = self ? '/admin' : `/admin/staff/${p.id}`;
    const place = [p.district, DIVISIONS.find((d) => d.slug === p.division)?.name].filter((x, i, a) => x && a.indexOf(x) === i).join(', ');
    const details = [['কোথায়', place], ['বিষয়', p.beat], ['ফোন', p.phone], ['ইমেইল', p.email], ['যোগদান', p.joined], ['শেষ লগইন', p.last_login]].filter(([, v]) => v);
    const remove = () => confirm(`${p.name}-কে মুছবেন? খবর লেখা থাকলে শুধু লগইন বন্ধ হবে, খবর থেকে যাবে।`) && router.delete(`/admin/staff/${p.id}`);

    return (
        <AdminLayout title={self ? 'ড্যাশবোর্ড' : p.name}>
            {!self && <Link href="/admin/staff" className="mb-3 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900"><ChevronLeftIcon size={16} /> সব রিপোর্টার</Link>}
            <Card>
                <div className="flex flex-wrap items-start gap-5">
                    <Avatar person={p} size="h-20 w-20 text-2xl" />
                    <div className="min-w-[220px] flex-1">
                        <h1 className="flex flex-wrap items-center gap-2 text-2xl font-bold">{p.name} {!p.active && <Badge>লগইন বন্ধ</Badge>}</h1>
                        <p className="text-sm text-slate-500">{p.designation || p.role_label}</p>
                        <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-1.5 text-sm">
                            {details.map(([k, v]) => <div key={k}><dt className="inline text-slate-500">{k}: </dt><dd className="inline font-medium">{v}</dd></div>)}
                        </dl>
                        {p.bio && <p className="mt-3 max-w-2xl text-sm text-slate-600">{p.bio}</p>}
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {self ? <Button href="/admin/posts/create"><PlusIcon size={16} /> নতুন খবর</Button> : (
                            <>
                                <Button variant="light" href={`/admin/posts?reporter=${p.id}`}><NewsIcon size={16} /> সব খবর</Button>
                                <Button variant="light" onClick={() => setEditing(true)}><EditIcon size={16} /> এডিট</Button>
                                <Button variant="light" className="!text-rose-600" onClick={remove} aria-label="মুছুন"><TrashIcon size={16} /></Button>
                            </>
                        )}
                    </div>
                </div>
            </Card>

            {todo.length > 0 && (
                <Card className="mt-5" title="যেগুলো এখনো সাইটে যায়নি" bodyClass="p-0">
                    <ul className="divide-y divide-slate-100">
                        {todo.map((t) => (
                            <li key={t.id} className="flex flex-wrap items-center gap-3 px-5 py-3 text-sm">
                                <span className="min-w-[200px] flex-1">
                                    <Link href={`/admin/posts/${t.id}/edit`} className="font-semibold hover:text-brand">{t.title}</Link>
                                    {t.note && <span className="block text-xs text-rose-600">কারণ: {t.note}</span>}
                                </span>
                                {t.revision ? <Badge tone={t.revision === 'pending' ? 'blue' : 'red'}>{t.revision === 'pending' ? 'এডিট অপেক্ষায়' : 'এডিট ফেরত'}</Badge> : <StatusBadge status={t.status} />}
                            </li>
                        ))}
                    </ul>
                </Card>
            )}

            <div className="mb-4 mt-6 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold">{self ? 'আমার হিসাব' : 'হিসাব'}</h2>
                <RangeTabs days={days} onChange={(d) => router.get(base, { days: d }, { preserveScroll: true, preserveState: true })} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard icon={NewsIcon} label="মোট প্রকাশিত খবর" value={num(stats.posts)} hint={`গত ${bn(days)} দিনে ${num(stats.posts_range)}টি`} tone="red" />
                <StatCard icon={EyeIcon} label="মোট ভিউ" value={num(stats.views)} hint={`গত ${bn(days)} দিনে ${num(stats.views_range)}`} />
                <StatCard icon={ChartIcon} label="প্রতি খবরে গড় ভিউ" value={num(stats.average)} hint="সব খবর মিলিয়ে" tone="violet" />
                <StatCard icon={CheckIcon} label="অনুমোদনের অপেক্ষায়" value={num(stats.waiting)} hint={`ফেরত ${num(stats.returned)} • খসড়া ${num(stats.drafts)}`} tone="amber" />
            </div>

            {best && best.views > 0 && (
                <div className="mt-5 flex flex-wrap items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 px-5 py-3 text-sm">
                    <Badge tone="amber">সবচেয়ে বেশি পড়া</Badge>
                    <a href={`/news/${best.id}`} target="_blank" rel="noopener" className="min-w-[200px] flex-1 font-semibold hover:text-brand">{best.title}</a>
                    <b>{num(best.views)} ভিউ</b>
                </div>
            )}

            <div className="mt-5 grid gap-5 xl:grid-cols-2">
                <Card title="প্রতিদিনের ভিউ"><AreaChart data={daily} height={240} series={[{ key: 'views', label: 'ভিউ', color: SERIES[0], area: true }]} /></Card>
                <Card title="প্রতিদিন কতটি খবর প্রকাশ হয়েছে">
                    <ColumnChart data={daily} valueKey="posts" height={240} color={SERIES[1]} tooltip={(d) => <><p className="font-semibold text-slate-800">{d.label}</p><p className="text-slate-600">খবর: <b className="text-slate-900">{num(d.posts)}</b></p></>} />
                </Card>
            </div>

            <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
                <Card title="কোন খবর কত ভিউ" bodyClass="p-0">
                    {posts.length === 0 ? <Empty>এখনো কোনো খবর প্রকাশ হয়নি।</Empty> : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="bg-slate-50 text-left text-xs text-slate-500"><tr><th className="px-5 py-2.5 font-semibold">খবর</th><th className="px-3 font-semibold">ক্যাটাগরি</th><th className="px-3 text-right font-semibold">{bn(days)} দিনে</th><th className="px-5 text-right font-semibold">মোট ভিউ</th></tr></thead>
                                <tbody className="divide-y divide-slate-100">
                                    {posts.map((x) => (
                                        <tr key={x.id} className="hover:bg-slate-50">
                                            <td className="px-5 py-2.5"><a href={x.url} target="_blank" rel="noopener" className="line-clamp-1 min-w-[200px] font-medium hover:text-brand">{x.title}</a><span className="text-xs text-slate-500">{x.time}</span></td>
                                            <td className="whitespace-nowrap px-3 text-slate-600">{x.category}</td>
                                            <td className="px-3 text-right text-slate-600">{num(x.views_range)}</td>
                                            <td className="px-5 text-right font-bold">{num(x.views)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </Card>
                <Card title="কোন বিভাগে কতটি খবর">{categories.length ? <BarList items={categories} valueKey="posts" suffix="টি" color={SERIES[2]} /> : <Empty>তথ্য নেই।</Empty>}</Card>
            </div>
            {editing && <StaffForm person={p} onClose={() => setEditing(false)} />}
        </AdminLayout>
    );
}
