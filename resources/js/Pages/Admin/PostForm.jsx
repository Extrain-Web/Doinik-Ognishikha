import { useEffect, useRef, useState } from 'react';
import { Link, router, useForm, usePage, usePoll } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';
import ImageField from '../../Components/Admin/ImageField';
import NewsCard from '../../Components/NewsCard';
import { Badge, Button, Card, Field, Input, Select, StatusBadge, Textarea, Toggle, inputCls, num } from '../../Components/Admin/UI';
import { AlertIcon, ChevronLeftIcon, CloseIcon } from '../../Components/Admin/AdminIcons';
import { DIVISIONS } from '../../data/districts';
import { token } from '../../Components/Admin/upload';
import { bn } from '../../utils';

const TOOLS = [
    ['bold', 'B', 'বোল্ড'],
    ['italic', 'I', 'ইটালিক'],
    ['underline', 'U', 'আন্ডারলাইন'],
    ['formatBlock:H2', 'H2', 'উপশিরোনাম'],
    ['formatBlock:P', '¶', 'সাধারণ লেখা'],
    ['insertUnorderedList', '•', 'তালিকা'],
    ['insertOrderedList', '১.', 'নম্বর তালিকা'],
    ['formatBlock:BLOCKQUOTE', '❝', 'উদ্ধৃতি'],
    ['createLink', '🔗', 'লিংক'],
    ['unlink', '⛓', 'লিংক সরান'],
];

const escape = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Small rich text editor. The server keeps only plain formatting (App\Support\NewsHtml). */
function Editor({ initial, onChange, error }) {
    const ref = useRef(null);
    const start = useRef(initial || '<p><br></p>');
    const changed = () => onChange(ref.current.innerHTML);
    const run = (cmd) => {
        const [name, arg] = cmd.split(':');
        ref.current.focus();
        document.execCommand('defaultParagraphSeparator', false, 'p');
        if (name === 'createLink') {
            const url = prompt('লিংক দিন', 'https://');
            if (url && url !== 'https://') document.execCommand('createLink', false, url);
        } else document.execCommand(name, false, arg);
        changed();
    };
    // Text from Word or another site comes in without its fonts and colours
    const paste = (e) => {
        e.preventDefault();
        const text = e.clipboardData.getData('text/plain').replace(/\r/g, '').trim();
        const lines = text.split(/\n+/).map((l) => l.trim()).filter(Boolean);
        document.execCommand('insertHTML', false, lines.length > 1 ? lines.map((l) => `<p>${escape(l)}</p>`).join('') : escape(text));
        changed();
    };
    return (
        <div className={`overflow-hidden rounded-lg border focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/15 ${error ? 'border-rose-400' : 'border-slate-300'}`}>
            <div className="flex flex-wrap gap-1 border-b border-slate-200 bg-slate-50 p-1.5">
                {TOOLS.map(([cmd, label, title]) => (
                    <button key={cmd} type="button" title={title} aria-label={title} onMouseDown={(e) => { e.preventDefault(); run(cmd); }} className="h-8 min-w-8 rounded-md px-2 text-sm font-bold text-slate-600 hover:bg-white hover:shadow-sm">
                        {label}
                    </button>
                ))}
            </div>
            <div
                ref={ref}
                contentEditable
                suppressContentEditableWarning
                role="textbox"
                aria-multiline="true"
                aria-label="বিস্তারিত"
                onFocus={() => document.execCommand('defaultParagraphSeparator', false, 'p')}
                onInput={changed}
                onPaste={paste}
                onDrop={(e) => e.preventDefault()}
                className="prose-admin min-h-[320px] px-4 py-3 text-[16px] leading-8 outline-none"
                dangerouslySetInnerHTML={{ __html: start.current }}
            />
        </div>
    );
}

function Tags({ value, onChange, error }) {
    const [text, setText] = useState('');
    const add = (t) => {
        const fresh = t.split(/[,،\n]/).map((x) => x.trim().replace(/^#/, '')).filter((x) => x && !value.includes(x));
        if (fresh.length) onChange([...value, ...new Set(fresh)]);
        setText('');
    };
    return (
        <Field as="div" label="ট্যাগ" hint="লিখে Enter বা কমা দিন" error={error}>
            <div className={`${inputCls} flex min-h-10 flex-wrap items-center gap-1.5 !py-1.5`}>
                {value.map((t) => (
                    <span key={t} className="inline-flex items-center gap-1 rounded bg-slate-100 py-0.5 pl-2 pr-1">
                        {t}
                        <button type="button" onClick={() => onChange(value.filter((x) => x !== t))} aria-label={`${t} সরান`} className="text-slate-400 hover:text-rose-600"><CloseIcon size={13} /></button>
                    </span>
                ))}
                <input
                    value={text}
                    onChange={(e) => (/[,،]/.test(e.target.value) ? add(e.target.value) : setText(e.target.value))}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') { e.preventDefault(); add(text); }
                        if (e.key === 'Backspace' && !text && value.length) onChange(value.slice(0, -1));
                    }}
                    onBlur={() => text && add(text)}
                    placeholder={value.length ? '' : 'নির্বাচন, ঢাকা, বাজেট'}
                    aria-label="ট্যাগ"
                    className="min-w-[100px] flex-1 bg-transparent outline-none"
                />
            </div>
        </Field>
    );
}

/** Other categories the story also appears in. The main one is not offered. */
function MoreCategories({ categories, main, value, onChange }) {
    const shown = categories.filter((c) => String(c.id) !== String(main));
    const chosen = shown.filter((c) => value.includes(c.id));
    return (
        <Field as="div" label="আরও যেসব ক্যাটাগরিতে দেখাবে (ঐচ্ছিক)" hint={chosen.length ? `বাছাই: ${chosen.map((c) => c.label.split(' › ').pop()).join(', ')}` : 'একই খবর একাধিক ক্যাটাগরিতে দিতে টিক দিন'}>
            <div className="max-h-52 overflow-y-auto rounded-lg border border-slate-300 p-1.5">
                {shown.map((c) => (
                    <label key={c.id} className="flex cursor-pointer items-center gap-2.5 rounded px-2 py-1.5 text-sm hover:bg-slate-50">
                        <input type="checkbox" className="size-4 accent-brand" checked={value.includes(c.id)} onChange={(ev) => onChange(ev.target.checked ? [...value, c.id] : value.filter((id) => id !== c.id))} />
                        {c.label}
                    </label>
                ))}
            </div>
        </Field>
    );
}

const FLAGS = [['is_lead', 'লিড নিউজ (সবার উপরে বড়)'], ['in_slider', 'স্লাইডারে'], ['is_breaking', 'ব্রেকিং লাইনে (২৪ ঘণ্টা)']];

/**
 * One person at a time: `editing` is the name of someone else who has this story open.
 * Polling it renews our own lock; it is given back when the form is closed.
 */
function useEditLock(id, editing, dirty) {
    const { start, stop } = usePoll(20000, { only: ['editing'] }, { keepAlive: true, autoStart: false });
    useEffect(() => {
        if (!id) return undefined;
        start();
        const path = window.location.pathname;
        const release = () => fetch(`/admin/posts/${id}/editing`, { method: 'DELETE', keepalive: true, headers: { Accept: 'application/json', 'X-XSRF-TOKEN': token() } }).catch(() => {});
        window.addEventListener('pagehide', release);
        return () => {
            stop();
            window.removeEventListener('pagehide', release);
            // The same form opened afresh keeps the lock
            setTimeout(() => window.location.pathname !== path && release(), 300);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    // The other person is done: show their text, unless something unsaved is here
    const waited = useRef(false);
    useEffect(() => {
        if (editing) waited.current = true;
        else if (waited.current) {
            waited.current = false;
            if (!dirty.current) router.visit(window.location.href, { preserveState: false, replace: true });
        }
    }, [editing, dirty]);
}

export default function PostForm({ post, editing, categories, reporters }) {
    const { admin, site, today } = usePage().props;
    const isSuper = admin.role === 'super_admin';
    const isReporter = admin.role === 'reporter';
    const [card, setCard] = useState(false);
    const [timed, setTimed] = useState(Boolean(post?.publish_at && post.status === 'scheduled'));
    const form = useForm({
        title: post?.title ?? '', kicker: post?.kicker ?? '', excerpt: post?.excerpt ?? '', body: post?.body ?? '',
        image: post?.image ?? '', caption: post?.caption ?? '', video_url: post?.video_url ?? '',
        category_id: post?.category_id ?? '', more_categories: post?.more_categories ?? [], division: post?.division ?? '', district: post?.district ?? '', tags: post?.tags ?? [],
        reporter_id: post?.reporter_id ?? '', author: post?.author ?? '',
        is_lead: post?.is_lead ?? false, in_slider: post?.in_slider ?? false, is_breaking: post?.is_breaking ?? false,
        meta_title: post?.meta_title ?? '', meta_description: post?.meta_description ?? '',
        publish_at: post?.publish_at ?? '',
    });
    const { data: d, setData, errors: e, processing } = form;
    const set = (key) => (ev) => setData(key, ev.target.value);

    // Ask before leaving with unsaved text
    const dirty = useRef(false);
    dirty.current = form.isDirty && !processing;
    useEditLock(post?.id, editing, dirty);
    useEffect(() => {
        const close = (ev) => dirty.current && ev.preventDefault();
        window.addEventListener('beforeunload', close);
        const off = router.on('before', ({ detail: { visit } }) => {
            if (visit.method !== 'get' || visit.only?.length || visit.prefetch || !dirty.current) return undefined;
            return confirm('লেখা সেভ করা হয়নি। তবু এই পাতা ছেড়ে যাবেন?');
        });
        return () => {
            window.removeEventListener('beforeunload', close);
            off();
        };
    }, []);

    const send = (action) => {
        if (action === 'draft' && post?.approved && !confirm('খবরটি সাইট থেকে নামিয়ে খসড়ায় রাখবেন?')) return;
        form.transform((data) => ({ ...data, action, stamp: post?.stamp, publish_at: timed ? data.publish_at : null }));
        const options = {
            preserveScroll: true,
            onSuccess: () => form.setDefaults(),
            onError: () => window.scrollTo({ top: 0, behavior: 'smooth' }),
        };
        if (post) form.put(`/admin/posts/${post.id}`, options);
        else form.post('/admin/posts', options);
    };

    const publishLabel = !isSuper ? (post?.approved ? 'এডিট অনুমোদনে পাঠান' : 'অনুমোদনের জন্য পাঠান')
        : timed && d.publish_at && new Date(d.publish_at) > new Date() ? 'সময় নির্ধারণ' : post?.approved ? 'আপডেট করুন' : 'প্রকাশ করুন';
    const category = categories.find((c) => String(c.id) === String(d.category_id))?.label.split(' › ').pop() ?? '';
    const messages = Object.values(e);

    const buttons = (
        <>
            {(isSuper || !post?.approved) && <Button type="button" variant="light" disabled={processing || !!editing} onClick={() => send('draft')}>{post?.approved ? 'সাইট থেকে নামান' : 'খসড়া সেভ'}</Button>}
            <Button type="button" disabled={processing || !!editing} onClick={() => send('publish')}>{processing ? 'সেভ হচ্ছে...' : publishLabel}</Button>
        </>
    );

    return (
        <AdminLayout title={post ? 'খবর এডিট' : 'নতুন খবর'}>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <Link href="/admin/posts" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900"><ChevronLeftIcon size={16} /> {isReporter ? 'আমার খবর' : 'সব খবর'}</Link>
                    <h1 className="mt-1 flex items-center gap-3 text-2xl font-bold text-slate-900">{post ? 'খবর এডিট' : 'নতুন খবর'} {post && <StatusBadge status={post.status} />}</h1>
                </div>
                <div className="flex flex-wrap gap-2">
                    {post && <a href={post.url} target="_blank" rel="noopener" className="inline-flex h-10 items-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 hover:border-slate-400">{post.status === 'published' ? 'সাইটে দেখুন' : 'প্রিভিউ'}</a>}
                    {d.title && <Button type="button" variant="light" onClick={() => setCard(true)}>নিউজ কার্ড</Button>}
                    {buttons}
                </div>
            </div>

            {editing && (
                <div role="status" className="mb-5 flex flex-wrap items-center gap-3 rounded-xl border border-amber-300 bg-amber-50 px-5 py-3 text-sm text-amber-900">
                    <span className="flex-1"><b>{editing}</b> এখন এই খবরে কাজ করছেন। তিনি শেষ না করা পর্যন্ত খবরটি ব্লক থাকবে, তারপর নিজে থেকেই খুলে যাবে।</span>
                    {isSuper && <Button type="button" size="sm" variant="light" onClick={() => confirm(`${editing} এর সেভ না করা লেখা আর সেভ হবে না। তবু আপনি নিতে চান?`) && router.post(`/admin/posts/${post.id}/editing`, {}, { preserveState: false })}>আমি কাজ করব</Button>}
                </div>
            )}
            {messages.length > 0 && (
                <ul role="alert" className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-5 py-3 text-sm text-rose-700">
                    {[...new Set(messages)].map((m) => <li key={m}>{m}</li>)}
                </ul>
            )}
            {post?.review_note && (
                <div className="mb-5 flex gap-3 rounded-xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-800">
                    <AlertIcon className="mt-0.5 shrink-0" />
                    <div><b>সুপার অ্যাডমিন ফেরত দিয়েছেন।</b> <span className="whitespace-pre-line">কারণ: {post.review_note}</span><br />ঠিক করে আবার পাঠাতে পারেন।</div>
                </div>
            )}
            {post?.revision_status && (
                <div className="mb-5 flex flex-wrap items-center gap-3 rounded-xl border border-blue-200 bg-blue-50 px-5 py-3 text-sm text-blue-900">
                    {isSuper ? (
                        <>এই খবরের একটা এডিট {post.revision_status === 'pending' ? 'অনুমোদনের অপেক্ষায়' : 'ফেরত দেওয়া'} আছে। নিচে সাইটের এখনকার লেখা। {post.revision_status === 'pending' && <Link href={`/admin/approvals/${post.id}`} className="font-bold underline">এডিটটা দেখুন</Link>}</>
                    ) : (
                        <>নিচে আপনার এডিট করা লেখা, এখনো সাইটে আসেনি। <button type="button" onClick={() => confirm('এডিটটি বাদ দিয়ে সাইটের লেখায় ফিরে যাবেন?') && router.delete(`/admin/posts/${post.id}/revision`, { preserveState: false })} className="font-bold underline">এডিট বাদ দিন</button></>
                    )}
                </div>
            )}

            <div inert={!!editing} className={`grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px] ${editing ? 'opacity-60' : ''}`}>
                <div className="space-y-5">
                    <Card>
                        <div className="space-y-4">
                            <Field label="শিরোনাম" error={e.title} hint={`${bn([...d.title].length)} অক্ষর • ৬০–৯০ অক্ষরের শিরোনাম সার্চে ভালো দেখায়`}>
                                <input value={d.title} onChange={set('title')} placeholder="খবরের শিরোনাম লিখুন" maxLength={250} className={`${inputCls} h-12 w-full font-heading text-lg`} />
                            </Field>
                            <Field label="উপ-শিরোনাম (ঐচ্ছিক)" error={e.kicker}>
                                <Input placeholder="শিরোনামের উপরে ছোট লেখা, যেমন: বিশেষ প্রতিবেদন" value={d.kicker} onChange={set('kicker')} maxLength={100} />
                            </Field>
                            <Field label="সারসংক্ষেপ (ঐচ্ছিক)" error={e.excerpt} hint="তালিকা ও শেয়ারে দেখাবে। খালি রাখলে খবরের প্রথম অংশ দেখাবে।">
                                <Textarea rows={2} value={d.excerpt} onChange={set('excerpt')} maxLength={600} placeholder="দুই লাইনে খবরের মূল কথা" />
                            </Field>
                            <Field as="div" label="বিস্তারিত" error={e.body}>
                                <Editor initial={d.body} onChange={(html) => setData('body', html)} error={e.body} />
                            </Field>
                            <Tags value={d.tags} onChange={(t) => setData('tags', t)} error={e.tags} />
                        </div>
                    </Card>

                    <Card title="SEO ও শেয়ার (ঐচ্ছিক)">
                        <div className="grid gap-4">
                            <Field label="মেটা শিরোনাম" hint="খালি রাখলে খবরের শিরোনাম" error={e.meta_title}><Input value={d.meta_title} onChange={set('meta_title')} /></Field>
                            <Field label="মেটা বিবরণ" hint="খালি রাখলে সারসংক্ষেপ" error={e.meta_description}><Textarea rows={2} value={d.meta_description} onChange={set('meta_description')} maxLength={300} /></Field>
                        </div>
                        {d.title && (
                            <div className="mt-4 rounded-lg border border-slate-200 p-3">
                                <p className="text-xs text-slate-500">গুগলে যেভাবে দেখাবে</p>
                                <p className="mt-1 line-clamp-1 text-[17px] text-[#1a0dab]">{d.meta_title || d.title}</p>
                                <p className="text-xs text-emerald-700">{post?.url ?? `${window.location.origin}/news/...`}</p>
                                <p className="line-clamp-2 text-sm text-slate-600">{d.meta_description || d.excerpt}</p>
                            </div>
                        )}
                    </Card>
                </div>

                <div className="space-y-5">
                    <Card title="প্রকাশ">
                        <div className="space-y-4">
                            {(isSuper || !post?.approved) && (
                                <>
                                    <div className="flex items-center justify-between gap-3 text-sm">
                                        প্রকাশের সময় নিজে দেব
                                        <Toggle checked={timed} onChange={setTimed} label="প্রকাশের সময় নিজে দেব" />
                                    </div>
                                    {timed
                                        ? <Field label="প্রকাশের সময়" hint="পরের সময় দিলে তখন নিজে থেকে সাইটে আসবে" error={e.publish_at}><Input type="datetime-local" value={d.publish_at} onChange={set('publish_at')} /></Field>
                                        : !post?.approved && <p className="text-xs text-slate-500">{isSuper ? 'প্রকাশ চাপলেই সাইটে চলে যাবে।' : 'সুপার অ্যাডমিন অনুমোদন দিলেই সাইটে চলে যাবে।'}</p>}
                                </>
                            )}
                            {!isSuper && post?.approved && <p className="text-xs text-slate-500">খবরটি অনুমোদিত। বদলালে আবার অনুমোদন লাগবে, ততক্ষণ সাইটে আগের লেখাই থাকবে।</p>}
                            {post && <p className="text-xs text-slate-500">মোট ভিউ: <b className="text-slate-800">{num(post.views)}</b> • {post.time}</p>}
                        </div>
                    </Card>

                    <Card title="ফিচার ছবি">
                        <ImageField value={d.image} onChange={(v) => setData('image', v)} error={e.image} />
                        <Input className="mt-3" placeholder="ছবির ক্যাপশন" value={d.caption} onChange={set('caption')} maxLength={250} aria-label="ছবির ক্যাপশন" />
                    </Card>

                    <Card title="ক্যাটাগরি ও এলাকা">
                        <div className="space-y-4">
                            <Field label="মূল ক্যাটাগরি" error={e.category_id}>
                                <Select value={d.category_id} onChange={set('category_id')}>
                                    <option value="">বাছাই করুন</option>
                                    {categories.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                                </Select>
                            </Field>
                            <MoreCategories categories={categories} main={d.category_id} value={d.more_categories} onChange={(v) => setData('more_categories', v)} />
                            <div className="grid grid-cols-2 gap-3">
                                <Field label="বিভাগ">
                                    <Select value={d.division} onChange={(ev) => setData((x) => ({ ...x, division: ev.target.value, district: '' }))}>
                                        <option value="">নেই</option>
                                        {DIVISIONS.map((v) => <option key={v.slug} value={v.slug}>{v.name}</option>)}
                                    </Select>
                                </Field>
                                <Field label="জেলা">
                                    <Select value={d.district} onChange={set('district')} disabled={!d.division}>
                                        <option value="">বাছাই</option>
                                        {DIVISIONS.find((v) => v.slug === d.division)?.districts.map((v) => <option key={v}>{v}</option>)}
                                    </Select>
                                </Field>
                            </div>
                        </div>
                    </Card>

                    {!isReporter && (
                        <Card title="রিপোর্টার">
                            <div className="space-y-4">
                                <Field label="কার নামে যাবে" error={e.reporter_id} hint={reporters.length === 0 ? 'এখনো কোনো রিপোর্টার যোগ করা হয়নি' : 'বাছাই করলে ভিউ তার হিসাবে যোগ হবে'}>
                                    <Select value={d.reporter_id} onChange={set('reporter_id')}>
                                        <option value="">কোনো রিপোর্টারের নামে না</option>
                                        {reporters.map((r) => <option key={r.id} value={r.id}>{r.name}{r.designation ? `, ${r.designation}` : ''}</option>)}
                                    </Select>
                                </Field>
                                {!d.reporter_id && (
                                    <Field label="লেখকের জায়গায় যা দেখাবে" error={e.author}>
                                        <Input list="authors" value={d.author} onChange={set('author')} placeholder="নিজস্ব প্রতিবেদক" maxLength={100} />
                                        <datalist id="authors">{['নিজস্ব প্রতিবেদক', 'স্টাফ রিপোর্টার', 'অনলাইন ডেস্ক', 'জেলা প্রতিনিধি', 'ক্রীড়া প্রতিবেদক', 'বিনোদন প্রতিবেদক'].map((a) => <option key={a} value={a} />)}</datalist>
                                    </Field>
                                )}
                            </div>
                        </Card>
                    )}

                    <Card title="হোমপেজে কোথায় দেখাবে" action={!isSuper && <Badge>প্রস্তাব</Badge>}>
                        <ul className="space-y-3 text-sm">
                            {FLAGS.map(([k, l]) => (
                                <li key={k} className="flex items-center justify-between gap-3">
                                    {l}
                                    <Toggle checked={d[k]} onChange={(v) => setData(k, v)} label={l} />
                                </li>
                            ))}
                        </ul>
                    </Card>

                    <Card title="ভিডিও (ঐচ্ছিক)">
                        <Field label="ইউটিউব লিংক" error={e.video_url} hint="ছবির জায়গায় ভিডিও চলবে"><Input value={d.video_url} onChange={set('video_url')} placeholder="https://www.youtube.com/watch?v=..." /></Field>
                    </Card>
                </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">{buttons}</div>

            {card && <NewsCard edit item={{ id: post?.id ?? 'new', title: d.title, image: d.image || '/images/no-photo.svg', category: category || site.name, date: post ? post.time.split(',')[0] : today }} onClose={() => setCard(false)} />}
        </AdminLayout>
    );
}
