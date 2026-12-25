import { useState } from 'react';
import { router } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';
import { Button, Card, Input, PageHeader } from '../../Components/Admin/UI';
import { CloseIcon, PlusIcon } from '../../Components/Admin/AdminIcons';
import { bn } from '../../utils';

export default function Tags({ trending: initial, tags }) {
    const [trending, setTrending] = useState(initial);
    const [text, setText] = useState('');
    const add = (t) => {
        const v = t.trim();
        if (v && !trending.includes(v)) setTrending((x) => [...x, v]);
        setText('');
    };

    return (
        <AdminLayout title="ট্যাগ ও ট্রেন্ডিং">
            <PageHeader title="ট্যাগ ও ট্রেন্ডিং" subtitle="হোমপেজের উপরের ট্রেন্ডিং বার, আর খবরের ট্যাগ" />

            <Card title="হোমপেজের ট্রেন্ডিং" action={<Button size="sm" onClick={() => router.put('/admin/tags', { trending }, { preserveScroll: true })}>সেভ করুন</Button>}>
                <div className="mb-4 flex flex-wrap gap-2">
                    <span className="rounded-full bg-brand px-4 py-1.5 text-sm text-white">ট্রেন্ডিং</span>
                    {trending.map((t) => (
                        <span key={t} className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 py-1.5 pl-4 pr-2 text-sm">
                            {t}
                            <button onClick={() => setTrending((x) => x.filter((y) => y !== t))} className="rounded-full p-0.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600" aria-label={`${t} সরান`}><CloseIcon size={14} /></button>
                        </span>
                    ))}
                </div>
                <form onSubmit={(e) => { e.preventDefault(); add(text); }} className="flex max-w-md gap-2">
                    <Input value={text} onChange={(e) => setText(e.target.value)} placeholder="নতুন ট্রেন্ডিং শব্দ" />
                    <Button variant="dark"><PlusIcon size={16} /> যোগ</Button>
                </form>
                <p className="mt-2 text-xs text-slate-500">প্রতিটি শব্দে ক্লিক করলে সাইটে সেই শব্দের খবর খুঁজে দেখায়। নিচের ট্যাগ থেকেও যোগ করা যায়।</p>
            </Card>

            <Card className="mt-5" title="বেশি ব্যবহার হওয়া ট্যাগ" action={<span className="text-xs text-slate-500">কোন ট্যাগে কতটি খবর</span>}>
                <div className="flex flex-wrap gap-2">
                    {tags.map((t) => (
                        <button
                            key={t.name}
                            onClick={() => add(t.name)}
                            title="ট্রেন্ডিংয়ে যোগ করুন"
                            className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm transition ${trending.includes(t.name) ? 'border-brand/40 bg-red-50 text-brand' : 'border-slate-200 hover:border-slate-400'}`}
                        >
                            #{t.name} <span className="rounded bg-slate-100 px-1.5 text-xs text-slate-600">{bn(t.posts)}</span>
                        </button>
                    ))}
                </div>
            </Card>
        </AdminLayout>
    );
}
