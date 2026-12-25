import { useForm, usePage } from '@inertiajs/react';
import ImageField from './ImageField';
import { Button, Field, Input, Modal, Select, Textarea, Toggle } from './UI';
import { DIVISIONS } from '../../data/districts';

/** Add or change a reporter (or an admin, for the super admin). */
export default function StaffForm({ person, onClose }) {
    const { admin } = usePage().props;
    const form = useForm({
        name: person?.name ?? '', email: person?.email ?? '', password: '', role: person?.role ?? 'reporter', active: person?.active ?? true,
        phone: person?.phone ?? '', photo: person?.photo ?? '', designation: person?.designation ?? '', division: person?.division ?? '',
        district: person?.district ?? '', beat: person?.beat ?? '', bio: person?.bio ?? '', joined_at: person?.joined_at ?? '',
    });
    const { data: d, setData, errors: e, processing } = form;
    const input = (key, props = {}) => <Input value={d[key]} onChange={(ev) => setData(key, ev.target.value)} {...props} />;
    const submit = (ev) => {
        ev.preventDefault();
        const options = { preserveScroll: true, onSuccess: onClose };
        if (person) form.put(`/admin/staff/${person.id}`, options);
        else form.post('/admin/staff', options);
    };
    const generate = () => {
        const set = 'abcdefghjkmnpqrstuvwxyz23456789';
        setData('password', [...crypto.getRandomValues(new Uint8Array(10))].map((b) => set[b % set.length]).join(''));
    };

    return (
        <Modal title={person ? `${person.name}: তথ্য বদলান` : 'নতুন রিপোর্টার'} onClose={onClose} wide>
            <form onSubmit={submit} className="grid gap-5 md:grid-cols-[170px_minmax(0,1fr)]">
                <Field as="div" label="ছবি"><ImageField value={d.photo} onChange={(v) => setData('photo', v)} error={e.photo} box="aspect-square" empty="ছবি দিন" /></Field>
                <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="নাম" error={e.name}>{input('name', { autoFocus: !person })}</Field>
                    <Field label="পদবি" error={e.designation}>{input('designation', { placeholder: 'যেমন: স্টাফ রিপোর্টার, জেলা প্রতিনিধি', list: 'designations' })}</Field>
                    <datalist id="designations">{['স্টাফ রিপোর্টার', 'সিনিয়র রিপোর্টার', 'জেলা প্রতিনিধি', 'উপজেলা প্রতিনিধি', 'ক্রীড়া প্রতিবেদক', 'বিশেষ প্রতিনিধি', 'সহ-সম্পাদক'].map((x) => <option key={x} value={x} />)}</datalist>
                    <Field label="কোন বিভাগে কাজ করেন">
                        <Select value={d.division} onChange={(ev) => setData((x) => ({ ...x, division: ev.target.value, district: '' }))}>
                            <option value="">বাছাই করুন</option>
                            {DIVISIONS.map((v) => <option key={v.slug} value={v.slug}>{v.name}</option>)}
                        </Select>
                    </Field>
                    <Field label="জেলা">
                        <Select value={d.district} onChange={(ev) => setData('district', ev.target.value)} disabled={!d.division}>
                            <option value="">বাছাই করুন</option>
                            {DIVISIONS.find((v) => v.slug === d.division)?.districts.map((v) => <option key={v}>{v}</option>)}
                        </Select>
                    </Field>
                    <Field label="কোন বিষয়ের খবর করেন" error={e.beat}>{input('beat', { placeholder: 'যেমন: রাজনীতি, অপরাধ, খেলা' })}</Field>
                    <Field label="যোগদানের তারিখ" error={e.joined_at}>{input('joined_at', { type: 'date' })}</Field>
                    <Field label="ফোন" error={e.phone}>{input('phone', { type: 'tel' })}</Field>
                    <Field label="ইমেইল (লগইন আইডি)" error={e.email}>{input('email', { type: 'email', autoComplete: 'off' })}</Field>
                    <Field as="div" label="পাসওয়ার্ড" error={e.password} hint={person ? 'না বদলাতে চাইলে খালি রাখুন' : 'কমপক্ষে ৮ অক্ষর। লিখে রেখে তাকে দিন, পরে আর দেখা যাবে না।'}>
                        <div className="flex gap-2">
                            {input('password', { autoComplete: 'new-password', 'aria-label': 'পাসওয়ার্ড', className: 'font-mono' })}
                            <Button type="button" variant="light" onClick={generate}>বানিয়ে দিন</Button>
                        </div>
                    </Field>
                    {admin.role === 'super_admin' ? (
                        <Field label="অ্যাক্সেস" error={e.role} hint={d.role === 'admin' ? 'সব খবর, রিপোর্টার, ক্যাটাগরি দেখতে পারবেন; প্রকাশে আপনার অনুমোদন লাগবে' : 'শুধু নিজের খবর আর নিজের হিসাব দেখবেন'}>
                            <Select value={d.role} onChange={(ev) => setData('role', ev.target.value)}><option value="reporter">রিপোর্টার</option><option value="admin">অ্যাডমিন</option></Select>
                        </Field>
                    ) : <span />}
                    <Field label="পরিচিতি (ঐচ্ছিক)" className="sm:col-span-2" error={e.bio}><Textarea rows={2} value={d.bio} onChange={(ev) => setData('bio', ev.target.value)} maxLength={1000} /></Field>
                    <div className="flex items-center gap-3 text-sm sm:col-span-2">
                        <Toggle checked={d.active} onChange={(v) => setData('active', v)} label="লগইন চালু" />
                        {d.active ? 'লগইন চালু আছে' : 'লগইন বন্ধ, প্যানেলে ঢুকতে পারবেন না। প্রকাশিত খবর থেকে যাবে।'}
                    </div>
                    <div className="flex justify-end gap-2 border-t border-slate-100 pt-4 sm:col-span-2">
                        <Button type="button" variant="light" onClick={onClose}>বাতিল</Button>
                        <Button disabled={processing}>{person ? 'সেভ করুন' : 'যোগ করুন'}</Button>
                    </div>
                </div>
            </form>
        </Modal>
    );
}
