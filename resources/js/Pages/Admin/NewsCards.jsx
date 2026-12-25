import { useState } from 'react';
import { router } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';
import { CardStudio } from '../../Components/NewsCard';
import { Button, Card, Empty, Input, PageHeader, Pagination } from '../../Components/Admin/UI';
import { SearchIcon } from '../../Components/Admin/AdminIcons';

/** Pick a story, pick a design, download the picture. */
export default function NewsCards({ posts, q }) {
    const [item, setItem] = useState(posts.data[0] ?? null);
    const [text, setText] = useState(q);
    const search = (value) => router.get('/admin/news-cards', value ? { q: value } : {}, { preserveState: true, preserveScroll: true, replace: true });

    return (
        <AdminLayout title="নিউজ কার্ড">
            <PageHeader title="নিউজ কার্ড" subtitle="খবর বাছুন, টেমপ্লেট বাছুন, তারপর ডাউনলোড করুন" />

            <Card title="১. খবর বাছুন" bodyClass="p-0" className="mb-5">
                <form onSubmit={(e) => { e.preventDefault(); search(text.trim()); }} className="flex gap-2 border-b border-slate-100 p-4">
                    <div className="relative flex-1">
                        <SearchIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <Input value={text} onChange={(e) => setText(e.target.value)} placeholder="শিরোনাম দিয়ে খুঁজুন" aria-label="খুঁজুন" className="pl-9" />
                    </div>
                    <Button variant="light">খুঁজুন</Button>
                    {q && <Button type="button" variant="ghost" onClick={() => { setText(''); search(''); }}>সব দেখুন</Button>}
                </form>
                {posts.data.length === 0 ? (
                    <Empty>{q ? 'কোনো খবর পাওয়া যায়নি।' : 'এখনো কোনো খবর নেই।'}</Empty>
                ) : (
                    <div className="grid gap-2 p-4 sm:grid-cols-2 xl:grid-cols-4">
                        {posts.data.map((p) => (
                            <button key={p.id} type="button" onClick={() => setItem(p)} aria-pressed={p.id === item?.id} className={`flex items-center gap-3 rounded-lg border p-2 text-left ${p.id === item?.id ? 'border-brand bg-brand/5 ring-1 ring-brand' : 'border-slate-200 hover:border-slate-400'}`}>
                                <img src={p.image} alt="" loading="lazy" className="h-12 w-16 shrink-0 rounded object-cover" />
                                <span className="line-clamp-2 text-sm font-semibold text-slate-800">{p.title}</span>
                            </button>
                        ))}
                    </div>
                )}
                <Pagination data={posts} />
            </Card>

            {item && (
                <Card title="২. টেমপ্লেট বাছুন ও ডাউনলোড করুন" bodyClass="p-0">
                    <CardStudio key={item.id} item={item} edit />
                </Card>
            )}
        </AdminLayout>
    );
}
