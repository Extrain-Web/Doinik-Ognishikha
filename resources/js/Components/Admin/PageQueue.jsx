/* Choosing the pages of the printed paper: many files at once, the page number read from the file name. */
import { useEffect, useRef, useState } from 'react';
import { router } from '@inertiajs/react';
import { Button, Card } from './UI';
import { CheckIcon, TrashIcon, UploadIcon } from './AdminIcons';
import { uploadPage } from './upload';
import { bn } from '../../utils';

/** "PAGE--04.jpg", "Page-02 (1).jpg", "পাতা ৩.jpg", "05.jpg" */
export function numberFrom(name) {
    const text = name.replace(/\.[a-z0-9]+$/i, '').replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d)).replace(/\(\d+\)/g, ' ').trim();
    const n = Number((text.match(/(?:page|pg|p|পাতা|পৃষ্ঠা)[^\d]{0,4}(\d{1,2})(?!\d)/i) ?? text.match(/^\D*(\d{1,2})\D*$/))?.[1]);
    return n >= 1 && n <= 60 ? n : null;
}

let nextKey = 1;

export default function PageQueue({ date, taken }) {
    const [items, setItems] = useState([]);
    const [busy, setBusy] = useState(false);
    const [over, setOver] = useState(false);
    const input = useRef(null);
    const list = useRef(items);
    list.current = items;

    useEffect(() => () => list.current.forEach((i) => URL.revokeObjectURL(i.preview)), []);
    useEffect(() => {
        if (!busy) return undefined;
        const warn = (e) => e.preventDefault();
        window.addEventListener('beforeunload', warn);
        return () => window.removeEventListener('beforeunload', warn);
    }, [busy]);

    const add = (files) => {
        const images = [...files].filter((f) => /^image\/(jpeg|png|webp)$/.test(f.type)).sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
        setItems((old) => {
            const used = new Set(old.map((i) => i.number));
            const named = images.map((f) => {
                const n = numberFrom(f.name);
                if (!n || used.has(n)) return null;
                used.add(n);
                return n;
            });
            // Files without a number in their name take the free ones
            const free = () => {
                let n = 1;
                while (used.has(n) || taken.includes(n)) n++;
                used.add(n);
                return n;
            };
            return [...old, ...images.map((file, i) => ({ key: nextKey++, file, preview: URL.createObjectURL(file), number: named[i] ?? free(), state: 'new' }))].sort((a, b) => a.number - b.number);
        });
    };
    const set = (key, more) => setItems((old) => old.map((i) => (i.key === key ? { ...i, ...more } : i)));
    const drop = (item) => {
        URL.revokeObjectURL(item.preview);
        setItems((old) => old.filter((i) => i.key !== item.key));
    };
    const twice = items.some((a) => items.some((b) => a !== b && a.number === b.number));

    const send = async () => {
        setBusy(true);
        for (const item of items) {
            set(item.key, { state: 'sending', error: null });
            try {
                await uploadPage(item.file, date, item.number);
                set(item.key, { state: 'done' });
            } catch (e) {
                set(item.key, { state: 'failed', error: e.message });
            }
        }
        setBusy(false);
        router.reload({ onSuccess: () => setItems((old) => old.filter((i) => i.state !== 'done')) });
    };

    return (
        <Card title="পাতা আপলোড">
            <div
                onDragOver={(e) => { e.preventDefault(); setOver(true); }}
                onDragLeave={() => setOver(false)}
                onDrop={(e) => { e.preventDefault(); setOver(false); if (!busy) add(e.dataTransfer.files); }}
                className={`rounded-xl border-2 border-dashed p-6 text-center transition ${over ? 'border-brand bg-red-50' : 'border-slate-300 bg-slate-50'}`}
            >
                <UploadIcon className="mx-auto text-slate-400" size={30} />
                <p className="mt-2 font-semibold">সব পাতার ছবি একসাথে এখানে ছেড়ে দিন</p>
                <p className="mt-0.5 text-sm text-slate-500">JPG, মাপ ১৯০০ × ২৪৭০। ফাইলের নাম Page-01, Page-02 হলে পাতা নম্বর নিজে বসবে।</p>
                <Button className="mt-3" variant="light" disabled={busy} onClick={() => input.current.click()}>কম্পিউটার থেকে বাছাই করুন</Button>
                <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => { add(e.target.files); e.target.value = ''; }} />
            </div>

            {items.length > 0 && (
                <>
                    <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
                        {items.map((i) => (
                            <li key={i.key} className={`flex gap-3 rounded-lg border p-2 ${i.state === 'failed' ? 'border-rose-300 bg-rose-50' : 'border-slate-200'}`}>
                                <img src={i.preview} alt="" className="h-24 w-[74px] shrink-0 rounded border border-slate-200 bg-white object-cover object-top" />
                                <div className="min-w-0 flex-1 text-sm">
                                    <p className="truncate text-xs text-slate-500" title={i.file.name}>{i.file.name}</p>
                                    <label className="mt-1 flex items-center gap-2 font-semibold">
                                        পাতা
                                        <input type="number" min="1" max="60" value={i.number} disabled={busy} onChange={(e) => set(i.key, { number: Math.max(1, Math.min(60, Number(e.target.value) || 1)) })} className="h-8 w-16 rounded border border-slate-300 px-2" />
                                    </label>
                                    <p className="mt-1 text-xs">
                                        {i.state === 'sending' && <span className="text-blue-600">আপলোড হচ্ছে...</span>}
                                        {i.state === 'done' && <span className="inline-flex items-center gap-1 text-emerald-600"><CheckIcon size={13} /> হয়েছে</span>}
                                        {i.state === 'failed' && <span className="text-rose-600">{i.error}</span>}
                                        {i.state === 'new' && taken.includes(i.number) && <span className="text-amber-700">আগের {bn(i.number)} নম্বর পাতার ছবি বদলাবে</span>}
                                    </p>
                                </div>
                                {!busy && <button type="button" onClick={() => drop(i)} aria-label="বাদ দিন" title="বাদ দিন" className="self-start rounded p-1 text-slate-400 hover:text-rose-600"><TrashIcon size={15} /></button>}
                            </li>
                        ))}
                    </ul>
                    <div className="mt-4 flex flex-wrap items-center gap-3">
                        <Button onClick={send} disabled={busy || twice}><UploadIcon size={16} /> {busy ? `আপলোড হচ্ছে ${bn(items.filter((i) => i.state === 'done').length)}/${bn(items.length)}` : `${bn(items.length)}টি পাতা আপলোড করুন`}</Button>
                        {twice && <span role="alert" className="text-sm text-rose-600">দুটো ফাইলে একই পাতা নম্বর আছে, একটা বদলান।</span>}
                    </div>
                </>
            )}
        </Card>
    );
}
