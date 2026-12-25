import { useState } from 'react';
import { Link } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';
import StaffForm from '../../Components/Admin/StaffForm';
import { Avatar, Badge, Button, Card, Empty, Input, PageHeader, num } from '../../Components/Admin/UI';
import { EditIcon, PlusIcon } from '../../Components/Admin/AdminIcons';
import { DIVISIONS } from '../../data/districts';
import { bn } from '../../utils';

const place = (p) => [p.district, DIVISIONS.find((d) => d.slug === p.division)?.name].filter((x, i, a) => x && a.indexOf(x) === i).join(', ');

function Table({ people, onEdit }) {
    return (
        <div className="overflow-x-auto">
            <table className="w-full text-sm">
                <thead className="bg-slate-50 text-left text-xs text-slate-500">
                    <tr>
                        <th className="px-5 py-3 font-semibold">নাম</th><th className="px-3 font-semibold">কোথায়</th><th className="px-3 font-semibold">বিষয়</th>
                        <th className="px-3 text-right font-semibold">খবর</th><th className="px-3 text-right font-semibold">মোট ভিউ</th><th className="px-3 font-semibold">শেষ খবর</th><th className="px-5" />
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {people.map((p) => (
                        <tr key={p.id} className={`hover:bg-slate-50 ${p.active ? '' : 'opacity-60'}`}>
                            <td className="px-5 py-3">
                                <div className="flex min-w-[190px] items-center gap-3">
                                    <Avatar person={p} />
                                    <div>
                                        <Link href={`/admin/staff/${p.id}`} className="font-semibold hover:text-brand">{p.name}</Link> {!p.active && <Badge>বন্ধ</Badge>}
                                        <p className="text-xs text-slate-500">{p.designation || p.role_label}</p>
                                    </div>
                                </div>
                            </td>
                            <td className="whitespace-nowrap px-3 text-slate-600">{place(p) || '-'}</td>
                            <td className="px-3 text-slate-600">{p.beat || '-'}</td>
                            <td className="px-3 text-right font-semibold">{num(p.posts)}</td>
                            <td className="px-3 text-right font-semibold">{num(p.views)}</td>
                            <td className="whitespace-nowrap px-3 text-slate-600">{p.last ?? '-'}</td>
                            <td className="px-5"><div className="flex justify-end gap-2">
                                <Button href={`/admin/staff/${p.id}`} size="sm" variant="light">হিসাব দেখুন</Button>
                                <button onClick={() => onEdit(p)} className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-blue-600" title="এডিট" aria-label={`${p.name} এডিট`}><EditIcon size={16} /></button>
                            </div></td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default function Staff({ people }) {
    const [editing, setEditing] = useState(null); // a person, or 'new'
    const [q, setQ] = useState('');
    const match = (p) => [p.name, p.designation, p.beat, p.phone, p.email, place(p)].join(' ').toLowerCase().includes(q.trim().toLowerCase());
    const reporters = people.filter((p) => p.role === 'reporter');
    const admins = people.filter((p) => p.role === 'admin');
    const shown = reporters.filter(match);

    return (
        <AdminLayout title="রিপোর্টার">
            <PageHeader title="রিপোর্টার" subtitle={`${bn(reporters.length)} জন রিপোর্টার • কে কত খবর করেছেন, কত মানুষ পড়েছে`}>
                <Button onClick={() => setEditing('new')}><PlusIcon size={16} /> নতুন রিপোর্টার</Button>
            </PageHeader>
            <Card bodyClass="p-0">
                {reporters.length > 5 && <div className="border-b border-slate-100 p-4"><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="নাম, জেলা বা বিষয় দিয়ে খুঁজুন" className="max-w-sm" /></div>}
                {shown.length ? <Table people={shown} onEdit={setEditing} /> : <Empty>{reporters.length ? 'কাউকে পাওয়া যায়নি।' : 'এখনো কোনো রিপোর্টার নেই। "নতুন রিপোর্টার" থেকে যোগ করুন।'}</Empty>}
            </Card>
            {admins.length > 0 && <Card className="mt-5" title="অ্যাডমিন" bodyClass="p-0"><Table people={admins} onEdit={setEditing} /></Card>}
            {editing && <StaffForm person={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />}
        </AdminLayout>
    );
}
