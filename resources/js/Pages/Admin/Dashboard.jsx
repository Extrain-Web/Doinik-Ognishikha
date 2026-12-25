import { Link, usePage } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';
import { AreaChart, BarList, SERIES, Sparkline } from '../../Components/Admin/Charts';
import { Badge, Button, Card, Delta, Empty, StatCard, StatusBadge, num, short } from '../../Components/Admin/UI';
import { AlertIcon, CheckIcon, EyeIcon, GlobeIcon, MailIcon, NewsIcon, PaperIcon, PlusIcon, UsersIcon } from '../../Components/Admin/AdminIcons';
import { bn } from '../../utils';

function greeting() {
    const h = new Date().getHours();
    if (h < 12) return 'শুভ সকাল';
    if (h < 17) return 'শুভ দুপুর';
    if (h < 20) return 'শুভ সন্ধ্যা';
    return 'শুভ রাত্রি';
}

export default function Dashboard({ stats, month, daily, topPosts, recentPosts, categories, messages, checks }) {
    const { admin, today } = usePage().props;
    const isSuper = admin.role === 'super_admin';
    const most = Math.max(...stats.posts_daily, 1);
    const chart = daily.map((d, i) => ({ ...d, previous: month.previous[i] }));
    const visitors = daily.map((d) => d.visitors);

    return (
        <AdminLayout title="ড্যাশবোর্ড">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
                <div>
                    <p className="text-sm text-slate-500">{today}</p>
                    <h1 className="text-2xl font-bold text-slate-900">{greeting()}, {admin?.name} 👋</h1>
                </div>
                <div className="flex flex-wrap gap-2">
                    {isSuper && admin.waiting > 0 && <Button href="/admin/approvals" variant="dark"><CheckIcon size={16} /> {bn(admin.waiting)}টি অনুমোদনের অপেক্ষায়</Button>}
                    <Button href="/admin/posts/create"><PlusIcon size={16} /> নতুন খবর</Button>
                </div>
            </div>

            {/* Key numbers */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard icon={UsersIcon} label="আজকের ভিজিটর" value={num(stats.visitors_today)} delta={stats.visitors_today_change} hint="গতকালের তুলনায়">
                    <Sparkline values={visitors.slice(-14)} color={SERIES[0]} />
                </StatCard>
                <StatCard icon={EyeIcon} label="আজকের পেজ ভিউ" value={num(stats.views_today)} delta={stats.views_today_change} hint="গতকালের তুলনায়" tone="violet">
                    <Sparkline values={daily.slice(-14).map((d) => d.views)} color="#6a4ce2" />
                </StatCard>
                <StatCard icon={NewsIcon} label="আজ প্রকাশিত খবর" value={bn(stats.posts_today)} hint={`মোট ${num(stats.posts_total)}টি খবর`} tone="red">
                    <div className="mt-3 flex h-9 items-end gap-1">
                        {stats.posts_daily.map((v, i) => (
                            <span key={i} title={`${bn(v)}টি খবর`} className="flex-1 rounded-t bg-red-200" style={{ height: `${Math.max(4, (v / most) * 100)}%` }} />
                        ))}
                    </div>
                </StatCard>
                <StatCard icon={GlobeIcon} label="এখন অনলাইনে" value={num(stats.online)} hint={<span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" /> লাইভ</span>} tone="green">
                    <p className="mt-3 text-xs text-slate-500">
                        না-পড়া মেসেজ: <Link href="/admin/messages" className="font-semibold text-brand">{bn(admin.unread_messages)}টি</Link>
                    </p>
                </StatCard>
            </div>

            {/* Monthly visitors */}
            <Card
                className="mt-5"
                title="গত ৩০ দিনের ভিজিটর"
                action={<Link href="/admin/analytics" className="text-sm font-semibold text-brand hover:underline">বিস্তারিত অ্যানালিটিক্স →</Link>}
            >
                <div className="mb-4 flex flex-wrap gap-8">
                    <div>
                        <p className="text-sm text-slate-500">মোট ভিজিটর (৩০ দিন)</p>
                        <p className="mt-0.5 flex items-center gap-2 text-2xl font-bold">{num(month.visitors)} <Delta value={month.visitors_change} /></p>
                    </div>
                    <div>
                        <p className="text-sm text-slate-500">মোট পেজ ভিউ</p>
                        <p className="mt-0.5 flex items-center gap-2 text-2xl font-bold">{num(month.views)} <Delta value={month.views_change} /></p>
                    </div>
                </div>
                <AreaChart
                    data={chart}
                    height={300}
                    series={[
                        { key: 'visitors', label: 'এই ৩০ দিন', color: SERIES[0], area: true },
                        { key: 'previous', label: 'আগের ৩০ দিন', color: '#94a3b8', dashed: true },
                    ]}
                />
            </Card>

            <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
                {/* Most read */}
                <Card title="সবচেয়ে বেশি পড়া খবর" action={<Link href="/admin/analytics" className="text-sm text-brand hover:underline">সব দেখুন</Link>} bodyClass="p-0">
                    <ol className="divide-y divide-slate-100">
                        {topPosts.map((p, i) => (
                            <li key={p.id} className="flex items-center gap-3 px-5 py-3">
                                <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-sm font-bold ${i < 3 ? 'bg-brand text-white' : 'bg-slate-100 text-slate-600'}`}>{bn(i + 1)}</span>
                                <img src={p.image} alt="" className="h-11 w-16 shrink-0 rounded-md object-cover" loading="lazy" />
                                <div className="min-w-0 flex-1">
                                    <a href={p.url} target="_blank" rel="noopener" className="line-clamp-1 text-sm font-semibold text-slate-800 hover:text-brand">{p.title}</a>
                                    <p className="text-xs text-slate-500">{p.category} • আজ {short(p.views_today)} ভিউ</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm font-bold text-slate-900">{short(p.views)}</p>
                                    <p className="text-[11px] text-slate-500">মোট ভিউ</p>
                                </div>
                            </li>
                        ))}
                    </ol>
                </Card>

                {/* Categories */}
                <Card title="ক্যাটাগরি অনুযায়ী ভিউ">
                    {categories.length ? <BarList items={categories} valueKey="views" format={short} /> : <Empty>পাঠক আসা শুরু হলে এখানে দেখাবে।</Empty>}
                </Card>
            </div>

            <div className="mt-5 grid gap-5 xl:grid-cols-3">
                {/* Recent posts */}
                <Card title="সাম্প্রতিক খবর" action={<Link href="/admin/posts" className="text-sm text-brand hover:underline">সব খবর</Link>} bodyClass="p-0" className="xl:col-span-2">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-slate-50 text-left text-xs text-slate-500">
                                <tr><th className="px-5 py-2.5 font-semibold">শিরোনাম</th><th className="px-3 font-semibold">ক্যাটাগরি</th><th className="px-3 font-semibold">অবস্থা</th><th className="px-5 text-right font-semibold">ভিউ</th></tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {recentPosts.map((p) => (
                                    <tr key={p.id} className="hover:bg-slate-50">
                                        <td className="max-w-[320px] px-5 py-3"><Link href={`/admin/posts/${p.id}/edit`} className="line-clamp-1 font-medium hover:text-brand">{p.title}</Link><span className="text-xs text-slate-500">{p.time}</span></td>
                                        <td className="whitespace-nowrap px-3 text-slate-600">{p.category}</td>
                                        <td className="px-3"><StatusBadge status={p.status} /></td>
                                        <td className="px-5 text-right font-semibold">{short(p.views)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>

                <div className="space-y-5">
                    {/* Site checks */}
                    <Card title="সাইটের অবস্থা">
                        <ul className="space-y-3">
                            {checks.map((c) => (
                                <li key={c.label} className="flex items-center gap-3 text-sm">
                                    <span className={`grid h-7 w-7 place-items-center rounded-full ${c.ok ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                                        {c.ok ? <CheckIcon size={15} strokeWidth={2.5} /> : <AlertIcon size={15} />}
                                    </span>
                                    <span className="font-medium">{c.label}</span>
                                    <span className="ml-auto text-xs text-slate-500">{c.note}</span>
                                </li>
                            ))}
                        </ul>
                    </Card>

                    {/* Messages */}
                    <Card title="নতুন মেসেজ" action={<Link href="/admin/messages" className="text-sm text-brand hover:underline">সব</Link>}>
                        {messages.length === 0 ? (
                            <p className="text-sm text-slate-500">কোনো মেসেজ নেই।</p>
                        ) : (
                            <ul className="space-y-3">
                                {messages.map((m) => (
                                    <li key={m.id} className="flex items-start gap-3 text-sm">
                                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-slate-100 font-bold text-slate-600">{m.name.charAt(0)}</span>
                                        <div className="min-w-0">
                                            <p className="truncate font-semibold">{m.name} {!m.read && <Badge tone="red">নতুন</Badge>}</p>
                                            <p className="truncate text-xs text-slate-500">{m.subject}</p>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </Card>

                    <Card title="দ্রুত কাজ">
                        <div className="grid grid-cols-2 gap-2 text-sm">
                            {(isSuper ? [
                                ['/admin/posts/create', 'নতুন খবর', PlusIcon],
                                ['/admin/breaking', 'ব্রেকিং নিউজ', AlertIcon],
                                ['/admin/epaper', 'ই-পেপার', PaperIcon],
                                ['/admin/ads', 'বিজ্ঞাপন', EyeIcon],
                            ] : [
                                ['/admin/posts/create', 'নতুন খবর', PlusIcon],
                                ['/admin/staff', 'রিপোর্টার', UsersIcon],
                                ['/admin/categories', 'ক্যাটাগরি', PaperIcon],
                                ['/admin/media', 'মিডিয়া', EyeIcon],
                            ]).map(([href, label, Icon]) => (
                                <Link key={href} href={href} className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5 hover:border-brand hover:text-brand">
                                    <Icon size={16} /> {label}
                                </Link>
                            ))}
                        </div>
                    </Card>
                </div>
            </div>
        </AdminLayout>
    );
}
