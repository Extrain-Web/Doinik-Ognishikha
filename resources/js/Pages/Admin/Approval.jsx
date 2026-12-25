import { useState } from 'react';
import { Link, useForm } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';
import { Badge, Button, Card, Field, Textarea } from '../../Components/Admin/UI';
import { CheckIcon, ChevronLeftIcon, EditIcon } from '../../Components/Admin/AdminIcons';

/** Blocks come cleaned from the server (NewsHtml). */
const Story = ({ blocks }) => blocks.map((html, i) => <div key={i} className="story mb-4 leading-8" dangerouslySetInnerHTML={{ __html: html }} />);

export default function Approval({ post }) {
    const [old, setOld] = useState(false);
    const [rejecting, setRejecting] = useState(false);
    const form = useForm({ note: '' });
    const send = (action) => {
        form.transform((d) => ({ ...d, stamp: post.stamp }));
        form.post(`/admin/approvals/${post.id}/${action}`, { preserveScroll: true });
    };

    return (
        <AdminLayout title="অনুমোদন">
            <Link href="/admin/approvals" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900"><ChevronLeftIcon size={16} /> অপেক্ষার তালিকা</Link>
            <div className="mt-3 grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
                <Card>
                    <article className="mx-auto max-w-[760px] text-[17px]">
                        {post.old && (
                            <div className="mb-5 flex flex-wrap items-center gap-2 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-900">
                                <span className="flex-1">{post.changed.length ? <>যা বদলেছে: <b>{post.changed.join(', ')}</b></> : 'কোনো কিছু বদলায়নি।'}</span>
                                <Button type="button" size="sm" variant="light" onClick={() => setOld((o) => !o)}>{old ? 'নতুন লেখা দেখুন' : 'সাইটের এখনকার লেখা দেখুন'}</Button>
                            </div>
                        )}
                        {old ? (
                            <>
                                <Badge>এখন সাইটে যা আছে</Badge>
                                <h1 className="mb-5 mt-3 font-heading text-3xl font-bold leading-snug">{post.old.title}</h1>
                                <Story blocks={post.old.body} />
                            </>
                        ) : (
                            <>
                                {post.kicker && <p className="text-base text-brand">{post.kicker}</p>}
                                <h1 className="font-heading text-3xl font-bold leading-snug">{post.title}</h1>
                                <p className="mt-3 text-sm text-slate-500">{post.author} • {post.category}{post.district && ` • ${post.district}`}</p>
                                <figure className="my-5">
                                    <img src={post.image} alt="" className="aspect-video w-full rounded-lg object-cover" />
                                    {post.caption && <figcaption className="mt-1.5 text-sm text-slate-500">{post.caption}</figcaption>}
                                </figure>
                                {post.excerpt && <p className="mb-5 border-l-4 border-slate-200 pl-4 text-base text-slate-600">{post.excerpt}</p>}
                                <Story blocks={post.body} />
                            </>
                        )}
                    </article>
                </Card>

                <div className="space-y-5 xl:sticky xl:top-20 xl:self-start">
                    <Card title="আপনার সিদ্ধান্ত">
                        <div className="space-y-3">
                            <Button type="button" className="w-full" disabled={form.processing} onClick={() => send('approve')}><CheckIcon size={16} /> {post.old ? 'এডিট অনুমোদন করুন' : post.planned ? 'অনুমোদন করুন' : 'অনুমোদন করে প্রকাশ করুন'}</Button>
                            {!post.old && <Button href={`/admin/posts/${post.id}/edit`} variant="light" className="w-full"><EditIcon size={16} /> নিজে ঠিক করে প্রকাশ</Button>}
                            {rejecting ? (
                                <form onSubmit={(e) => { e.preventDefault(); send('reject'); }} className="space-y-2">
                                    <Field label="ফেরত দেওয়ার কারণ" hint="লেখক নোটিফিকেশনে দেখতে পাবেন" error={form.errors.note}><Textarea rows={4} autoFocus value={form.data.note} onChange={(e) => form.setData('note', e.target.value)} maxLength={1000} /></Field>
                                    <div className="flex gap-2">
                                        <Button variant="dark" className="flex-1" disabled={form.processing}>ফেরত দিন</Button>
                                        <Button type="button" variant="ghost" onClick={() => setRejecting(false)}>বাতিল</Button>
                                    </div>
                                </form>
                            ) : (
                                <Button type="button" variant="light" className="w-full !text-rose-600" onClick={() => setRejecting(true)}>কারণ লিখে ফেরত দিন</Button>
                            )}
                        </div>
                    </Card>
                    <Card title="তথ্য">
                        <dl className="space-y-2.5 text-sm">
                            {[
                                ['পাঠিয়েছেন', `${post.writer ?? 'অজানা'} (${post.role ?? ''})`],
                                ['কখন', post.time],
                                ['নির্ধারিত সময়', post.planned],
                                ['ট্যাগ', post.tags.join(', ')],
                                ['হোমপেজে', post.flags.join(', ')],
                                ['ভিডিও', post.video_url],
                            ].filter(([, v]) => v).map(([k, v]) => (
                                <div key={k} className="flex gap-3"><dt className="w-24 shrink-0 text-slate-500">{k}</dt><dd className="min-w-0 break-words font-medium">{v}</dd></div>
                            ))}
                        </dl>
                    </Card>
                </div>
            </div>
        </AdminLayout>
    );
}
