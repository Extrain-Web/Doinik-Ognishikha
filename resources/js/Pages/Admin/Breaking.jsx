import { useState } from 'react';
import { router } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';
import { Badge, Button, Card, DemoForm, Field, Input, PageHeader, Select, Toggle } from '../../Components/Admin/UI';
import { BoltIcon, DragIcon, TrashIcon } from '../../Components/Admin/AdminIcons';

export default function Breaking({ items: initial }) {
    const [items, setItems] = useState(initial);
    const live = items.filter((i) => i.active);
    const save = () => router.post('/admin/demo-save', {}, { preserveScroll: true });

    return (
        <AdminLayout title="ব্রেকিং নিউজ">
            <PageHeader title="ব্রেকিং নিউজ" subtitle="সাইটের উপরে লাল লাইনে স্ক্রল করে দেখাবে" />

            {/* Live preview */}
            <div className="mb-5 flex items-center overflow-hidden rounded-xl border border-slate-200 bg-white">
                <span className="flex shrink-0 items-center gap-1.5 self-stretch bg-brand px-4 py-2.5 text-sm font-bold text-white"><BoltIcon size={16} /> ব্রেকিং</span>
                <div className="min-w-0 flex-1 overflow-hidden whitespace-nowrap px-4 text-sm">
                    {live.length ? live.map((i) => i.text).join('  •  ') : <span className="text-slate-400">এখন কোনো ব্রেকিং নিউজ চালু নেই, লাইনটি সাইটে দেখাবে না।</span>}
                </div>
            </div>

            <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
                <Card title="ব্রেকিং তালিকা" bodyClass="p-0">
                    <ul className="divide-y divide-slate-100">
                        {items.map((item) => (
                            <li key={item.id} className="flex items-center gap-3 px-4 py-3">
                                <DragIcon size={16} className="shrink-0 cursor-grab text-slate-400" />
                                <div className="min-w-0 flex-1">
                                    <p className="line-clamp-1 text-sm font-medium">{item.text}</p>
                                    <p className="mt-0.5 text-xs text-slate-500">চলবে: {item.until}</p>
                                </div>
                                {item.active ? <Badge tone="red">লাইভ</Badge> : <Badge>বন্ধ</Badge>}
                                <Toggle checked={item.active} onChange={(v) => setItems((all) => all.map((x) => (x.id === item.id ? { ...x, active: v } : x)))} label="চালু/বন্ধ" />
                                <button onClick={() => setItems((all) => all.filter((x) => x.id !== item.id))} className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600" aria-label="মুছুন"><TrashIcon size={16} /></button>
                            </li>
                        ))}
                    </ul>
                    <div className="border-t border-slate-100 p-4 text-right"><Button onClick={save}>পরিবর্তন সেভ করুন</Button></div>
                </Card>

                <Card title="নতুন ব্রেকিং যোগ করুন">
                    <DemoForm className="space-y-4">
                        {(processing) => (
                            <>
                                <Field label="লেখা"><Input placeholder="সংক্ষেপে ব্রেকিং খবর" /></Field>
                                <Field label="লিংক (ঐচ্ছিক)" hint="কোনো খবরের সাথে যুক্ত করতে চাইলে"><Input placeholder="/news/1001" /></Field>
                                <Field label="কতক্ষণ চলবে">
                                    <Select defaultValue="today">
                                        <option value="1h">১ ঘণ্টা</option>
                                        <option value="6h">৬ ঘণ্টা</option>
                                        <option value="today">আজ রাত ১২টা পর্যন্ত</option>
                                        <option value="manual">নিজে বন্ধ না করা পর্যন্ত</option>
                                    </Select>
                                </Field>
                                <Button className="w-full" disabled={processing}>যোগ করুন</Button>
                            </>
                        )}
                    </DemoForm>
                </Card>
            </div>
        </AdminLayout>
    );
}
