import { useState } from 'react';
import { Link, router, usePage, usePoll } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';
import NewsCard from '../../Components/NewsCard';
import { Badge, Button, Card, Empty, Input, PageHeader, Pagination, Select, StatusBadge, num, STATUS } from '../../Components/Admin/UI';
import { EditIcon, EyeIcon, ImageIcon, PlusIcon, SearchIcon, TrashIcon } from '../../Components/Admin/AdminIcons';
import { bn } from '../../utils';

const icon = 'rounded-md p-1.5 text-slate-500 hover:bg-slate-100';

const PLACES = [['lead', 'লিড', 'হোমপেজের বড় হেডিং করুন'], ['breaking', 'ব্রেকিং', 'ব্রেকিং লাইনে দিন']];

export default function Posts({ posts, counts, filters, categories, reporters, demoCount }) {
    const { admin } = usePage().props;
    const isSuper = admin.role === 'super_admin';
    const isReporter = admin.role === 'reporter';
    const [q, setQ] = useState(filters.q);
    const [selected, setSelected] = useState([]);
    const [card, setCard] = useState(null);

    // Who is working on what stays up to date
    usePoll(20000, { only: ['posts'] });

    const rows = posts.data;
    const apply = (next) => {
        setSelected([]);
        const all = Object.fromEntries(Object.entries({ ...filters, q, ...next }).filter(([, v]) => v !== ''));
        router.get('/admin/posts', all, { preserveState: true, replace: true });
    };
    const allOnPage = rows.length > 0 && rows.every((p) => selected.includes(p.id));
    const toggle = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
    const bulk = (action) => {
        if (action === 'delete' && !confirm(`${bn(selected.length)}টি খবর মুছে ফেলবেন?`)) return;
        router.post('/admin/posts/bulk', { ids: selected, action }, { preserveScroll: true, onSuccess: () => setSelected([]) });
    };
    const remove = (p) => confirm(`"${p.title}" মুছে ফেলবেন?`) && router.delete(`/admin/posts/${p.id}`, { preserveScroll: true });
    const place = (p, where) => router.post(`/admin/posts/${p.id}/place`, { place: where, on: !p[where] }, { preserveScroll: true });
    const title = isReporter ? 'আমার খবর' : 'সব খবর';
    const filtered = filters.q || filters.category || filters.status || filters.reporter;

    return (
        <AdminLayout title={title}>
            <PageHeader title={title} subtitle={`${filtered ? 'পাওয়া গেছে' : 'মোট'} ${bn(posts.total)}টি খবর`}>
                <Button href="/admin/posts/create"><PlusIcon size={16} /> নতুন খবর</Button>
            </PageHeader>

            {demoCount > 0 && (
                <div className="mb-5 flex flex-wrap items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 px-5 py-3 text-sm text-amber-900">
                    <span className="flex-1">সাইট দেখানোর জন্য {bn(demoCount)}টি নমুনা খবর আছে। আসল খবর দেওয়া শুরু হলে এক ক্লিকে মুছে ফেলতে পারেন।</span>
                    <Button size="sm" variant="light" onClick={() => confirm(`${bn(demoCount)}টি নমুনা খবর মুছে ফেলবেন? আপনাদের নিজের লেখা খবর থাকবে।`) && router.delete('/admin/posts/demo')}>নমুনা খবর মুছুন</Button>
                </div>
            )}

            <Card bodyClass="p-0">
                <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 p-4">
                    <form onSubmit={(e) => { e.preventDefault(); apply({}); }} className="relative min-w-[200px] flex-1">
                        <SearchIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="শিরোনাম দিয়ে খুঁজুন" aria-label="খুঁজুন" className="pl-9" />
                    </form>
                    <Select value={filters.category} onChange={(e) => apply({ category: e.target.value })} className="w-auto max-w-[200px]" aria-label="ক্যাটাগরি">
                        <option value="">সব ক্যাটাগরি</option>
                        {categories.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                    </Select>
                    <Select value={filters.status} onChange={(e) => apply({ status: e.target.value })} className="w-auto" aria-label="অবস্থা">
                        <option value="">সব অবস্থা</option>
                        {Object.entries(STATUS).map(([k, [l]]) => <option key={k} value={k}>{l}</option>)}
                    </Select>
                    {reporters.length > 0 && (
                        <Select value={filters.reporter} onChange={(e) => apply({ reporter: e.target.value })} className="w-auto max-w-[200px]" aria-label="রিপোর্টার">
                            <option value="">সব রিপোর্টার</option>
                            {reporters.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                        </Select>
                    )}
                    {filtered && <Button variant="ghost" onClick={() => { setQ(''); apply({ q: '', category: '', status: '', reporter: '' }); }}>ফিল্টার সরান</Button>}
                </div>
                <div className="flex min-h-11 flex-wrap items-center gap-x-4 gap-y-2 border-b border-slate-100 px-4 py-2 text-xs text-slate-500">
                    {Object.keys(STATUS).map((k) => (counts[k] > 0 || k === 'published') && <span key={k}>{STATUS[k][0]}: <b className="text-slate-800">{bn(counts[k] ?? 0)}</b></span>)}
                    {selected.length > 0 && (
                        <span className="ml-auto flex items-center gap-2">
                            {bn(selected.length)}টি বাছাই করা
                            {isSuper && <Button size="sm" variant="light" onClick={() => bulk('publish')}>প্রকাশ করুন</Button>}
                            <Button size="sm" variant="light" className="text-rose-600" onClick={() => bulk('delete')}>মুছুন</Button>
                        </span>
                    )}
                </div>

                {rows.length === 0 ? (
                    <Empty>{filtered ? 'কোনো খবর পাওয়া যায়নি।' : 'এখনো কোনো খবর নেই। "নতুন খবর" থেকে শুরু করুন।'}</Empty>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-slate-50 text-left text-xs text-slate-500">
                                <tr>
                                    <th className="w-10 px-4 py-3"><input type="checkbox" checked={allOnPage} onChange={() => setSelected(allOnPage ? [] : rows.map((p) => p.id))} aria-label="সব বাছাই" className="h-4 w-4" /></th>
                                    <th className="px-2 font-semibold">খবর</th>
                                    <th className="px-3 font-semibold">ক্যাটাগরি</th>
                                    {!isReporter && <th className="px-3 font-semibold">লেখক</th>}
                                    <th className="px-3 font-semibold">অবস্থা</th>
                                    {isSuper && <th className="px-3 font-semibold">হোমপেজে</th>}
                                    <th className="px-3 text-right font-semibold">ভিউ</th>
                                    <th className="px-4 text-right font-semibold">কাজ</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {rows.map((p) => (
                                    <tr key={p.id} className={`hover:bg-slate-50 ${selected.includes(p.id) ? 'bg-blue-50/50' : ''}`}>
                                        <td className="px-4"><input type="checkbox" checked={selected.includes(p.id)} onChange={() => toggle(p.id)} aria-label={`বাছাই: ${p.title}`} className="h-4 w-4" /></td>
                                        <td className="px-2 py-3">
                                            <div className="flex items-center gap-3">
                                                <img src={p.image} alt="" className="h-12 w-[72px] shrink-0 rounded-md object-cover" loading="lazy" />
                                                <div className="min-w-[180px] max-w-[380px]">
                                                    <Link href={`/admin/posts/${p.id}/edit`} className="line-clamp-2 font-semibold text-slate-800 hover:text-brand">{p.title}</Link>
                                                    <p className="mt-0.5 text-xs text-slate-500">{p.time}{p.demo && ' • নমুনা'}</p>
                                                    {p.editing && <p className="mt-1 inline-block rounded bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900">ব্লক: {p.editing} কাজ করছেন</p>}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="whitespace-nowrap px-3 text-slate-600">{p.category}</td>
                                        {!isReporter && <td className="whitespace-nowrap px-3 text-slate-600">{p.author}</td>}
                                        <td className="space-y-1 px-3">
                                            <StatusBadge status={p.status} />
                                            {p.revision && <div><Badge tone={p.revision === 'pending' ? 'blue' : 'red'}>{p.revision === 'pending' ? 'এডিট অপেক্ষায়' : 'এডিট ফেরত'}</Badge></div>}
                                        </td>
                                        {isSuper && (
                                            <td className="whitespace-nowrap px-3">
                                                {p.live && PLACES.map(([k, l, hint]) => (
                                                    <button key={k} onClick={() => place(p, k)} title={p[k] ? `${l} থেকে সরান` : hint} aria-pressed={p[k]} className={`mr-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition ${p[k] ? 'border-brand bg-brand text-white' : 'border-slate-300 text-slate-500 hover:border-brand hover:text-brand'}`}>{l}</button>
                                                ))}
                                            </td>
                                        )}
                                        <td className="px-3 text-right font-semibold">{num(p.views)}</td>
                                        <td className="px-4">
                                            <div className="flex justify-end gap-1">
                                                <button onClick={() => setCard(p)} className={`${icon} hover:text-emerald-600`} title="নিউজ কার্ড" aria-label="নিউজ কার্ড"><ImageIcon size={16} /></button>
                                                <a href={p.url} target="_blank" rel="noopener" className={`${icon} hover:text-slate-900`} title="দেখুন" aria-label="দেখুন"><EyeIcon size={16} /></a>
                                                {p.editing && !isSuper
                                                    ? <span className="cursor-not-allowed p-1.5 text-slate-300" title={`${p.editing} কাজ করছেন`}><EditIcon size={16} /></span>
                                                    : <Link href={`/admin/posts/${p.id}/edit`} className={`${icon} hover:text-blue-600`} title="এডিট" aria-label="এডিট"><EditIcon size={16} /></Link>}
                                                {p.can_delete && (!p.editing || isSuper) && <button onClick={() => remove(p)} className={`${icon} hover:text-rose-600`} title="মুছুন" aria-label="মুছুন"><TrashIcon size={16} /></button>}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
                <Pagination data={posts} />
            </Card>
            {card && <NewsCard edit item={card} onClose={() => setCard(null)} />}
        </AdminLayout>
    );
}
