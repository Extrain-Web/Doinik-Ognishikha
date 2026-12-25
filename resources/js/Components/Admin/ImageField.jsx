import { useEffect, useRef, useState } from 'react';
import { Button, Empty, Input, Modal } from './UI';
import { ImageIcon } from './AdminIcons';
import { mediaPage, uploadImage } from './upload';

const ACCEPT = 'image/jpeg,image/png,image/webp,image/gif';
const src = (path) => (!path || /^(https?:|\/)/.test(path) ? path : `/${path}`);

/** Choose from the photos uploaded before. */
function Library({ onPick, onClose }) {
    const [q, setQ] = useState('');
    const [files, setFiles] = useState([]);
    const [page, setPage] = useState(1);
    const [last, setLast] = useState(1);
    const [state, setState] = useState('loading');
    useEffect(() => {
        let alive = true;
        const t = setTimeout(() => {
            setState('loading');
            mediaPage(page, q)
                .then((r) => {
                    if (!alive) return;
                    setFiles((f) => (page === 1 ? r.data : [...f, ...r.data]));
                    setLast(r.last_page);
                    setState('ready');
                })
                .catch(() => alive && setState('failed'));
        }, q ? 300 : 0);
        return () => {
            alive = false;
            clearTimeout(t);
        };
    }, [page, q]);

    return (
        <Modal title="আগের ছবি থেকে বাছাই" onClose={onClose} wide>
            <Input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="ফাইলের নাম" className="mb-4" autoFocus />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {files.map((f) => (
                    <button type="button" key={f.id} onClick={() => onPick(f.url)} className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50 text-left hover:border-brand">
                        <img src={f.url} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" />
                        <span className="block truncate px-2 py-1 text-xs text-slate-600">{f.name}</span>
                    </button>
                ))}
            </div>
            {state === 'ready' && files.length === 0 && <Empty>কোনো ছবি নেই।</Empty>}
            {state === 'failed' && <Empty>ছবি আনা যায়নি, আবার চেষ্টা করুন।</Empty>}
            {state === 'ready' && page < last && <div className="mt-4 text-center"><Button type="button" variant="light" onClick={() => setPage((p) => p + 1)}>আরও ছবি</Button></div>}
        </Modal>
    );
}

/** One photo: upload, choose from the library, or remove. `value` is a path; '' for none. */
export default function ImageField({ value, onChange, error, box = 'aspect-video', fit = 'object-cover', dark = false, empty = 'ছবি বাছাই করুন', removable = true }) {
    const input = useRef(null);
    const [busy, setBusy] = useState(false);
    const [problem, setProblem] = useState(null);
    const [library, setLibrary] = useState(false);

    const send = async (file) => {
        if (!file) return;
        setBusy(true);
        setProblem(null);
        try {
            onChange((await uploadImage(file)).url);
        } catch (e) {
            setProblem(e.message);
        } finally {
            setBusy(false);
            if (input.current) input.current.value = '';
        }
    };

    return (
        <div>
            <button
                type="button"
                onClick={() => input.current.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => { e.preventDefault(); send(e.dataTransfer.files?.[0]); }}
                disabled={busy}
                className={`relative block w-full overflow-hidden rounded-lg border-2 border-dashed border-slate-300 hover:border-brand ${box} ${dark ? 'bg-slate-900' : 'bg-slate-50'}`}
            >
                {value
                    ? <img src={src(value)} alt="" className={`h-full w-full ${fit}`} />
                    : <span className={`flex h-full w-full flex-col items-center justify-center gap-2 p-2 text-center text-sm ${dark ? 'text-slate-300' : 'text-slate-500'}`}><ImageIcon size={26} /> {empty}</span>}
                {busy && <span className="absolute inset-0 grid place-items-center bg-white/80 text-sm font-semibold text-slate-700">আপলোড হচ্ছে...</span>}
            </button>
            <input ref={input} type="file" accept={ACCEPT} className="hidden" onChange={(e) => send(e.target.files?.[0])} />
            <div className="mt-1.5 flex flex-wrap gap-x-4 text-xs font-semibold">
                <button type="button" onClick={() => input.current.click()} className="text-brand hover:underline">{value ? 'বদলান' : 'আপলোড'}</button>
                <button type="button" onClick={() => setLibrary(true)} className="text-slate-600 hover:underline">আগের ছবি থেকে</button>
                {value && removable && <button type="button" onClick={() => onChange('')} className="text-rose-600 hover:underline">সরান</button>}
            </div>
            {(problem || error) && <p className="mt-1 text-xs text-rose-600">{problem || error}</p>}
            {library && <Library onClose={() => setLibrary(false)} onPick={(url) => { onChange(url); setLibrary(false); }} />}
        </div>
    );
}
