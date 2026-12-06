import { useState } from 'react';
import { Link, router } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';
import { Button, Card, Empty, Input, PageHeader, Select, StatusBadge, num, STATUS } from '../../Components/Admin/UI';
import { EditIcon, EyeIcon, PlusIcon, SearchIcon, TrashIcon } from '../../Components/Admin/AdminIcons';
import { bn } from '../../utils';

const PER_PAGE = 15;

export default function Posts({ posts, filters, categories }) {
    const [q, setQ] = useState(filters.q);
    const [page, setPage] = useState(1);
    const [selected, setSelected] = useState([]);

    const apply = (next) => router.get('/admin/posts', { ...filters, q, ...next }, { preserveState: true, replace: true });
    const pages = Math.max(1, Math.ceil(posts.length / PER_PAGE));
    const rows = posts.slice((page - 1) * PER_PAGE, page * PER_PAGE);
    const allOnPage = rows.length > 0 && rows.every((p) => selected.includes(p.id));
    const toggle = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

    const counts = Object.keys(STATUS).map((k) => [k, posts.filter((p) => p.status === k).length]);

    return (
        <AdminLayout title="সব খবর">
            <PageHeader title="সব খবর" subtitle={`মোট ${bn(posts.length)}টি খবর`}>
                <Button href="/admin/posts/create"><PlusIcon size={16} /> নতুন খবর</Button>
            </PageHeader>

            <Card bodyClass="p-0">
                {/* Filters */}
                <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 p-4">
                    <form onSubmit={(e) => { e.preventDefault(); apply({}); }} className="relative min-w-[220px] flex-1">
                        <SearchIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="শিরোনাম দিয়ে খুঁজুন" className="pl-9" />
                    </form>
                    <Select value={filters.category} onChange={(e) => apply({ category: e.target.value })} className="w-auto" aria-label="ক্যাটাগরি">
                        <option value="">সব ক্যাটাগরি</option>
                        {categories.map((c) => <option key={c}>{c}</option>)}
                    </Select>
                    <Select value={filters.status} onChange={(e) => apply({ status: e.target.value })} className="w-auto" aria-label="অবস্থা">
                        <option value="">সব অবস্থা</option>
                        {Object.entries(STATUS).map(([k, [l]]) => <option key={k} value={k}>{l}</option>)}
                    </Select>
                    {(filters.q || filters.category || filters.status) && (
                        <Button variant="ghost" onClick={() => { setQ(''); router.get('/admin/posts'); }}>মুছুন</Button>
                    )}
                </div>
                <div className="flex flex-wrap gap-4 border-b border-slate-100 px-4 py-2 text-xs text-slate-500">
                    {counts.map(([k, n]) => <span key={k}>{STATUS[k][0]}: <b className="text-slate-800">{bn(n)}</b></span>)}
                    {selected.length > 0 && (
                        <span className="ml-auto flex items-center gap-2">
                            {bn(selected.length)}টি বাছাই করা
                            <Button size="sm" variant="light" onClick={() => router.post('/admin/demo-save', {}, { preserveScroll: true })}>প্রকাশ করুন</Button>
                            <Button size="sm" variant="light" className="text-rose-600" onClick={() => router.post('/admin/demo-save', {}, { preserveScroll: true })}>মুছুন</Button>
                        </span>
                    )}
                </div>

                {rows.length === 0 ? (
                    <Empty>কোনো খবর পাওয়া যায়নি।</Empty>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-slate-50 text-left text-xs text-slate-500">
                                <tr>
                                    <th className="w-10 px-4 py-3">
                                        <input type="checkbox" checked={allOnPage} onChange={() => setSelected(allOnPage ? [] : rows.map((p) => p.id))} aria-label="সব বাছাই" className="h-4 w-4" />
                                    </th>
                                    <th className="px-2 font-semibold">খবর</th>
                                    <th className="px-3 font-semibold">ক্যাটাগরি</th>
                                    <th className="px-3 font-semibold">লেখক</th>
                                    <th className="px-3 font-semibold">অবস্থা</th>
                                    <th className="px-3 text-right font-semibold">ভিউ</th>
                                    <th className="px-4 text-right font-semibold">কাজ</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {rows.map((p) => (
                                    <tr key={p.id} className={`hover:bg-slate-50 ${selected.includes(p.id) ? 'bg-blue-50/50' : ''}`}>
                                        <td className="px-4"><input type="checkbox" checked={selected.includes(p.id)} onChange={() => toggle(p.id)} aria-label="বাছাই" className="h-4 w-4" /></td>
                                        <td className="px-2 py-3">
                                            <div className="flex items-center gap-3">
                                                <img src={p.image} alt="" className="h-12 w-[72px] shrink-0 rounded-md object-cover" loading="lazy" />
                                                <div className="min-w-0 max-w-[380px]">
                                                    <Link href={`/admin/posts/${p.id}/edit`} className="line-clamp-2 font-semibold text-slate-800 hover:text-brand">{p.title}</Link>
                                                    <p className="mt-0.5 text-xs text-slate-500">{p.time}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="whitespace-nowrap px-3 text-slate-600">{p.category}</td>
                                        <td className="whitespace-nowrap px-3 text-slate-600">{p.author}</td>
                                        <td className="px-3"><StatusBadge status={p.status} /></td>
                                        <td className="px-3 text-right font-semibold">{num(p.views)}</td>
                                        <td className="px-4">
                                            <div className="flex justify-end gap-1">
                                                <a href={p.url} target="_blank" rel="noopener" className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900" title="সাইটে দেখুন"><EyeIcon size={16} /></a>
                                                <Link href={`/admin/posts/${p.id}/edit`} className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-blue-600" title="এডিট"><EditIcon size={16} /></Link>
                                                <button onClick={() => confirm('খবরটি মুছে ফেলবেন?') && router.post('/admin/demo-save', {}, { preserveScroll: true })} className="rounded-md p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600" title="মুছুন"><TrashIcon size={16} /></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {pages > 1 && (
                    <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-sm">
                        <span className="text-slate-500">{bn((page - 1) * PER_PAGE + 1)}–{bn(Math.min(page * PER_PAGE, posts.length))} / {bn(posts.length)}</span>
                        <div className="flex gap-1">
                            {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                                <button key={n} onClick={() => setPage(n)} className={`h-8 min-w-8 rounded-md px-2 font-semibold ${n === page ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>{bn(n)}</button>
                            ))}
                        </div>
                    </div>
                )}
            </Card>
        </AdminLayout>
    );
}
