import { Link, router, useForm } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';
import { Badge, Button, Card, Empty, Field, Input, PageHeader, Select, Toggle } from '../../Components/Admin/UI';
import { BoltIcon, TrashIcon } from '../../Components/Admin/AdminIcons';

const keep = { preserveScroll: true };

export default function Breaking({ items, posts }) {
    const form = useForm({ text: '', url: '', for: 'today' });
    const live = (i) => i.active && !i.ended;
    const line = [...items.filter(live).map((i) => i.text), ...posts.map((p) => p.title)];

    return (
        <AdminLayout title="ব্রেকিং নিউজ">
            <PageHeader title="ব্রেকিং নিউজ" subtitle="সাইটের উপরে লাল লাইনে স্ক্রল করে দেখায়" />
            <div className="mb-5 flex items-center overflow-hidden rounded-xl border border-slate-200 bg-white">
                <span className="flex shrink-0 items-center gap-1.5 self-stretch bg-brand px-4 py-2.5 text-sm font-bold text-white"><BoltIcon size={16} /> এখন চলছে</span>
                <div className="min-w-0 flex-1 truncate px-4 text-sm">{line.length ? line.join('  •  ') : <span className="text-slate-500">কোনো ব্রেকিং নিউজ চালু নেই, তাই লাইনটি সাইটে দেখাচ্ছে না।</span>}</div>
            </div>

            <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
                <div className="space-y-5">
                    <Card title="ব্রেকিং তালিকা" bodyClass="p-0">
                        {items.length === 0 && <Empty>এখনো কিছু যোগ করা হয়নি।</Empty>}
                        <ul className="divide-y divide-slate-100">
                            {items.map((item) => (
                                <li key={item.id} className="flex items-center gap-3 px-5 py-3">
                                    <div className="min-w-0 flex-1">
                                        <p className="text-sm font-medium">{item.text}</p>
                                        <p className="mt-0.5 text-xs text-slate-500">{item.ended ? 'সময় শেষ: ' : 'চলবে: '}{item.until}</p>
                                    </div>
                                    {live(item) ? <Badge tone="red">লাইভ</Badge> : <Badge>{item.ended ? 'শেষ' : 'বন্ধ'}</Badge>}
                                    <Toggle checked={live(item)} onChange={(v) => router.put(`/admin/breaking/${item.id}`, { active: v }, keep)} label="চালু/বন্ধ" />
                                    <button onClick={() => confirm('মুছে ফেলবেন?') && router.delete(`/admin/breaking/${item.id}`, keep)} className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600" aria-label="মুছুন"><TrashIcon size={16} /></button>
                                </li>
                            ))}
                        </ul>
                    </Card>
                    {posts.length > 0 && (
                        <Card title="খবর থেকে আসা" action={<span className="text-xs text-slate-500">প্রকাশের পর ২৪ ঘণ্টা চলে</span>} bodyClass="p-0">
                            <ul className="divide-y divide-slate-100">
                                {posts.map((p) => <li key={p.id} className="px-5 py-3 text-sm"><Link href={`/admin/posts/${p.id}/edit`} className="font-medium hover:text-brand">{p.title}</Link></li>)}
                            </ul>
                        </Card>
                    )}
                </div>

                <Card title="নতুন ব্রেকিং যোগ করুন" className="self-start">
                    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); form.post('/admin/breaking', { ...keep, onSuccess: () => form.reset() }); }}>
                        <Field label="লেখা" error={form.errors.text}><Input value={form.data.text} onChange={(e) => form.setData('text', e.target.value)} placeholder="সংক্ষেপে ব্রেকিং খবর" maxLength={300} /></Field>
                        <Field label="লিংক (ঐচ্ছিক)" hint="কোনো খবরের সাথে যুক্ত করতে চাইলে" error={form.errors.url}><Input value={form.data.url} onChange={(e) => form.setData('url', e.target.value)} placeholder="/news/1001" /></Field>
                        <Field label="কতক্ষণ চলবে">
                            <Select value={form.data.for} onChange={(e) => form.setData('for', e.target.value)}>
                                <option value="1h">১ ঘণ্টা</option>
                                <option value="6h">৬ ঘণ্টা</option>
                                <option value="today">আজ রাত ১২টা পর্যন্ত</option>
                                <option value="manual">নিজে বন্ধ না করা পর্যন্ত</option>
                            </Select>
                        </Field>
                        <Button className="w-full" disabled={form.processing}>যোগ করুন</Button>
                    </form>
                </Card>
            </div>
        </AdminLayout>
    );
}
