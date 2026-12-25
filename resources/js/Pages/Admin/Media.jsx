import { useRef, useState } from 'react';
import { router } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';
import { Button, Card, Empty, Input, Modal, PageHeader, Pagination } from '../../Components/Admin/UI';
import { SearchIcon, TrashIcon, UploadIcon } from '../../Components/Admin/AdminIcons';
import { uploadImage } from '../../Components/Admin/upload';
import { bn } from '../../utils';

export default function Media({ files, q: initial }) {
    const [q, setQ] = useState(initial);
    const [open, setOpen] = useState(null);
    const [left, setLeft] = useState(0);
    const [problems, setProblems] = useState([]);
    const input = useRef(null);

    const upload = async (list) => {
        const all = [...list];
        setProblems([]);
        for (const [i, file] of all.entries()) {
            setLeft(all.length - i);
            try {
                await uploadImage(file);
            } catch (e) {
                setProblems((p) => [...p, `${file.name}: ${e.message}`]);
            }
        }
        setLeft(0);
        if (input.current) input.current.value = '';
        router.get('/admin/media', {}, { preserveState: true });
    };
    const remove = () => confirm('ছবিটি মুছবেন?') && router.delete(`/admin/media/${open.id}`, { preserveScroll: true, onSuccess: () => setOpen(null) });

    return (
        <AdminLayout title="মিডিয়া">
            <PageHeader title="মিডিয়া লাইব্রেরি" subtitle={`${bn(files.total)}টি ছবি • বড় ছবি নিজে থেকে ছোট হয়ে সেভ হয়`}>
                <Button onClick={() => input.current.click()} disabled={left > 0}><UploadIcon size={16} /> {left ? `আপলোড হচ্ছে, বাকি ${bn(left)}টি` : 'আপলোড'}</Button>
                <input ref={input} type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={(e) => e.target.files.length && upload(e.target.files)} />
            </PageHeader>
            {problems.length > 0 && <ul role="alert" className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-5 py-3 text-sm text-rose-700">{problems.map((p) => <li key={p}>{p}</li>)}</ul>}
            <Card bodyClass="p-0">
                <form onSubmit={(e) => { e.preventDefault(); router.get('/admin/media', q ? { q } : {}, { preserveState: true }); }} className="relative m-4 max-w-sm">
                    <SearchIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="ফাইলের নাম" aria-label="ফাইলের নাম" className="pl-9" />
                </form>
                {files.data.length === 0 && <Empty>{initial ? 'এই নামে কোনো ছবি নেই।' : 'এখনো কোনো ছবি আপলোড হয়নি।'}</Empty>}
                <div className="grid grid-cols-2 gap-3 px-4 pb-4 sm:grid-cols-4 lg:grid-cols-6">
                    {files.data.map((f) => (
                        <button key={f.id} onClick={() => setOpen(f)} className="group overflow-hidden rounded-lg border border-slate-200 bg-slate-50 text-left hover:border-brand">
                            <img src={f.url} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" />
                            <span className="block truncate px-2 py-1.5 text-xs text-slate-600">{f.name}</span>
                        </button>
                    ))}
                </div>
                <Pagination data={files} />
            </Card>

            {open && (
                <Modal title={open.name} onClose={() => setOpen(null)} wide>
                    <img src={open.url} alt="" className="max-h-[60vh] w-full rounded-lg bg-slate-100 object-contain" />
                    <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
                        <span className="text-slate-500">{[open.dimensions, open.size, open.date, open.by].filter(Boolean).join(' • ')}</span>
                        <Input readOnly value={open.url} aria-label="ছবির লিংক" className="min-w-[200px] flex-1 text-xs" onFocus={(e) => e.target.select()} />
                        <Button variant="light" className="!text-rose-600" onClick={remove}><TrashIcon size={15} /> মুছুন</Button>
                    </div>
                </Modal>
            )}
        </AdminLayout>
    );
}
