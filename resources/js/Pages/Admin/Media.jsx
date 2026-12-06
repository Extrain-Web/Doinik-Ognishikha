import { useState } from 'react';
import { router } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';
import { Button, Card, Input, PageHeader } from '../../Components/Admin/UI';
import { CloseIcon, SearchIcon, TrashIcon, UploadIcon } from '../../Components/Admin/AdminIcons';
import { bn } from '../../utils';

export default function Media({ files }) {
    const [q, setQ] = useState('');
    const [open, setOpen] = useState(null);
    const list = files.filter((f) => f.name.includes(q));

    return (
        <AdminLayout title="মিডিয়া">
            <PageHeader title="মিডিয়া লাইব্রেরি" subtitle={`${bn(files.length)}টি ছবি`}>
                <label className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-dark">
                    <UploadIcon size={16} /> আপলোড
                    <input type="file" multiple accept="image/*" className="sr-only" onChange={() => router.post('/admin/demo-save', {}, { preserveScroll: true })} />
                </label>
            </PageHeader>
            <Card>
                <div className="relative mb-4 max-w-sm">
                    <SearchIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="ফাইলের নাম" className="pl-9" />
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
                    {list.map((f) => (
                        <button key={f.id} onClick={() => setOpen(f)} className="group overflow-hidden rounded-lg border border-slate-200 bg-slate-50 text-left hover:border-brand">
                            <img src={f.url} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover transition group-hover:scale-105" />
                            <span className="block truncate px-2 py-1.5 text-xs text-slate-600">{f.name}</span>
                        </button>
                    ))}
                </div>
            </Card>

            {open && (
                <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/60 p-4" onClick={() => setOpen(null)}>
                    <div className="w-full max-w-3xl overflow-hidden rounded-xl bg-white" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
                            <p className="font-semibold">{open.name}</p>
                            <button onClick={() => setOpen(null)} className="rounded-lg p-1.5 hover:bg-slate-100" aria-label="বন্ধ"><CloseIcon /></button>
                        </div>
                        <img src={open.url} alt="" className="max-h-[60vh] w-full bg-slate-100 object-contain" />
                        <div className="flex flex-wrap items-center gap-3 p-4 text-sm">
                            <span className="text-slate-500">{open.size} • {open.date}</span>
                            <Input readOnly value={open.url} className="min-w-[200px] flex-1 text-xs" onFocus={(e) => e.target.select()} />
                            <Button variant="light" className="text-rose-600" onClick={() => confirm('ছবিটি মুছবেন?') && router.post('/admin/demo-save', {}, { preserveScroll: true })}><TrashIcon size={15} /> মুছুন</Button>
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
