import { useForm } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';
import ImageField from '../../Components/Admin/ImageField';
import { Button, Card, Field, Input, PageHeader, Textarea } from '../../Components/Admin/UI';

export default function Profile({ person: p }) {
    const form = useForm({ name: p.name, phone: p.phone ?? '', photo: p.photo ?? '', bio: p.bio ?? '', current_password: '', password: '', password_confirmation: '' });
    const { data: d, setData, errors: e } = form;
    const input = (key, props) => <Input value={d[key]} onChange={(ev) => setData(key, ev.target.value)} {...props} />;

    return (
        <AdminLayout title="আমার প্রোফাইল">
            <PageHeader title="আমার প্রোফাইল" subtitle={`${p.role_label} • ${p.email}`} />
            <form
                onSubmit={(ev) => {
                    ev.preventDefault();
                    form.put('/admin/profile', { preserveScroll: true, onSuccess: () => form.setData((x) => ({ ...x, current_password: '', password: '', password_confirmation: '' })) });
                }}
                className="max-w-3xl space-y-5"
            >
                <Card>
                    <div className="grid gap-5 sm:grid-cols-[160px_minmax(0,1fr)]">
                        <Field as="div" label="ছবি"><ImageField value={d.photo} onChange={(v) => setData('photo', v)} error={e.photo} box="aspect-square" empty="ছবি দিন" /></Field>
                        <div className="space-y-4">
                            <Field label="নাম" hint="খবরে এই নামই দেখাবে" error={e.name}>{input('name')}</Field>
                            <Field label="ফোন" error={e.phone}>{input('phone', { type: 'tel' })}</Field>
                            <Field label="পরিচিতি" error={e.bio}><Textarea rows={3} value={d.bio} onChange={(ev) => setData('bio', ev.target.value)} /></Field>
                        </div>
                    </div>
                </Card>
                <Card title="পাসওয়ার্ড বদলান">
                    {p.role === 'super_admin' ? (
                        <p className="text-sm text-slate-600">সুপার অ্যাডমিনের ইমেইল আর পাসওয়ার্ড সার্ভারের সেটিংসে ফিক্স করা, এখান থেকে বদলায় না।</p>
                    ) : (
                        <div className="grid gap-4 sm:grid-cols-3">
                            <Field label="এখনকার পাসওয়ার্ড" error={e.current_password}>{input('current_password', { type: 'password', autoComplete: 'current-password' })}</Field>
                            <Field label="নতুন পাসওয়ার্ড" error={e.password}>{input('password', { type: 'password', autoComplete: 'new-password' })}</Field>
                            <Field label="আবার লিখুন">{input('password_confirmation', { type: 'password', autoComplete: 'new-password' })}</Field>
                        </div>
                    )}
                </Card>
                <div className="text-right"><Button disabled={form.processing}>সেভ করুন</Button></div>
            </form>
        </AdminLayout>
    );
}
