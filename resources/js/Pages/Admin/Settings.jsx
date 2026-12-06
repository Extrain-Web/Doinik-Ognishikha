import { useState } from 'react';
import AdminLayout from '../../Layouts/AdminLayout';
import { Button, Card, DemoForm, Field, Input, PageHeader, Textarea } from '../../Components/Admin/UI';
import { GlobeIcon, ImageIcon, MailIcon, MenuIcon, SettingsIcon, TagIcon } from '../../Components/Admin/AdminIcons';

const TABS = [
    ['general', 'সাধারণ', SettingsIcon],
    ['brand', 'লোগো ও রং', ImageIcon],
    ['contact', 'যোগাযোগ', MailIcon],
    ['social', 'সোশ্যাল মিডিয়া', GlobeIcon],
    ['menu', 'মেনু', MenuIcon],
    ['seo', 'SEO ও অ্যানালিটিক্স', TagIcon],
];

const SOCIAL = { facebook: 'ফেসবুক', x: 'এক্স (টুইটার)', linkedin: 'লিংকডইন', instagram: 'ইনস্টাগ্রাম', youtube: 'ইউটিউব' };

function ImagePicker({ label, src, hint, dark }) {
    const [url, setUrl] = useState(src);
    return (
        <Field label={label} hint={hint}>
            <label className={`flex h-28 cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-slate-300 p-3 hover:border-brand ${dark ? 'bg-slate-900' : 'bg-slate-50'}`}>
                {url ? <img src={url} alt="" className="max-h-full max-w-full object-contain" /> : <span className={`text-sm ${dark ? 'text-slate-400' : 'text-slate-500'}`}>ছবি বাছাই করুন (না দিলে লেখা দিয়ে নাম দেখাবে)</span>}
                <input type="file" accept="image/*" className="sr-only" onChange={(e) => e.target.files?.[0] && setUrl(URL.createObjectURL(e.target.files[0]))} />
            </label>
        </Field>
    );
}

export default function Settings({ settings: s }) {
    const [tab, setTab] = useState('general');
    const [color, setColor] = useState(s.theme?.primary ?? '#c4161c');

    return (
        <AdminLayout title="সেটিংস">
            <PageHeader title="সাইট সেটিংস" subtitle="এখানের তথ্য বদলালে পুরো সাইটে বদলে যাবে, কোড ছুঁতে হবে না" />
            <div className="grid gap-5 lg:grid-cols-[240px_minmax(0,1fr)]">
                <Card bodyClass="p-2">
                    <nav className="flex gap-1 overflow-x-auto lg:flex-col">
                        {TABS.map(([k, l, Icon]) => (
                            <button key={k} onClick={() => setTab(k)} className={`flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-semibold ${tab === k ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-50'}`}>
                                <Icon size={16} /> {l}
                            </button>
                        ))}
                    </nav>
                </Card>

                <Card title={TABS.find(([k]) => k === tab)[1]}>
                    <DemoForm>
                        {(processing) => (
                            <div className="space-y-5">
                                {tab === 'general' && (
                                    <div className="grid gap-4 md:grid-cols-2">
                                        <Field label="সাইটের নাম"><Input defaultValue={s.name} /></Field>
                                        <Field label="স্লোগান"><Input defaultValue={s.tagline} /></Field>
                                        <Field label="কপিরাইট লেখা" hint=":year আর :name নিজে থেকে বসে" className="md:col-span-2"><Input defaultValue={s.copyright} /></Field>
                                    </div>
                                )}
                                {tab === 'brand' && (
                                    <>
                                        <div className="grid gap-4 md:grid-cols-3">
                                            <ImagePicker label="প্রধান লোগো" src={s.logo} hint="হেডারে, সাদা ব্যাকগ্রাউন্ডে" />
                                            <ImagePicker label="ফুটারের লোগো" src={s.logo_footer} hint="গাঢ় ব্যাকগ্রাউন্ডে" dark />
                                            <ImagePicker label="ফেভিকন" src={s.favicon} hint="ব্রাউজার ট্যাবের ছোট আইকন" />
                                        </div>
                                        <div className="grid gap-4 md:grid-cols-2">
                                            <Field label="ব্র্যান্ডের রং">
                                                <div className="flex items-center gap-3">
                                                    <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-10 w-14 cursor-pointer rounded border border-slate-300" />
                                                    <Input value={color} onChange={(e) => setColor(e.target.value)} className="max-w-[140px] font-mono" />
                                                </div>
                                            </Field>
                                            <Field label="প্রিভিউ">
                                                <div className="flex items-center gap-2">
                                                    <span className="rounded-full px-4 py-1.5 text-sm text-white" style={{ background: color }}>ট্রেন্ডিং</span>
                                                    <span className="font-heading text-xl font-bold" style={{ color }}>{s.name}</span>
                                                </div>
                                            </Field>
                                        </div>
                                    </>
                                )}
                                {tab === 'contact' && (
                                    <div className="grid gap-4 md:grid-cols-2">
                                        <Field label="সম্পাদক"><Input defaultValue={s.contact?.editor} /></Field>
                                        <Field label="প্রকাশক"><Input defaultValue={s.contact?.publisher} /></Field>
                                        <Field label="ঠিকানা" className="md:col-span-2"><Textarea rows={2} defaultValue={s.contact?.address} /></Field>
                                        <Field label="ফোন"><Input defaultValue={s.contact?.phone} /></Field>
                                        <Field label="ইমেইল"><Input defaultValue={s.contact?.email} /></Field>
                                        <Field label="বিজ্ঞাপন বিভাগের ফোন"><Input defaultValue={s.contact?.ad_phone} /></Field>
                                        <Field label="বিজ্ঞাপন বিভাগের ইমেইল"><Input defaultValue={s.contact?.ad_email} /></Field>
                                    </div>
                                )}
                                {tab === 'social' && (
                                    <div className="grid gap-4 md:grid-cols-2">
                                        {Object.entries(SOCIAL).map(([k, l]) => (
                                            <Field key={k} label={l} hint={!s.social?.[k] || s.social[k] === '#' ? 'এখনো যোগ করা হয়নি' : undefined}>
                                                <Input defaultValue={s.social?.[k] === '#' ? '' : s.social?.[k]} placeholder={`https://${k === 'x' ? 'x' : k}.com/...`} />
                                            </Field>
                                        ))}
                                    </div>
                                )}
                                {tab === 'menu' && (
                                    <div>
                                        <p className="mb-3 text-sm text-slate-500">হেডারের মেনু, টেনে ক্রম বদলান। ক্যাটাগরি পেজ থেকেও মেনুতে যোগ বা বাদ দেওয়া যায়।</p>
                                        <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                                            {(s.menu ?? []).map((m) => (
                                                <li key={m.label} className="flex items-center gap-3 px-4 py-2.5 text-sm">
                                                    <span className="cursor-grab text-slate-400">⋮⋮</span>
                                                    <span className="font-semibold">{m.label}</span>
                                                    <span className="text-xs text-slate-400">{m.url ?? ''}</span>
                                                    {m.children && <span className="ml-auto text-xs text-slate-500">{m.children.length}টি সাব-মেনু</span>}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                                {tab === 'seo' && (
                                    <div className="grid gap-4">
                                        <Field label="মেটা বিবরণ" hint="গুগল সার্চে সাইটের নামের নিচে দেখায়"><Textarea rows={3} defaultValue={s.tagline} /></Field>
                                        <Field label="Google Analytics আইডি" hint="যেমন G-XXXXXXX • যোগ করলে আসল ভিজিটরের হিসাব পাওয়া যাবে"><Input placeholder="G-" /></Field>
                                        <Field label="Facebook Pixel আইডি"><Input /></Field>
                                        <Field label="Google Search Console যাচাই কোড"><Input /></Field>
                                    </div>
                                )}
                                <div className="flex justify-end border-t border-slate-100 pt-4">
                                    <Button disabled={processing}>সেভ করুন</Button>
                                </div>
                            </div>
                        )}
                    </DemoForm>
                </Card>
            </div>
        </AdminLayout>
    );
}
