import { useState } from 'react';
import { router } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';
import { Badge, Button, Card, Empty, PageHeader } from '../../Components/Admin/UI';
import { MailIcon, PhoneIcon, TrashIcon } from '../../Components/Admin/AdminIcons';
import { bn } from '../../utils';

export default function Messages({ messages }) {
    const [filter, setFilter] = useState('all');
    const [openId, setOpenId] = useState(messages[0]?.id ?? null);
    const list = messages.filter((m) => filter === 'all' || !m.read);
    const open = messages.find((m) => m.id === openId);
    const unread = messages.filter((m) => !m.read).length;

    const show = (m) => {
        setOpenId(m.id);
        if (!m.read) router.post(`/admin/messages/${m.id}/read`, {}, { preserveScroll: true, preserveState: true });
    };

    return (
        <AdminLayout title="মেসেজ">
            <PageHeader title="মেসেজ" subtitle={`যোগাযোগ ফর্ম থেকে আসা • ${bn(unread)}টি না-পড়া`} />
            {messages.length === 0 ? (
                <Card><Empty>এখনো কোনো মেসেজ আসেনি। সাইটের যোগাযোগ পেজ থেকে মেসেজ এলে এখানে দেখাবে।</Empty></Card>
            ) : (
                <div className="grid gap-5 lg:grid-cols-[380px_minmax(0,1fr)]">
                    <Card bodyClass="p-0">
                        <div className="flex gap-1 border-b border-slate-100 p-2">
                            {[['all', 'সব'], ['unread', 'না-পড়া']].map(([k, l]) => (
                                <button key={k} onClick={() => setFilter(k)} className={`rounded-md px-3 py-1.5 text-sm font-semibold ${filter === k ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>{l}</button>
                            ))}
                        </div>
                        <ul className="divide-y divide-slate-100">
                            {list.map((m) => (
                                <li key={m.id}>
                                    <button onClick={() => show(m)} className={`flex w-full gap-3 px-4 py-3 text-left ${m.id === openId ? 'bg-slate-50' : 'hover:bg-slate-50'}`}>
                                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-slate-100 font-bold text-slate-600">{m.name.charAt(0)}</span>
                                        <span className="min-w-0 flex-1">
                                            <span className="flex items-center gap-2">
                                                <span className={`truncate text-sm ${m.read ? '' : 'font-bold'}`}>{m.name}</span>
                                                {!m.read && <span className="h-2 w-2 rounded-full bg-brand" />}
                                                <span className="ml-auto shrink-0 text-[11px] text-slate-400">{m.time}</span>
                                            </span>
                                            <span className="block truncate text-sm text-slate-600">{m.subject}</span>
                                        </span>
                                    </button>
                                </li>
                            ))}
                            {list.length === 0 && <Empty>সব মেসেজ পড়া হয়েছে।</Empty>}
                        </ul>
                    </Card>
                    {open && (
                        <Card title={open.subject} action={open.read ? <Badge>পড়া</Badge> : <Badge tone="red">নতুন</Badge>}>
                            <div className="mb-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600">
                                <span className="font-semibold text-slate-900">{open.name}</span>
                                <a href={`mailto:${open.email}`} className="inline-flex items-center gap-1.5 hover:text-brand"><MailIcon size={15} /> {open.email}</a>
                                {open.phone && <a href={`tel:${open.phone}`} className="inline-flex items-center gap-1.5 hover:text-brand"><PhoneIcon size={15} /> {open.phone}</a>}
                                <span className="text-slate-400">{open.time}</span>
                            </div>
                            <p className="whitespace-pre-line leading-7">{open.message}</p>
                            <div className="mt-6 flex flex-wrap gap-2">
                            <a href={`mailto:${open.email}?subject=${encodeURIComponent('Re: ' + open.subject)}`} className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-dark">
                                <MailIcon size={16} /> ইমেইলে উত্তর দিন
                            </a>
                            <Button variant="light" className="!text-rose-600" onClick={() => confirm('মেসেজটি মুছে ফেলবেন?') && router.delete(`/admin/messages/${open.id}`, { preserveScroll: true, onSuccess: () => setOpenId(null) })}><TrashIcon size={16} /> মুছুন</Button>
                            </div>
                        </Card>
                    )}
                </div>
            )}
        </AdminLayout>
    );
}
