import { useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';
import EpaperPage from '../../Components/EpaperPage';
import EpaperUpload from '../../Components/Admin/EpaperUpload';
import { Badge, Button, Card, Empty, Input, PageHeader } from '../../Components/Admin/UI';
import { CheckIcon, EyeIcon } from '../../Components/Admin/AdminIcons';
import { bn } from '../../utils';

const MODES = [
    ['upload', 'ছাপা পত্রিকা আপলোড', 'ছাপার পাতার ছবি দিন, খবরের জায়গা চিহ্নিত করুন, তারপর প্রকাশ করুন।'],
    ['auto', 'অটোমেটিক', 'প্রকাশিত খবর দিয়ে নিজে থেকেই পাতা সাজে। যেকোনো জায়গার খবর নিজে বদলাতে পারেন।'],
];

export default function Epaper(props) {
    const { mode, date, minDate, maxDate, dateLabel } = props;
    const open = (more) => router.get('/admin/epaper', { mode, date, ...more });

    return (
        <AdminLayout title="ই-পেপার">
            <PageHeader title="ই-পেপার" subtitle={dateLabel}>
                <input key={date} type="date" defaultValue={date} min={minDate} max={maxDate} onChange={(e) => e.target.value && open({ date: e.target.value })} aria-label="তারিখ" className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm" />
                {mode === 'auto' && <a href={`/epaper?date=${date}`} target="_blank" rel="noopener" className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 hover:border-slate-400"><EyeIcon size={16} /> সাইটে দেখুন</a>}
            </PageHeader>

            <div className="mb-5 grid gap-3 md:grid-cols-2">
                {MODES.map(([key, name, text]) => (
                    <button key={key} type="button" onClick={() => key !== mode && open({ mode: key })} aria-pressed={key === mode} className={`flex items-start gap-3 rounded-xl border-2 bg-white p-4 text-left ${key === mode ? 'border-brand' : 'border-slate-200 hover:border-slate-300'}`}>
                        <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${key === mode ? 'bg-brand text-white' : 'border-2 border-slate-300'}`}>{key === mode && <CheckIcon size={12} strokeWidth={3} />}</span>
                        <span><b>{name}</b><span className="mt-0.5 block text-sm text-slate-500">{text}</span></span>
                    </button>
                ))}
            </div>

            {mode === 'upload' ? <EpaperUpload key={date} {...props} /> : <Automatic key={date} {...props} />}
        </AdminLayout>
    );
}

function Automatic({ date, maxDate, dateLabel, dateline, pages, picks, choices, editions }) {
    const { site } = usePage().props;
    const [current, setCurrent] = useState(0);
    const [region, setRegion] = useState(0);
    const [q, setQ] = useState('');
    const page = pages[Math.min(current, pages.length - 1)];
    const at = page ? Math.min(region, page.regions.length - 1) : 0;
    const picked = (i) => picks.includes(`${page.slot}-${i}`);
    const open = (d) => router.get('/admin/epaper', { mode: 'auto', date: d });
    const save = (post_id) => router.post('/admin/epaper/pick', { date, page: page.slot, region: at, post_id }, { preserveScroll: true, onSuccess: () => setQ('') });
    const found = choices.filter((c) => c.title.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 30);

    return (
        <>
            {!page ? <Card><Empty>এই দিনে ই-পেপার বানানোর মতো যথেষ্ট খবর নেই। কমপক্ষে প্রথম পাতা ভরার মতো খবর প্রকাশ হলে নিজে থেকে তৈরি হবে।</Empty></Card> : (
                <div className="grid gap-5 xl:grid-cols-[150px_minmax(0,1fr)_360px]">
                    <Card title="পাতা" bodyClass="p-2">
                        <div className="thin-scrollbar flex gap-2 overflow-x-auto xl:max-h-[760px] xl:flex-col xl:overflow-y-auto">
                            {pages.map((p, i) => (
                                <button key={p.slot} onClick={() => { setCurrent(i); setRegion(0); }} className={`relative w-24 shrink-0 overflow-hidden rounded-md border-2 xl:w-full ${p === page ? 'border-brand' : 'border-slate-200 hover:border-slate-300'}`}>
                                    <EpaperPage page={p} site={site} dateline={dateline} dateLabel={dateLabel} className="block w-full" />
                                    <span className={`absolute left-0 top-0 px-1.5 text-xs font-bold text-white ${p === page ? 'bg-brand' : 'bg-slate-700'}`}>{bn(p.number)}</span>
                                    <span className="block truncate border-t border-slate-200 bg-white px-1 py-0.5 text-[11px]">{p.label}</span>
                                </button>
                            ))}
                        </div>
                    </Card>

                    <Card title={`পৃষ্ঠা ${bn(page.number)}: ${page.label}`} action={<span className="text-xs text-slate-500">খবরের উপর ক্লিক করে বাছাই করুন</span>} bodyClass="bg-slate-100 p-4">
                        <EpaperPage page={page} site={site} dateline={dateline} dateLabel={dateLabel} selected={at} onSelect={setRegion} className="mx-auto block w-full max-w-[620px] bg-white shadow" />
                    </Card>

                    <div className="space-y-5">
                        <Card title="এই পাতার খবর" bodyClass="p-0">
                            <ul className="thin-scrollbar max-h-[320px] divide-y divide-slate-100 overflow-y-auto">
                                {page.regions.map((r, i) => (
                                    <li key={i}>
                                        <button onClick={() => setRegion(i)} className={`flex w-full items-start gap-3 px-4 py-2.5 text-left text-sm ${i === at ? 'bg-red-50/60' : 'hover:bg-slate-50'}`}>
                                            <span className={`grid h-6 w-6 shrink-0 place-items-center rounded text-xs font-bold ${i === at ? 'bg-brand text-white' : 'bg-slate-100 text-slate-600'}`}>{bn(i + 1)}</span>
                                            <span className="line-clamp-2 flex-1">{r.article.title}</span>
                                            {picked(i) && <Badge tone="blue">নিজে বসানো</Badge>}
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </Card>
                        <Card title={`${bn(at + 1)} নম্বর জায়গায় অন্য খবর বসান`}>
                            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="শিরোনাম দিয়ে খুঁজুন" aria-label="খবর খুঁজুন" />
                            <ul className="thin-scrollbar mt-2 max-h-[300px] divide-y divide-slate-100 overflow-y-auto rounded-lg border border-slate-200">
                                {found.map((c) => (
                                    <li key={c.id}><button onClick={() => save(c.id)} disabled={c.id === page.regions[at].article.id} className="block w-full px-3 py-2 text-left text-sm hover:bg-slate-50 disabled:bg-slate-100 disabled:text-slate-400">{c.title}</button></li>
                                ))}
                                {found.length === 0 && <li className="px-3 py-4 text-center text-sm text-slate-500">পাওয়া যায়নি।</li>}
                            </ul>
                            {picked(at) && <Button className="mt-3 w-full" variant="light" onClick={() => save(null)}>আবার অটোমেটিক করুন</Button>}
                        </Card>
                    </div>
                </div>
            )}

            <Card className="mt-5" title="শেষ কয়েক দিনের সংস্করণ" bodyClass="p-0">
                <ul className="divide-y divide-slate-100 text-sm">
                    {editions.map((e) => (
                        <li key={e.date} className="flex items-center gap-4 px-5 py-2.5">
                            <span className="flex-1 font-medium">{e.label} {e.date === maxDate && <Badge tone="green">আজকের</Badge>}</span>
                            <button onClick={() => open(e.date)} className="text-slate-600 hover:underline">সাজান</button>
                            <a href={`/epaper?date=${e.date}`} target="_blank" rel="noopener" className="text-brand hover:underline">সাইটে দেখুন</a>
                        </li>
                    ))}
                </ul>
            </Card>
        </>
    );
}
