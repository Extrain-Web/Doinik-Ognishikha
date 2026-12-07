import { useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';
import EpaperPage from '../../Components/EpaperPage';
import { Badge, Button, Card, PageHeader, Select } from '../../Components/Admin/UI';
import { CheckIcon, EyeIcon, UploadIcon } from '../../Components/Admin/AdminIcons';
import { bn } from '../../utils';

const MODES = [
    ['auto', 'অটোমেটিক', 'প্রতিদিনের প্রকাশিত খবর দিয়ে নিজে থেকেই পাতা সাজানো হয়। কিছু আপলোড করতে হয় না।'],
    ['upload', 'আপলোড', 'ছাপা পত্রিকার পাতার ছবি বা PDF আপলোড করুন, তারপর পাতার উপর খবরের জায়গা চিহ্নিত করুন।'],
];

export default function Epaper({ mode: initialMode, date, dateLabel, pages, editions }) {
    const { site } = usePage().props;
    const [mode, setMode] = useState(initialMode);
    const [current, setCurrent] = useState(0);
    const [region, setRegion] = useState(0);
    const page = pages[current];
    const save = () => router.post('/admin/demo-save', {}, { preserveScroll: true });

    return (
        <AdminLayout title="ই-পেপার">
            <PageHeader title="ই-পেপার" subtitle={dateLabel}>
                <a href="/epaper" target="_blank" rel="noopener" className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 hover:border-slate-400"><EyeIcon size={16} /> সাইটে দেখুন</a>
                <Button onClick={save}>প্রকাশ করুন</Button>
            </PageHeader>

            {/* Mode */}
            <div className="mb-5 grid gap-3 md:grid-cols-2">
                {MODES.map(([key, label, text]) => (
                    <button
                        key={key}
                        onClick={() => setMode(key)}
                        className={`flex items-start gap-3 rounded-xl border-2 bg-white p-4 text-left transition ${mode === key ? 'border-brand' : 'border-slate-200 hover:border-slate-300'}`}
                    >
                        <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 ${mode === key ? 'border-brand bg-brand text-white' : 'border-slate-300'}`}>
                            {mode === key && <CheckIcon size={12} strokeWidth={3} />}
                        </span>
                        <span>
                            <span className="block font-bold">{label}</span>
                            <span className="mt-0.5 block text-sm text-slate-500">{text}</span>
                        </span>
                    </button>
                ))}
            </div>

            {mode === 'upload' && (
                <label className="mb-5 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-white py-10 text-center hover:border-brand">
                    <span className="grid h-12 w-12 place-items-center rounded-full bg-red-50 text-brand"><UploadIcon size={22} /></span>
                    <span className="font-semibold">পাতার ছবি বা পুরো PDF এখানে টেনে আনুন</span>
                    <span className="text-sm text-slate-500">JPG, PNG বা PDF • প্রতিটি পাতা আলাদা ছবি হলে ক্রম অনুযায়ী নাম দিন (১.jpg, ২.jpg...)</span>
                    <input type="file" multiple accept="image/*,application/pdf" className="sr-only" onChange={save} />
                </label>
            )}

            <div className="grid gap-5 xl:grid-cols-[150px_minmax(0,1fr)_360px]">
                {/* Pages */}
                <Card title="পাতা" bodyClass="p-2">
                    <div className="thin-scrollbar flex gap-2 overflow-x-auto xl:max-h-[760px] xl:flex-col xl:overflow-y-auto">
                        {pages.map((p, i) => (
                            <button key={p.number} onClick={() => { setCurrent(i); setRegion(0); }} className={`relative w-24 shrink-0 overflow-hidden rounded-md border-2 xl:w-full ${i === current ? 'border-brand' : 'border-slate-200 hover:border-slate-300'}`}>
                                <EpaperPage page={p} siteName={site.name} tagline={site.tagline} total={pages.length} dateLabel={dateLabel} className="block w-full" />
                                <span className={`absolute left-0 top-0 px-1.5 text-xs font-bold text-white ${i === current ? 'bg-brand' : 'bg-slate-700'}`}>{bn(p.number)}</span>
                                <span className="block truncate border-t border-slate-200 bg-white px-1 py-0.5 text-[11px]">{p.label}</span>
                            </button>
                        ))}
                    </div>
                </Card>

                {/* Page with regions */}
                <Card title={`পৃষ্ঠা ${bn(page.number)}: ${page.label}`} action={<span className="text-xs text-slate-500">খবরের অংশে ক্লিক করে বাছাই করুন</span>} bodyClass="bg-slate-100 p-4">
                    <EpaperPage
                        page={page}
                       
                        siteName={site.name} tagline={site.tagline} total={pages.length}
                        dateLabel={dateLabel}
                        selected={region}
                        onSelect={setRegion}
                        className="mx-auto block w-full max-w-[620px] bg-white shadow"
                    />
                </Card>

                {/* Regions → articles */}
                <div className="space-y-5">
                    <Card title="খবরের অংশ" bodyClass="p-0">
                        <ul className="divide-y divide-slate-100">
                            {page.regions.map((r, i) => (
                                <li key={i}>
                                    <button onClick={() => setRegion(i)} className={`flex w-full items-start gap-3 px-4 py-3 text-left text-sm ${i === region ? 'bg-red-50/60' : 'hover:bg-slate-50'}`}>
                                        <span className={`grid h-6 w-6 shrink-0 place-items-center rounded text-xs font-bold ${i === region ? 'bg-brand text-white' : 'bg-slate-100 text-slate-600'}`}>{bn(i + 1)}</span>
                                        <span className="line-clamp-2">{r.article.title}</span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </Card>
                    <Card title={`অংশ ${bn(region + 1)}: কোন খবর`}>
                        <Select key={`${current}-${region}`} defaultValue={page.regions[region].article.id}>
                            {pages.flatMap((p) => p.regions).map((r) => <option key={r.article.id} value={r.article.id}>{r.article.title}</option>)}
                        </Select>
                        <p className="mt-2 text-xs text-slate-500">
                            {mode === 'auto' ? 'অটো মোডে খবর নিজে থেকে বসে, চাইলে এখান থেকে বদলাতে পারেন।' : 'আপলোড মোডে পাতার উপর মাউস দিয়ে টেনে নতুন অংশ আঁকুন, তারপর খবর বাছাই করুন।'}
                        </p>
                        <Button className="mt-3 w-full" variant="dark" onClick={save}>সেভ করুন</Button>
                    </Card>
                </div>
            </div>

            <Card className="mt-5" title="আগের সংস্করণ" bodyClass="p-0">
                <table className="w-full text-sm">
                    <thead className="bg-slate-50 text-left text-xs text-slate-500"><tr><th className="px-5 py-2.5">তারিখ</th><th>পাতা</th><th>ধরন</th><th>অবস্থা</th><th className="px-5 text-right">দেখুন</th></tr></thead>
                    <tbody className="divide-y divide-slate-100">
                        {editions.map((e, i) => (
                            <tr key={e.date}>
                                <td className="px-5 py-2.5 font-medium">{e.label}</td>
                                <td>{bn(e.pages)}টি</td>
                                <td>{e.type}</td>
                                <td>{i === 0 ? <Badge tone="green">আজকের</Badge> : <Badge>প্রকাশিত</Badge>}</td>
                                <td className="px-5 text-right"><a href={`/epaper?date=${e.date}`} target="_blank" rel="noopener" className="text-brand hover:underline">খুলুন</a></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </Card>
        </AdminLayout>
    );
}
