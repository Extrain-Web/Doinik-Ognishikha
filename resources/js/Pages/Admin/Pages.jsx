import { useState } from 'react';
import AdminLayout from '../../Layouts/AdminLayout';
import { Button, Card, DemoForm, Field, Input, PageHeader, Textarea } from '../../Components/Admin/UI';
import { EyeIcon, FileIcon } from '../../Components/Admin/AdminIcons';
import { bn } from '../../utils';

const LINKS = { about: '/about', privacy: '/privacy-policy', terms: '/terms', advertise: '/advertise' };

export default function Pages({ pages }) {
    const [current, setCurrent] = useState(pages[0]?.key);
    const page = pages.find((p) => p.key === current);

    return (
        <AdminLayout title="পেজ">
            <PageHeader title="পেজ" subtitle="ফুটারের তথ্য পাতাগুলোর লেখা" />
            <div className="grid gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
                <Card bodyClass="p-2">
                    {pages.map((p) => (
                        <button key={p.key} onClick={() => setCurrent(p.key)} className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm ${p.key === current ? 'bg-slate-900 text-white' : 'hover:bg-slate-50'}`}>
                            <FileIcon size={16} />
                            <span className="flex-1 font-semibold">{p.title}</span>
                            <span className={`text-xs ${p.key === current ? 'text-slate-300' : 'text-slate-400'}`}>{bn(p.sections)} অংশ</span>
                        </button>
                    ))}
                    <p className="mt-2 px-3 pb-2 text-xs text-slate-500">যোগাযোগ পেজের তথ্য আসে সেটিংসের "যোগাযোগ" থেকে।</p>
                </Card>
                {page && (
                    <Card key={page.key} title={page.title} action={<a href={LINKS[page.key]} target="_blank" rel="noopener" className="inline-flex items-center gap-1 text-sm text-brand hover:underline"><EyeIcon size={15} /> দেখুন</a>}>
                        <DemoForm className="space-y-4">
                            {(processing) => (
                                <>
                                    <Field label="শিরোনাম"><Input defaultValue={page.title} /></Field>
                                    <Field label="ভূমিকা" hint=":name, :email, :phone লিখলে সেটিংসের তথ্য বসে যায়"><Textarea rows={4} defaultValue={page.intro} /></Field>
                                    <Field label="বিস্তারিত"><Textarea rows={10} placeholder="অংশের শিরোনাম আর লেখা..." defaultValue={`এই পাতায় ${bn(page.sections)}টি অংশ আছে। ব্যাকএন্ড যুক্ত হলে প্রতিটি অংশ এখান থেকে আলাদাভাবে বদলানো যাবে।`} /></Field>
                                    <div className="text-right"><Button disabled={processing}>সেভ করুন</Button></div>
                                </>
                            )}
                        </DemoForm>
                    </Card>
                )}
            </div>
        </AdminLayout>
    );
}
