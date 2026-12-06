import { useRef, useState } from 'react';
import { Link } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';
import { Button, Card, DemoForm, Field, Input, Select, Textarea, Toggle, inputCls, num } from '../../Components/Admin/UI';
import { ChevronLeftIcon, ImageIcon, UploadIcon } from '../../Components/Admin/AdminIcons';
import { DIVISIONS } from '../../data/districts';
import { bn } from '../../utils';

const TOOLS = [
    ['bold', 'B', 'বোল্ড'],
    ['italic', 'I', 'ইটালিক'],
    ['underline', 'U', 'আন্ডারলাইন'],
    ['formatBlock:H2', 'H2', 'উপশিরোনাম'],
    ['insertUnorderedList', '•', 'তালিকা'],
    ['formatBlock:BLOCKQUOTE', '❝', 'উদ্ধৃতি'],
    ['createLink', '🔗', 'লিংক'],
];

/** Simple rich text editor (contentEditable). A full editor can replace it with the backend. */
function Editor({ initial }) {
    const ref = useRef(null);
    const run = (cmd) => {
        const [name, arg] = cmd.split(':');
        if (name === 'createLink') {
            const url = prompt('লিংক দিন');
            if (url) document.execCommand('createLink', false, url);
        } else document.execCommand(name, false, arg);
        ref.current?.focus();
    };
    return (
        <div className="overflow-hidden rounded-lg border border-slate-300 focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/15">
            <div className="flex flex-wrap gap-1 border-b border-slate-200 bg-slate-50 p-1.5">
                {TOOLS.map(([cmd, label, title]) => (
                    <button key={cmd} type="button" title={title} onMouseDown={(e) => { e.preventDefault(); run(cmd); }} className="h-8 min-w-8 rounded-md px-2 text-sm font-bold text-slate-600 hover:bg-white hover:shadow-sm">
                        {label}
                    </button>
                ))}
            </div>
            <div
                ref={ref}
                contentEditable
                suppressContentEditableWarning
                className="prose-admin min-h-[320px] px-4 py-3 text-[16px] leading-8 outline-none"
                dangerouslySetInnerHTML={{ __html: initial }}
            />
        </div>
    );
}

export default function PostForm({ post, categories }) {
    const [image, setImage] = useState(post?.image ?? null);
    const [title, setTitle] = useState(post?.title ?? '');
    const [status, setStatus] = useState(post?.status ?? 'draft');
    const [division, setDivision] = useState('');
    const [flags, setFlags] = useState({ lead: false, slider: false, breaking: false, trending: false });
    const body = post ? post.body.map((p) => `<p>${p}</p>`).join('') : '<p></p>';

    const pick = (e) => {
        const file = e.target.files?.[0];
        if (file) setImage(URL.createObjectURL(file));
    };

    return (
        <AdminLayout title={post ? 'খবর এডিট' : 'নতুন খবর'}>
            <DemoForm>
                {(processing) => (
                    <>
                        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <Link href="/admin/posts" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900"><ChevronLeftIcon size={16} /> সব খবর</Link>
                                <h1 className="mt-1 text-2xl font-bold text-slate-900">{post ? 'খবর এডিট' : 'নতুন খবর'}</h1>
                            </div>
                            <div className="flex gap-2">
                                {post && <a href={post.url} target="_blank" rel="noopener" className="inline-flex h-10 items-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 hover:border-slate-400">প্রিভিউ</a>}
                                <Button variant="light" disabled={processing}>খসড়া সেভ</Button>
                                <Button disabled={processing}>{status === 'scheduled' ? 'সময় নির্ধারণ' : 'প্রকাশ করুন'}</Button>
                            </div>
                        </div>

                        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
                            <div className="space-y-5">
                                <Card>
                                    <div className="space-y-4">
                                        <Field label="শিরোনাম" hint={`${bn(title.length)} অক্ষর • ৬০–৯০ অক্ষরের শিরোনাম সার্চে ভালো দেখায়`}>
                                            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="খবরের শিরোনাম লিখুন" className={`${inputCls} h-12 w-full font-heading text-lg`} />
                                        </Field>
                                        <Field label="উপ-শিরোনাম (ঐচ্ছিক)">
                                            <Input placeholder="শিরোনামের উপরে ছোট লেখা, যেমন: বিশেষ প্রতিবেদন" defaultValue={post?.kicker ?? ''} />
                                        </Field>
                                        <Field label="সারসংক্ষেপ" hint="তালিকা ও শেয়ারে দেখাবে">
                                            <Textarea rows={2} defaultValue={post?.excerpt ?? ''} placeholder="দুই লাইনে খবরের মূল কথা" />
                                        </Field>
                                        <div>
                                            <span className="mb-1.5 block text-sm font-semibold text-slate-700">বিস্তারিত</span>
                                            <Editor initial={body} />
                                        </div>
                                    </div>
                                </Card>

                                <Card title="SEO ও শেয়ার">
                                    <div className="grid gap-4 md:grid-cols-2">
                                        <Field label="মেটা শিরোনাম"><Input defaultValue={post?.title ?? ''} /></Field>
                                        <Field label="ট্যাগ" hint="কমা দিয়ে আলাদা করুন"><Input placeholder="নির্বাচন, ঢাকা, বাজেট" /></Field>
                                        <Field label="মেটা বিবরণ" className="md:col-span-2"><Textarea rows={2} defaultValue={post?.excerpt ?? ''} /></Field>
                                    </div>
                                    {title && (
                                        <div className="mt-4 rounded-lg border border-slate-200 p-3">
                                            <p className="text-xs text-slate-500">গুগলে যেভাবে দেখাবে</p>
                                            <p className="mt-1 line-clamp-1 text-[17px] text-[#1a0dab]">{title}</p>
                                            <p className="text-xs text-emerald-700">{post?.url ?? `${window.location.origin}/news/...`}</p>
                                        </div>
                                    )}
                                </Card>
                            </div>

                            <div className="space-y-5">
                                <Card title="প্রকাশ">
                                    <div className="space-y-4">
                                        <Field label="অবস্থা">
                                            <Select value={status} onChange={(e) => setStatus(e.target.value)}>
                                                <option value="draft">খসড়া</option>
                                                <option value="published">প্রকাশিত</option>
                                                <option value="scheduled">নির্ধারিত সময়ে প্রকাশ</option>
                                            </Select>
                                        </Field>
                                        {status === 'scheduled' && <Field label="প্রকাশের সময়"><Input type="datetime-local" /></Field>}
                                        <Field label="লেখক">
                                            <Select defaultValue={post?.author}>
                                                {['নিজস্ব প্রতিবেদক', 'স্টাফ রিপোর্টার', 'অনলাইন ডেস্ক', 'জেলা প্রতিনিধি'].map((a) => <option key={a}>{a}</option>)}
                                            </Select>
                                        </Field>
                                        {post && <p className="text-xs text-slate-500">মোট ভিউ: <b className="text-slate-800">{num(post.views)}</b> • প্রকাশ: {post.time}</p>}
                                    </div>
                                </Card>

                                <Card title="ফিচার ছবি">
                                    <label className="group relative block cursor-pointer overflow-hidden rounded-lg border-2 border-dashed border-slate-300 hover:border-brand">
                                        {image ? (
                                            <img src={image} alt="" className="aspect-video w-full object-cover" />
                                        ) : (
                                            <span className="flex aspect-video flex-col items-center justify-center gap-2 text-sm text-slate-500">
                                                <ImageIcon size={28} /> ছবি বাছাই করুন
                                            </span>
                                        )}
                                        {image && <span className="absolute inset-0 hidden items-center justify-center bg-slate-900/50 text-sm font-semibold text-white group-hover:flex"><UploadIcon size={18} /> বদলান</span>}
                                        <input type="file" accept="image/*" onChange={pick} className="sr-only" />
                                    </label>
                                    <Input className="mt-3" placeholder="ছবির ক্যাপশন" />
                                </Card>

                                <Card title="ক্যাটাগরি ও এলাকা">
                                    <div className="space-y-4">
                                        <Field label="ক্যাটাগরি">
                                            <Select defaultValue={post?.category}>{categories.map((c) => <option key={c}>{c}</option>)}</Select>
                                        </Field>
                                        <div className="grid grid-cols-2 gap-3">
                                            <Field label="বিভাগ">
                                                <Select value={division} onChange={(e) => setDivision(e.target.value)}>
                                                    <option value="">নেই</option>
                                                    {DIVISIONS.map((d) => <option key={d.slug} value={d.slug}>{d.name}</option>)}
                                                </Select>
                                            </Field>
                                            <Field label="জেলা">
                                                <Select disabled={!division}>
                                                    <option value="">বাছাই</option>
                                                    {DIVISIONS.find((d) => d.slug === division)?.districts.map((d) => <option key={d}>{d}</option>)}
                                                </Select>
                                            </Field>
                                        </div>
                                    </div>
                                </Card>

                                <Card title="হোমপেজে কোথায় দেখাবে">
                                    <ul className="space-y-3 text-sm">
                                        {[['lead', 'লিড নিউজ (সবার উপরে বড়)'], ['slider', 'স্লাইডারে'], ['breaking', 'ব্রেকিং নিউজে'], ['trending', 'ট্রেন্ডিং']].map(([k, l]) => (
                                            <li key={k} className="flex items-center justify-between gap-3">
                                                {l}
                                                <Toggle checked={flags[k]} onChange={(v) => setFlags((f) => ({ ...f, [k]: v }))} label={l} />
                                            </li>
                                        ))}
                                    </ul>
                                </Card>

                                <Card title="ভিডিও (ঐচ্ছিক)">
                                    <Input placeholder="ইউটিউব লিংক" />
                                </Card>
                            </div>
                        </div>
                    </>
                )}
            </DemoForm>
        </AdminLayout>
    );
}
