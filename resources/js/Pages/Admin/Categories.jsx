import { Fragment, useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';
import { Badge, Button, Card, Field, Input, Modal, PageHeader, Select, num } from '../../Components/Admin/UI';
import { EditIcon, PlusIcon, TrashIcon } from '../../Components/Admin/AdminIcons';
import { bn } from '../../utils';

const MENU = { main: 'মূল মেনুতে', more: '"আরও" মেনুতে', none: 'মেনুতে নেই' };
const keep = { preserveScroll: true };

function CategoryForm({ category, top, onDone }) {
    const form = useForm({ label: category?.label ?? '', slug: category?.slug ?? '', parent_id: category?.parent_id ?? '', menu: category?.menu ?? 'main' });
    const { data: d, setData, errors: e } = form;
    const submit = (ev) => {
        ev.preventDefault();
        const options = { ...keep, onSuccess: () => (category ? onDone() : form.reset()) };
        if (category) form.put(`/admin/categories/${category.id}`, options);
        else form.post('/admin/categories', options);
    };
    return (
        <form onSubmit={submit} className="space-y-4">
            <Field label="নাম" error={e.label}><Input value={d.label} onChange={(ev) => setData('label', ev.target.value)} placeholder="যেমন: কৃষি" /></Field>
            <Field label="স্লাগ (URL)" error={e.slug} hint={category ? 'বদলালে এই ক্যাটাগরির আগের লিংক আর কাজ করবে না' : 'ইংরেজিতে, যেমন: agriculture'}><Input value={d.slug} onChange={(ev) => setData('slug', ev.target.value.toLowerCase().replace(/\s+/g, '-'))} placeholder="agriculture" /></Field>
            {!category?.children?.length && (
                <Field label="কোনটার ভেতরে থাকবে" error={e.parent_id}>
                    <Select value={d.parent_id ?? ''} onChange={(ev) => setData('parent_id', ev.target.value)}>
                        <option value="">কোনোটার না (এটাই মূল)</option>
                        {top.filter((c) => c.id !== category?.id).map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                    </Select>
                </Field>
            )}
            {!d.parent_id && <Field label="হেডারের মেনু"><Select value={d.menu} onChange={(ev) => setData('menu', ev.target.value)}>{Object.entries(MENU).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</Select></Field>}
            <Button className="w-full" disabled={form.processing}>{category ? 'সেভ করুন' : <><PlusIcon size={16} /> যোগ করুন</>}</Button>
        </form>
    );
}

function Row({ c, list, index, sub = false, onEdit }) {
    const move = (by) => {
        const ids = list.map((x) => x.id);
        [ids[index], ids[index + by]] = [ids[index + by], ids[index]];
        router.post('/admin/categories/order', { ids }, keep);
    };
    const arrow = 'grid h-5 w-6 place-items-center rounded text-[10px] text-slate-500 hover:bg-slate-200 disabled:opacity-25';
    return (
        <li className={`flex items-center gap-3 px-4 py-2 ${sub ? 'bg-slate-50/60 pl-10' : ''}`}>
            <span className="flex flex-col">
                <button onClick={() => move(-1)} disabled={index === 0} className={arrow} aria-label={`${c.label} উপরে`}>▲</button>
                <button onClick={() => move(1)} disabled={index === list.length - 1} className={arrow} aria-label={`${c.label} নিচে`}>▼</button>
            </span>
            <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{c.label}</p>
                <a href={`/category/${c.slug}`} target="_blank" rel="noopener" className="text-xs text-slate-500 hover:text-brand">/category/{c.slug}</a>
            </div>
            <span className="hidden w-20 text-right text-sm text-slate-600 sm:block">{bn(c.posts)} খবর</span>
            <span className="hidden w-24 text-right text-sm font-semibold sm:block">{num(c.views)} ভিউ</span>
            <span className="hidden w-28 text-right md:block">{!sub && <Badge tone={c.menu === 'none' ? 'slate' : 'green'}>{MENU[c.menu]}</Badge>}</span>
            <button onClick={() => onEdit(c)} className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-blue-600" aria-label={`${c.label} এডিট`}><EditIcon size={16} /></button>
            <button onClick={() => confirm(`"${c.label}" মুছবেন?`) && router.delete(`/admin/categories/${c.id}`, keep)} className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600" aria-label={`${c.label} মুছুন`}><TrashIcon size={16} /></button>
        </li>
    );
}

export default function Categories({ categories: top }) {
    const [editing, setEditing] = useState(null);
    const subs = top.reduce((n, c) => n + c.children.length, 0);
    return (
        <AdminLayout title="ক্যাটাগরি">
            <PageHeader title="ক্যাটাগরি" subtitle={`${bn(top.length)}টি মূল ক্যাটাগরি, ${bn(subs)}টি সাব-ক্যাটাগরি • এই ক্রমেই সাইটের মেনুতে দেখায়`} />
            <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
                <Card bodyClass="p-0">
                    <ul className="divide-y divide-slate-100">
                        {top.map((c, i) => (
                            <Fragment key={c.id}>
                                <Row c={c} list={top} index={i} onEdit={setEditing} />
                                {c.children.map((s, n) => <Row key={s.id} c={s} list={c.children} index={n} sub onEdit={setEditing} />)}
                            </Fragment>
                        ))}
                    </ul>
                </Card>
                <Card title="নতুন ক্যাটাগরি" className="self-start"><CategoryForm top={top} /></Card>
            </div>
            {editing && <Modal title={`${editing.label}: এডিট`} onClose={() => setEditing(null)}><CategoryForm category={editing} top={top} onDone={() => setEditing(null)} /></Modal>}
        </AdminLayout>
    );
}
