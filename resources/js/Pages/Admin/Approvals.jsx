import { Link } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';
import { Badge, Button, Card, Empty, PageHeader } from '../../Components/Admin/UI';
import { bn } from '../../utils';

export default function Approvals({ posts }) {
    return (
        <AdminLayout title="অনুমোদন">
            <PageHeader title="অনুমোদন" subtitle={posts.length ? `${bn(posts.length)}টি খবর আপনার সিদ্ধান্তের অপেক্ষায়` : 'অ্যাডমিন আর রিপোর্টারের খবর এখান থেকে সাইটে যায়'} />
            <Card bodyClass="p-0">
                {posts.length === 0 && <Empty>এখন কোনো খবর অপেক্ষায় নেই।</Empty>}
                <ul className="divide-y divide-slate-100">
                    {posts.map((p) => (
                        <li key={p.id} className="flex flex-wrap items-center gap-4 px-5 py-4 hover:bg-slate-50">
                            <img src={p.image} alt="" className="h-16 w-24 shrink-0 rounded-md object-cover" loading="lazy" />
                            <div className="min-w-[200px] flex-1">
                                <Link href={`/admin/approvals/${p.id}`} className="line-clamp-2 font-semibold hover:text-brand">{p.title}</Link>
                                <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                                    {p.edit ? <Badge tone="amber">প্রকাশিত খবরে এডিট</Badge> : <Badge tone="blue">নতুন খবর</Badge>}
                                    <span>{p.category}</span>
                                    <span>পাঠিয়েছেন: <b className="text-slate-700">{p.writer ?? 'অজানা'}</b> ({p.role})</span>
                                    <span>{p.time}</span>
                                </p>
                            </div>
                            <Button href={`/admin/approvals/${p.id}`} size="sm" variant="dark">পড়ে সিদ্ধান্ত দিন</Button>
                        </li>
                    ))}
                </ul>
            </Card>
        </AdminLayout>
    );
}
