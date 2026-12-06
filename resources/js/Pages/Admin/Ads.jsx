import { useState } from 'react';
import { router } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';
import { Badge, Button, Card, DemoForm, Field, Input, PageHeader, Select, Textarea, Toggle } from '../../Components/Admin/UI';
import { CloseIcon, EditIcon, MegaphoneIcon, UploadIcon } from '../../Components/Admin/AdminIcons';
import { bn } from '../../utils';

const TYPES = { image: 'ছবি', rotate: 'ঘোরানো ছবি', code: 'অ্যাড কোড' };
const EMPTY = { hide: 'জায়গা লুকাবে', house: '"বিজ্ঞাপন দিন" দেখাবে' };

function Editor({ slot, onClose }) {
    const [type, setType] = useState(slot.type ?? 'image');
    return (
        <div className="fixed inset-0 z-50 flex justify-end">
            <div className="absolute inset-0 bg-slate-900/40" onClick={onClose} />
            <div className="relative flex h-full w-full max-w-lg flex-col bg-white shadow-2xl animate-[fade_.2s_ease]">
                <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                    <div>
                        <h2 className="font-bold">{slot.label}</h2>
                        <p className="text-xs text-slate-500">সাইজ {slot.size} • {slot.page}</p>
                    </div>
                    <button onClick={onClose} className="rounded-lg p-1.5 hover:bg-slate-100" aria-label="বন্ধ"><CloseIcon /></button>
                </div>
                <DemoForm className="flex-1 space-y-5 overflow-y-auto p-5">
                    {(processing) => (
                        <>
                            <Field label="অ্যাডের ধরন">
                                <div className="grid grid-cols-3 gap-2">
                                    {Object.entries(TYPES).map(([k, l]) => (
                                        <button type="button" key={k} onClick={() => setType(k)} className={`rounded-lg border-2 py-2 text-sm font-semibold ${type === k ? 'border-brand text-brand' : 'border-slate-200 text-slate-600'}`}>{l}</button>
                                    ))}
                                </div>
                            </Field>
                            {type === 'code' ? (
                                <Field label="অ্যাড কোড" hint="Google AdSense বা অন্য যেকোনো নেটওয়ার্কের কোড পেস্ট করুন">
                                    <Textarea rows={7} className="font-mono text-xs" placeholder={'<script async src="https://pagead2.googlesyndication.com/..."></script>'} />
                                </Field>
                            ) : (
                                <>
                                    <Field label={type === 'rotate' ? 'ছবিগুলো (একাধিক)' : 'ছবি'} hint={`প্রস্তাবিত সাইজ ${slot.size} পিক্সেল (বা তার দ্বিগুণ)`}>
                                        <label className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed border-slate-300 py-6 text-sm text-slate-500 hover:border-brand">
                                            {slot.preview ? <img src={slot.preview} alt="" className="max-h-40 rounded" /> : <UploadIcon size={22} />}
                                            ছবি বাছাই করুন
                                            <input type="file" accept="image/*" multiple={type === 'rotate'} className="sr-only" />
                                        </label>
                                    </Field>
                                    {type === 'rotate' && <Field label="কত সেকেন্ড পরপর বদলাবে"><Input type="number" min="1" defaultValue="3" /></Field>}
                                    <Field label="ক্লিক করলে কোথায় যাবে" hint=":site আর :page লিখলে সেখানে পত্রিকার নাম আর পেজের লিংক বসে যায়">
                                        <Input defaultValue={slot.url} placeholder="https://..." />
                                    </Field>
                                </>
                            )}
                            <Field label="অ্যাড না থাকলে">
                                <Select defaultValue={slot.empty}>{Object.entries(EMPTY).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</Select>
                            </Field>
                            <div className="grid grid-cols-2 gap-3">
                                <Field label="শুরু"><Input type="date" /></Field>
                                <Field label="শেষ"><Input type="date" /></Field>
                            </div>
                            <Button className="w-full" disabled={processing}>সেভ করুন</Button>
                        </>
                    )}
                </DemoForm>
            </div>
        </div>
    );
}

export default function Ads({ slots }) {
    const [active, setActive] = useState(Object.fromEntries(slots.map((s) => [s.key, s.active])));
    const [editing, setEditing] = useState(null);
    const groups = [...new Set(slots.map((s) => s.page))];
    const on = Object.values(active).filter(Boolean).length;

    return (
        <AdminLayout title="বিজ্ঞাপন">
            <PageHeader title="বিজ্ঞাপন" subtitle={`${bn(slots.length)}টি জায়গা • ${bn(on)}টিতে অ্যাড চালু`} />

            <div className="mb-5 grid gap-3 sm:grid-cols-3">
                {[['চালু', on, 'green'], ['খালি', slots.length - on, 'slate'], ['মোট জায়গা', slots.length, 'blue']].map(([l, n, t]) => (
                    <div key={l} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
                        <span className="grid h-10 w-10 place-items-center rounded-lg bg-slate-100 text-slate-600"><MegaphoneIcon size={18} /></span>
                        <div><p className="text-sm text-slate-500">{l}</p><p className="text-xl font-bold">{bn(n)}</p></div>
                        <span className="ml-auto"><Badge tone={t}>{l}</Badge></span>
                    </div>
                ))}
            </div>

            {groups.map((g) => (
                <Card key={g} className="mb-5" title={g} bodyClass="p-0">
                    <ul className="divide-y divide-slate-100">
                        {slots.filter((s) => s.page === g).map((s) => (
                            <li key={s.key} className="flex flex-wrap items-center gap-4 px-5 py-3">
                                <div className="grid h-14 w-24 shrink-0 place-items-center overflow-hidden rounded-md border border-slate-200 bg-slate-50">
                                    {s.preview ? <img src={s.preview} alt="" className="h-full w-full object-cover" /> : <span className="text-[11px] text-slate-400">{s.size}</span>}
                                </div>
                                <div className="min-w-[180px] flex-1">
                                    <p className="font-semibold">{s.label}</p>
                                    <p className="text-xs text-slate-500">
                                        {s.size} • {s.type ? TYPES[s.type] : 'কোনো অ্যাড নেই'} • খালি থাকলে: {EMPTY[s.empty]}
                                    </p>
                                </div>
                                {active[s.key] ? <Badge tone="green">চালু</Badge> : <Badge>বন্ধ</Badge>}
                                <Toggle checked={active[s.key]} onChange={(v) => { setActive((a) => ({ ...a, [s.key]: v })); router.post('/admin/demo-save', {}, { preserveScroll: true, preserveState: true }); }} label="চালু/বন্ধ" />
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
