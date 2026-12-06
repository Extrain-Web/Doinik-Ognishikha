import { Fragment, useState } from 'react';
import { router } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';
import { Badge, Button, Card, DemoForm, Field, Input, PageHeader, Select, Toggle, num } from '../../Components/Admin/UI';
import { DragIcon, EditIcon, TrashIcon } from '../../Components/Admin/AdminIcons';
import { bn } from '../../utils';

export default function Categories({ categories }) {
    const [menu, setMenu] = useState(Object.fromEntries(categories.map((c) => [c.slug, c.menu])));
    const top = categories.filter((c) => !c.parent);
    const children = (label) => categories.filter((c) => c.parent === label);

    const Row = ({ c, sub = false }) => (
        <li className={`flex items-center gap-3 px-4 py-2.5 ${sub ? 'bg-slate-50/60 pl-12' : ''}`}>
            {!sub && <DragIcon size={16} className="shrink-0 cursor-grab text-slate-400" />}
            <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{sub && <span className="text-slate-400">└ </span>}{c.label}</p>
                <p className="text-xs text-slate-500">/category/{c.slug}</p>
            </div>
            <span className="hidden w-20 text-right text-sm text-slate-600 sm:block">{bn(c.posts)} খবর</span>
            <span className="hidden w-24 text-right text-sm font-semibold sm:block">{num(c.views)} ভিউ</span>
            {!sub && (
                <span className="flex items-center gap-2 text-xs text-slate-500">
                    মেনুতে <Toggle checked={!!menu[c.slug]} onChange={(v) => setMenu((m) => ({ ...m, [c.slug]: v }))} label="মেনুতে দেখাবে" />
                </span>
            )}
            <button className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-blue-600" aria-label="এডিট"><EditIcon size={16} /></button>
            <button onClick={() => confirm('ক্যাটাগরিটি মুছবেন?') && router.post('/admin/demo-save', {}, { preserveScroll: true })} className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600" aria-label="মুছুন"><TrashIcon size={16} /></button>
        </li>
    );

    return (
        <AdminLayout title="ক্যাটাগরি">
            <PageHeader title="ক্যাটাগরি" subtitle={`${bn(top.length)}টি মূল ক্যাটাগরি, ${bn(categories.length - top.length)}টি সাব-ক্যাটাগরি • টেনে ক্রম বদলানো যাবে`} />
            <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
                <Card bodyClass="p-0">
                    <ul className="divide-y divide-slate-100">
                        {top.map((c) => (
                            <Fragment key={c.slug}>
                                <Row c={c} />
                                {children(c.label).map((s) => <Row key={s.slug} c={s} sub />)}
                            </Fragment>
                        ))}
                    </ul>
                </Card>
                <Card title="নতুন ক্যাটাগরি">
                    <DemoForm className="space-y-4">
                        {(processing) => (
                            <>
                                <Field label="নাম"><Input placeholder="যেমন: কৃষি" /></Field>
                                <Field label="স্লাগ (URL)" hint="ইংরেজিতে, যেমন: agriculture"><Input placeholder="agriculture" /></Field>
                                <Field label="মূল ক্যাটাগরি">
                                    <Select><option value="">নেই (এটাই মূল)</option>{top.map((c) => <option key={c.slug}>{c.label}</option>)}</Select>
                                </Field>
                                <label className="flex items-center gap-2 text-sm"><input type="checkbox" defaultChecked className="h-4 w-4" /> হেডারের মেনুতে দেখাবে</label>
                                <Button className="w-full" disabled={processing}>যোগ করুন</Button>
                            </>
                        )}
                    </DemoForm>
                    <p className="mt-4 rounded-lg bg-slate-50 p-3 text-xs text-slate-500"><Badge tone="blue">টিপ</Badge> সারাদেশের ৮টি বিভাগ সাব-ক্যাটাগরি হিসেবে আছে, প্রতিটি খবরে জেলা বাছাই করা যায়।</p>
                </Card>
            </div>
        </AdminLayout>
    );
}
