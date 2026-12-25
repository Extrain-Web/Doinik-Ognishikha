/* The printed paper in the admin panel: upload pages, mark stories, join their parts, publish. */
import { useCallback, useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import Crop, { storyParts } from '../Crop';
import PageQueue from './PageQueue';
import ScanEditor from './ScanEditor';
import { Badge, Button, Card, Empty, Field, Input, Modal, Toggle } from './UI';
import { CheckIcon, EyeIcon, TrashIcon } from './AdminIcons';
import { bn } from '../../utils';

const keep = { preserveScroll: true, preserveState: true };
const STATE = { live: ['green', 'সাইটে আছে'], waiting: ['blue', 'সময় হলে আসবে'], draft: ['slate', 'প্রকাশ হয়নি'] };

export default function EpaperUpload({ date, published, live, only, sheets, labels, editions }) {
    const [current, setCurrent] = useState(sheets[0]?.id);
    const [selected, setSelected] = useState(null);
    const [zoom, setZoom] = useState(1);
    const [joining, setJoining] = useState(null); // next | previous
    const sheet = sheets.find((s) => s.id === current) ?? sheets[0];
    const story = sheet?.regions.find((r) => r.id === selected);
    const marked = sheets.filter((s) => s.regions.length > 0).length;

    const pick = (id, storyId = null) => { setCurrent(id); setSelected(storyId); };
    const add = (box) => router.post(`/admin/epaper/pages/${sheet.id}/stories`, box, {
        ...keep,
        onSuccess: ({ props }) => setSelected(Math.max(...props.sheets.find((s) => s.id === sheet.id).regions.map((r) => r.id))),
    });
    const change = (id, { x, y, w, h }) => router.put(`/admin/epaper/stories/${id}`, { x, y, w, h }, keep);
    const remove = useCallback((id) => router.delete(`/admin/epaper/stories/${id}`, { ...keep, onSuccess: () => setSelected(null) }), []);
    const link = (side, to) => router.post(`/admin/epaper/stories/${story.id}/link`, { side, to }, { ...keep, onSuccess: () => setJoining(null) });
    const publish = (on) => router.post('/admin/epaper/publish', { date, on }, keep);

    useEffect(() => {
        const key = (e) => {
            if (!selected || joining || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
            if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); remove(selected); }
            if (e.key === 'Escape') setSelected(null);
        };
        window.addEventListener('keydown', key);
        return () => window.removeEventListener('keydown', key);
    }, [selected, joining, remove]);

    return (
        <>
            {sheets.length > 0 && (
                <div className={`mb-5 flex flex-wrap items-center gap-3 rounded-xl border px-5 py-3.5 ${published ? 'border-emerald-200 bg-emerald-50' : 'border-amber-200 bg-amber-50'}`}>
                    <div className="min-w-[200px] flex-1 text-sm">
                        <b>{live ? 'এই পত্রিকা সাইটে আছে' : published ? 'তৈরি আছে, এই তারিখ শুরু হলে নিজে থেকে সাইটে আসবে' : 'এখনো প্রকাশ হয়নি'}</b>
                        <p className="mt-0.5 text-slate-600">{bn(sheets.length)}টি পাতা • {bn(marked)}টি পাতায় খবর চিহ্নিত{live && ' • নিচের বদল সাথে সাথে সাইটে যায়'}</p>
                    </div>
                    <a href={`/epaper?date=${date}${live ? '' : '&preview=1'}`} target="_blank" rel="noopener" className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 hover:border-slate-400"><EyeIcon size={16} /> {live ? 'সাইটে দেখুন' : 'আগে দেখে নিন'}</a>
                    {published
                        ? <Button variant="light" onClick={() => confirm('এই দিনের পত্রিকা সাইট থেকে নামাবেন? পাতা আর চিহ্ন থেকে যাবে।') && publish(false)}>সাইট থেকে নামান</Button>
                        : <Button onClick={() => publish(true)}><CheckIcon size={16} /> প্রকাশ করুন</Button>}
                </div>
            )}

            {sheet && (
                <div className="mb-5 grid gap-5 xl:grid-cols-[130px_minmax(0,1fr)_320px]">
                    <Card title="পাতা" bodyClass="p-2">
                        <div className="thin-scrollbar flex gap-2 overflow-x-auto xl:max-h-[82vh] xl:flex-col xl:overflow-y-auto">
                            {sheets.map((s) => (
                                <button key={s.id} type="button" onClick={() => pick(s.id)} className={`relative w-24 shrink-0 overflow-hidden rounded-md border-2 xl:w-full ${s === sheet ? 'border-brand' : 'border-slate-200 hover:border-slate-300'}`}>
                                    <img src={s.thumb} alt="" className="block w-full" loading="lazy" />
                                    <span className={`absolute left-0 top-0 px-1.5 text-xs font-bold text-white ${s === sheet ? 'bg-brand' : 'bg-slate-700'}`}>{bn(s.number)}</span>
                                    <span className={`block border-t border-slate-200 bg-white px-1 py-0.5 text-[11px] ${s.regions.length ? 'text-emerald-700' : 'text-slate-500'}`}>{s.regions.length ? `${bn(s.regions.length)}টি খবর` : 'চিহ্ন নেই'}</span>
                                </button>
                            ))}
                        </div>
                    </Card>

                    <Card
                        title={`পৃষ্ঠা ${bn(sheet.number)}${sheet.label ? `: ${sheet.label}` : ''}`}
                        action={(
                            <span className="flex items-center gap-1 text-sm">
                                {[1, 1.5, 2].map((z) => <button key={z} type="button" onClick={() => setZoom(z)} aria-pressed={z === zoom} className={`rounded px-2 py-1 text-xs font-semibold ${z === zoom ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>{bn(z * 100)}%</button>)}
                            </span>
                        )}
                        bodyClass="p-0"
                    >
                        <p className="border-b border-slate-100 px-4 py-2 text-xs text-slate-500">খবরের এক কোণা থেকে আরেক কোণা পর্যন্ত মাউস টেনে বক্স আঁকুন। নিজে থেকেই সেভ হয়।</p>
                        <ScanEditor key={sheet.id} sheet={sheet} selected={selected} onSelect={setSelected} onAdd={add} onChange={change} zoom={zoom} />
                    </Card>

                    <div className="space-y-5">
                        {story ? (
                            <StoryCard key={story.id} story={story} index={sheet.regions.indexOf(story)} sheets={sheets} onPick={pick} onJoin={setJoining} onUnlink={(side) => link(side, null)} onRemove={() => remove(story.id)} />
                        ) : (
                            <PageCard key={`${sheet.id}-${sheet.number}-${sheet.own_label}`} sheet={sheet} labels={labels} onPick={setSelected} />
                        )}
                    </div>
                </div>
            )}

            <PageQueue key={date} date={date} taken={sheets.map((s) => s.number)} />

            <div className="mt-5 grid gap-5 lg:grid-cols-2">
                <Card title="আগের সংখ্যা" bodyClass="p-0">
                    {editions.length === 0 ? <Empty>এখনো কোনো পত্রিকা আপলোড হয়নি।</Empty> : (
                        <ul className="divide-y divide-slate-100 text-sm">
                            {editions.map((e) => (
                                <li key={e.date} className={`flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-2.5 ${e.date === date ? 'bg-slate-50' : ''}`}>
                                    <span className="flex-1 font-medium">{e.label} <span className="font-normal text-slate-500">• {bn(e.pages)} পাতা</span></span>
                                    <Badge tone={STATE[e.state][0]}>{STATE[e.state][1]}</Badge>
                                    <button type="button" onClick={() => router.get('/admin/epaper', { mode: 'upload', date: e.date })} className="text-brand hover:underline">খুলুন</button>
                                </li>
                            ))}
                        </ul>
                    )}
                </Card>
                <Card title="যেদিন আপলোড নেই">
                    <div className="flex items-start justify-between gap-4 text-sm">
                        <div>
                            <b>শুধু আপলোড করা পত্রিকা দেখান</b>
                            <p className="mt-1 text-slate-500">চালু থাকলে আপলোড ছাড়া কোনো দিনের ই-পেপার দেখাবে না, পাঠক সবচেয়ে নতুন পত্রিকাটা দেখবেন। বন্ধ থাকলে ওই দিনগুলোতে অটোমেটিক ই-পেপার দেখাবে।</p>
                        </div>
                        <Toggle checked={only} label="শুধু আপলোড করা পত্রিকা" onChange={(on) => router.post('/admin/epaper/only', { on }, keep)} />
                    </div>
                </Card>
            </div>

            {joining && story && <JoinModal side={joining} story={story} sheets={sheets} home={sheet} onChoose={(id) => link(joining, id)} onClose={() => setJoining(null)} />}
        </>
    );
}

/** Number, name and deletion of a page, and the list of its stories. */
function PageCard({ sheet, labels, onPick }) {
    const [number, setNumber] = useState(sheet.number);
    const [label, setLabel] = useState(sheet.own_label ?? '');
    const changed = Number(number) !== sheet.number || label !== (sheet.own_label ?? '');

    return (
        <>
            <Card title="এই পাতার খবর" bodyClass="p-0">
                {sheet.regions.length === 0 ? <Empty>এখনো কোনো খবর চিহ্নিত হয়নি। পাতার উপর মাউস টেনে শুরু করুন।</Empty> : (
                    <ul className="thin-scrollbar max-h-[320px] divide-y divide-slate-100 overflow-y-auto">
                        {sheet.regions.map((r, i) => (
                            <li key={r.id}>
                                <button type="button" onClick={() => onPick(r.id)} className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm hover:bg-slate-50">
                                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded bg-slate-100 text-xs font-bold text-slate-600">{bn(i + 1)}</span>
                                    <Crop sheet={sheet} region={r} small className="h-10 w-14 shrink-0 border border-slate-200 bg-white" />
                                    <span className={`line-clamp-2 flex-1 ${r.title ? '' : 'text-slate-400'}`}>{r.title || 'শিরোনাম দেওয়া হয়নি'}</span>
                                    {(r.next || r.previous) && <Badge tone="blue">জোড়া</Badge>}
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </Card>
            <Card title="পাতার তথ্য">
                <form onSubmit={(e) => { e.preventDefault(); router.put(`/admin/epaper/pages/${sheet.id}`, { number, label }, keep); }} className="space-y-4">
                    <Field label="পাতা নম্বর" hint="অন্য পাতার নম্বর দিলে দুটো জায়গা বদলাবে"><Input type="number" min="1" max="60" value={number} onChange={(e) => setNumber(e.target.value)} /></Field>
                    <Field label="পাতার নাম (ঐচ্ছিক)">
                        <Input value={label} onChange={(e) => setLabel(e.target.value)} list="page-names" placeholder={sheet.label ?? 'যেমন: খেলা'} maxLength={60} />
                        <datalist id="page-names">{labels.map((l) => <option key={l} value={l} />)}</datalist>
                    </Field>
                    <div className="flex gap-2">
                        <Button disabled={!changed}>সেভ করুন</Button>
                        <Button type="button" variant="light" className="text-rose-600" onClick={() => confirm(`${bn(sheet.number)} নম্বর পাতা আর তার সব চিহ্ন মুছে ফেলবেন?`) && router.delete(`/admin/epaper/pages/${sheet.id}`, keep)}><TrashIcon size={15} /> পাতা মুছুন</Button>
                    </div>
                </form>
            </Card>
        </>
    );
}

function StoryCard({ story, index, sheets, onPick, onJoin, onUnlink, onRemove }) {
    const [title, setTitle] = useState(story.title ?? '');
    const save = () => title !== (story.title ?? '') && router.put(`/admin/epaper/stories/${story.id}`, { title }, keep);
    const parts = storyParts(sheets, story.id);
    const at = parts.findIndex((p) => p.region.id === story.id);

    const side = (name, part, text, button) => (
        <div className="rounded-lg border border-slate-200 p-3">
            <p className="text-xs font-semibold text-slate-500">{text}</p>
            {part ? (
                <div className="mt-2 flex items-center gap-3">
                    <Crop sheet={part.sheet} region={part.region} small className="h-14 w-20 shrink-0 border border-slate-200 bg-white" />
                    <span className="flex-1 text-sm">পৃষ্ঠা {bn(part.sheet.number)}
                        <span className="mt-0.5 flex gap-3 text-xs">
                            <button type="button" onClick={() => onPick(part.sheet.id, part.region.id)} className="text-blue-600 hover:underline">দেখুন</button>
                            <button type="button" onClick={() => onUnlink(name)} className="text-rose-600 hover:underline">জোড়া খুলুন</button>
                        </span>
                    </span>
                </div>
            ) : <Button type="button" size="sm" variant="light" className="mt-2" onClick={() => onJoin(name)}>{button}</Button>}
        </div>
    );

    return (
        <Card title={`${bn(index + 1)} নম্বর খবর`} action={<button type="button" onClick={() => onPick(sheets.find((s) => s.regions.some((r) => r.id === story.id)).id)} className="text-sm text-slate-500 hover:underline">পাতার তালিকা</button>}>
            <div className="space-y-4">
                <Field label="শিরোনাম (ঐচ্ছিক)" hint="শেয়ার করলে এই লেখাটা দেখাবে">
                    <Input value={title} maxLength={200} onChange={(e) => setTitle(e.target.value)} onBlur={save} onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} />
                </Field>
                {side('previous', parts[at - 1], 'এই খবরের আগের অংশ', 'আগের অংশ জোড়া দিন')}
                {side('next', parts[at + 1], 'এই খবরের বাকি অংশ', 'বাকি অংশ জোড়া দিন')}
                <Button type="button" variant="light" className="w-full text-rose-600" onClick={onRemove}><TrashIcon size={15} /> এই চিহ্ন মুছুন</Button>
            </div>
        </Card>
    );
}

/** Choose the other part of a story among the marked ones of the same day. */
function JoinModal({ side, story, sheets, home, onChoose, onClose }) {
    const own = storyParts(sheets, story.id).map((p) => p.region.id);
    const pages = sheets.map((s) => ({ ...s, regions: s.regions.filter((r) => !own.includes(r.id)) })).filter((s) => s.regions.length)
        // The other part is nearly always on another page
        .sort((a, b) => (a.id === home.id) - (b.id === home.id) || a.number - b.number);

    return (
        <Modal wide title={side === 'next' ? 'বাকি অংশ কোনটা?' : 'আগের অংশ কোনটা?'} onClose={onClose}>
            {pages.length === 0 ? <Empty>অন্য কোনো খবর চিহ্নিত নেই। আগে অন্য পাতায় গিয়ে ওই অংশটার চারপাশে বক্স আঁকুন।</Empty> : pages.map((s) => (
                <section key={s.id} className="mb-5 last:mb-0">
                    <h3 className="mb-2 text-sm font-bold">পৃষ্ঠা {bn(s.number)}</h3>
                    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                        {s.regions.map((r) => (
                            <li key={r.id}>
                                <button type="button" onClick={() => onChoose(r.id)} className="block w-full rounded-lg border-2 border-slate-200 bg-slate-50 p-1.5 text-left hover:border-brand">
                                    <Crop sheet={s} region={r} className="block h-36 w-full" />
                                    <span className="mt-1 line-clamp-1 text-xs text-slate-600">{r.title || `${bn(sheets.find((x) => x.id === s.id).regions.findIndex((x) => x.id === r.id) + 1)} নম্বর খবর`}</span>
                                </button>
                            </li>
                        ))}
                    </ul>
                </section>
            ))}
        </Modal>
    );
}
