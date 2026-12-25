import { useState } from 'react';
import { useForm } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';
import { Button, Card, Field, Input, PageHeader, Textarea } from '../../Components/Admin/UI';
import { EyeIcon, FileIcon, PlusIcon } from '../../Components/Admin/AdminIcons';
import { bn } from '../../utils';

function PageForm({ page }) {
    const form = useForm({ title: page.title, intro: page.intro ?? '', sections: page.sections });
    const { data: d, setData, errors: e } = form;
    const change = (i, key, value) => setData('sections', d.sections.map((s, n) => (n === i ? { ...s, [key]: value } : s)));
    const move = (i, by) => {
        const list = [...d.sections];
        [list[i], list[i + by]] = [list[i + by], list[i]];
        setData('sections', list);
    };
    const small = 'text-xs font-semibold text-slate-500 hover:text-slate-900 disabled:opacity-30';

    return (
        <form className="space-y-4" onSubmit={(ev) => { ev.preventDefault(); form.put(`/admin/pages/${page.key}`, { preserveScroll: true }); }}>
            <Field label="শিরোনাম" error={e.title}><Input value={d.title} onChange={(ev) => setData('title', ev.target.value)} /></Field>
            <Field label="ভূমিকা" error={e.intro} hint=":name, :email, :phone লিখলে সেটিংসের তথ্য বসে যায়"><Textarea rows={3} value={d.intro} onChange={(ev) => setData('intro', ev.target.value)} /></Field>
            {d.sections.map((s, i) => (
                <fieldset key={i} className="space-y-3 rounded-xl border border-slate-200 p-4">
                    <div className="flex items-center gap-4">
                        <span className="flex-1 text-sm font-bold">অংশ {bn(i + 1)}</span>
                        <button type="button" className={small} disabled={i === 0} onClick={() => move(i, -1)}>উপরে</button>
                        <button type="button" className={small} disabled={i === d.sections.length - 1} onClick={() => move(i, 1)}>নিচে</button>
                        <button type="button" className="text-xs font-semibold text-rose-600 hover:underline" onClick={() => confirm('অংশটি বাদ দেবেন?') && setData('sections', d.sections.filter((_, n) => n !== i))}>বাদ দিন</button>
                    </div>
                    <Input value={s.heading} onChange={(ev) => change(i, 'heading', ev.target.value)} placeholder="অংশের শিরোনাম" aria-label={`অংশ ${bn(i + 1)} শিরোনাম`} />
                    {e[`sections.${i}.heading`] && <p className="text-xs text-rose-600">{e[`sections.${i}.heading`]}</p>}
                    <Textarea rows={Math.min(12, Math.max(4, (s.text ?? '').split('\n').length + 1))} value={s.text ?? ''} onChange={(ev) => change(i, 'text', ev.target.value)} aria-label={`অংশ ${bn(i + 1)} লেখা`} />
                </fieldset>
            ))}
            <p className="text-xs text-slate-500">প্রতিটি লাইন আলাদা অনুচ্ছেদ। লাইনের শুরুতে "- " দিলে তালিকা হয়ে যায়।</p>
            <div className="flex flex-wrap justify-between gap-3">
                <Button type="button" variant="light" onClick={() => setData('sections', [...d.sections, { heading: '', text: '' }])}><PlusIcon size={16} /> নতুন অংশ</Button>
                <Button disabled={form.processing}>সেভ করুন</Button>
            </div>
        </form>
    );
}

export default function Pages({ pages }) {
    const [current, setCurrent] = useState(pages[0]?.key);
    const page = pages.find((p) => p.key === current);
    return (
        <AdminLayout title="পেজ">
            <PageHeader title="পেজ" subtitle="ফুটারের তথ্য পাতাগুলোর লেখা" />
            <div className="grid gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
                <Card bodyClass="p-2" className="self-start">
                    {pages.map((p) => (
                        <button key={p.key} onClick={() => setCurrent(p.key)} className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm ${p.key === current ? 'bg-slate-900 text-white' : 'hover:bg-slate-50'}`}>
                            <FileIcon size={16} /> <span className="flex-1 font-semibold">{p.title}</span>
                            <span className={`text-xs ${p.key === current ? 'text-slate-300' : 'text-slate-500'}`}>{bn(p.sections.length)} অংশ</span>
                        </button>
                    ))}
                    <p className="mt-2 px-3 pb-2 text-xs text-slate-500">যোগাযোগ পেজের তথ্য আসে সেটিংসের "যোগাযোগ" থেকে।</p>
                </Card>
                {page && (
                    <Card title={page.title} action={<a href={page.url} target="_blank" rel="noopener" className="inline-flex items-center gap-1 text-sm text-brand hover:underline"><EyeIcon size={15} /> দেখুন</a>}>
                        <PageForm key={page.key} page={page} />
                    </Card>
                )}
            </div>
        </AdminLayout>
    );
}
