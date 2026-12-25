import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';
import ImageField from '../../Components/Admin/ImageField';
import { Badge, Button, Card, Field, Input, Modal, PageHeader, Select, Textarea, Toggle } from '../../Components/Admin/UI';
import { EditIcon, MegaphoneIcon } from '../../Components/Admin/AdminIcons';
import { bn } from '../../utils';

const TYPES = { image: 'একটা ছবি', rotate: 'ঘোরানো ছবি', code: 'অ্যাড কোড' };
const EMPTY = { hide: 'জায়গা লুকাবে', house: '"বিজ্ঞাপন দিন" দেখাবে' };

function Editor({ slot, onClose }) {
    const form = useForm({
        type: slot.type ?? 'image', images: slot.images, url: slot.url, code: slot.code, seconds: slot.seconds || 3, empty: slot.empty, from: slot.from, to: slot.to,
    });
    const { data: d, setData, errors: e } = form;
    const shown = d.type === 'rotate' ? d.images : d.images.slice(0, 1);
    const put = (i, url) => setData('images', url ? (i < d.images.length ? d.images.map((x, n) => (n === i ? url : x)) : [...d.images, url]) : d.images.filter((_, n) => n !== i));
    const imageError = Object.entries(e).find(([k]) => k.startsWith('images'))?.[1];

    return (
        <Modal title={`${slot.label} (${slot.size})`} onClose={onClose}>
            <form className="space-y-5" onSubmit={(ev) => { ev.preventDefault(); form.put(`/admin/ads/${slot.key}`, { preserveScroll: true, onSuccess: onClose }); }}>
                <Field as="div" label="বিজ্ঞাপনের ধরন">
                    <div className="grid grid-cols-3 gap-2">
                        {Object.entries(TYPES).map(([k, l]) => (
                            <button type="button" key={k} aria-pressed={d.type === k} onClick={() => setData('type', k)} className={`rounded-lg border-2 py-2 text-sm font-semibold ${d.type === k ? 'border-brand text-brand' : 'border-slate-200 text-slate-600'}`}>{l}</button>
                        ))}
                    </div>
                </Field>
                {d.type === 'code' ? (
                    <Field label="অ্যাড কোড" error={e.code} hint="Google AdSense বা অন্য নেটওয়ার্কের কোড। শুধু বিশ্বস্ত জায়গার কোড দিন, এটা সরাসরি সাইটে চলে।">
                        <Textarea rows={7} value={d.code} onChange={(ev) => setData('code', ev.target.value)} className="font-mono text-xs" placeholder={'<script async src="https://pagead2.googlesyndication.com/..."></script>'} />
                    </Field>
                ) : (
                    <>
                        <Field as="div" label={d.type === 'rotate' ? 'ছবিগুলো (কমপক্ষে দুইটা)' : 'ছবি'} hint={`সাইজ ${slot.size} পিক্সেল, বা তার দ্বিগুণ হলে পরিষ্কার দেখায়`} error={imageError}>
                            <div className={`grid gap-3 ${d.type === 'rotate' ? 'sm:grid-cols-2' : ''}`}>
                                {[...shown, ...(d.type === 'rotate' ? shown.length < 10 : !shown.length) ? [''] : []].map((url, i) => (
                                    <ImageField key={`${i}${url}`} value={url} onChange={(v) => put(i, v)} box="h-36" fit="object-contain" />
                                ))}
                            </div>
                        </Field>
                        {d.type === 'rotate' && <Field label="কত সেকেন্ড পরপর বদলাবে" error={e.seconds}><Input type="number" min="1" max="60" value={d.seconds} onChange={(ev) => setData('seconds', ev.target.value)} className="w-28" /></Field>}
                        <Field label="ক্লিক করলে কোথায় যাবে (ঐচ্ছিক)" error={e.url} hint=":site আর :page লিখলে সেখানে পত্রিকার নাম আর পেজের লিংক বসে যায়"><Input value={d.url} onChange={(ev) => setData('url', ev.target.value)} placeholder="https://..." /></Field>
                    </>
                )}
                <div className="grid gap-4 sm:grid-cols-3">
                    <Field label="শুরু (ঐচ্ছিক)" error={e.from}><Input type="date" value={d.from} onChange={(ev) => setData('from', ev.target.value)} /></Field>
                    <Field label="শেষ (ঐচ্ছিক)" error={e.to}><Input type="date" value={d.to} onChange={(ev) => setData('to', ev.target.value)} /></Field>
                    <Field label="বিজ্ঞাপন না থাকলে"><Select value={d.empty} onChange={(ev) => setData('empty', ev.target.value)}>{Object.entries(EMPTY).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</Select></Field>
                </div>
                <div className="flex justify-end gap-2"><Button type="button" variant="light" onClick={onClose}>বাতিল</Button><Button disabled={form.processing}>সেভ করুন</Button></div>
            </form>
        </Modal>
    );
}

export default function Ads({ slots }) {
    const [editing, setEditing] = useState(null);
    const groups = [...new Set(slots.map((s) => s.page))];
    const on = slots.filter((s) => s.active).length;
    const dates = (s) => (s.from || s.to ? ` • ${bn(s.from || '...')} থেকে ${bn(s.to || '...')}` : '');

    return (
        <AdminLayout title="বিজ্ঞাপন">
            <PageHeader title="বিজ্ঞাপন" subtitle={`${bn(slots.length)}টি জায়গা • ${bn(on)}টিতে এখন বিজ্ঞাপন চলছে`} />
            {groups.map((g) => (
                <Card key={g} className="mb-5" title={g} bodyClass="p-0">
                    <ul className="divide-y divide-slate-100">
                        {slots.filter((s) => s.page === g).map((s) => (
                            <li key={s.key} className="flex flex-wrap items-center gap-4 px-5 py-3">
                                <div className="grid h-14 w-24 shrink-0 place-items-center overflow-hidden rounded-md border border-slate-200 bg-slate-50 text-slate-400">
                                    {s.images[0] ? <img src={s.images[0]} alt="" className="h-full w-full object-contain" /> : <MegaphoneIcon size={18} />}
                                </div>
                                <div className="min-w-[180px] flex-1">
                                    <p className="font-semibold">{s.label}</p>
                                    <p className="text-xs text-slate-500">{s.size} • {s.type ? TYPES[s.type] : 'কোনো বিজ্ঞাপন নেই'}{s.images.length > 1 && ` (${bn(s.images.length)}টি)`}{dates(s)} • খালি থাকলে: {EMPTY[s.empty]}</p>
                                </div>
                                {s.active ? <Badge tone="green">চলছে</Badge> : s.on ? <Badge tone="amber">তারিখের বাইরে</Badge> : <Badge>বন্ধ</Badge>}
                                <Toggle checked={s.on} onChange={(v) => router.put(`/admin/ads/${s.key}/active`, { active: v }, { preserveScroll: true })} label={`${s.label} চালু/বন্ধ`} />
                                <Button size="sm" variant="light" onClick={() => setEditing(s)}><EditIcon size={14} /> এডিট</Button>
                            </li>
                        ))}
                    </ul>
                </Card>
            ))}
            {editing && <Editor slot={editing} onClose={() => setEditing(null)} />}
        </AdminLayout>
    );
}
