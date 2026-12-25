import { useState } from 'react';
import { Link, useForm } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';
import ImageField from '../../Components/Admin/ImageField';
import { Button, Card, Field, Input, PageHeader, Select, Textarea } from '../../Components/Admin/UI';
import { GlobeIcon, ImageIcon, MailIcon, PaperIcon, SettingsIcon, TagIcon } from '../../Components/Admin/AdminIcons';

const TABS = [
    ['general', 'সাধারণ', SettingsIcon],
    ['brand', 'লোগো ও রং', ImageIcon],
    ['contact', 'যোগাযোগ', MailIcon],
    ['social', 'সোশ্যাল মিডিয়া', GlobeIcon],
    ['epaper', 'ই-পেপারের মাথা', PaperIcon],
    ['seo', 'SEO ও অ্যানালিটিক্স', TagIcon],
];

const SOCIAL = { facebook: 'ফেসবুক', x: 'এক্স (টুইটার)', linkedin: 'লিংকডইন', instagram: 'ইনস্টাগ্রাম', youtube: 'ইউটিউব', whatsapp: 'হোয়াটসঅ্যাপ', telegram: 'টেলিগ্রাম', tiktok: 'টিকটক' };

/** Inputs need text: null and the "#" placeholder of unset links become ''. */
const texts = (o) => Object.fromEntries(Object.entries(o ?? {}).map(([k, v]) => [k, v === null || v === '#' ? '' : v]));

export default function Settings({ settings: s }) {
    const [tab, setTab] = useState('general');
    const form = useForm({
        name: s.name ?? '', tagline: s.tagline ?? '', copyright: s.copyright ?? '', logo: s.logo ?? '', logo_footer: s.logo_footer ?? '', favicon: s.favicon ?? '',
        theme: { primary: s.theme?.primary ?? '#c4161c' }, contact: texts(s.contact), social: texts(s.social), seo: texts(s.seo), epaper: texts(s.epaper),
    });
    const { data: d, setData, errors } = form;
    const get = (key) => key.split('.').reduce((o, k) => o?.[k], d) ?? '';
    const field = (key, label, { hint, className, rows, ...props } = {}) => (
        <Field label={label} hint={hint} className={className} error={errors[key]}>
            {rows ? <Textarea rows={rows} value={get(key)} onChange={(e) => setData(key, e.target.value)} {...props} /> : <Input value={get(key)} onChange={(e) => setData(key, e.target.value)} {...props} />}
        </Field>
    );
    const image = (key, label, hint, dark = false) => (
        <Field as="div" label={label} hint={hint}><ImageField value={get(key)} onChange={(v) => setData(key, v)} error={errors[key]} box="h-28" fit="object-contain p-2" dark={dark} empty="ছবি বাছাই করুন" /></Field>
    );
    const open = (k) => {
        form.clearErrors();
        setTab(k);
    };
    const save = (e) => {
        e.preventDefault();
        form.transform((x) => ({ ...x, tab }));
        form.put('/admin/settings', { preserveScroll: true });
    };

    return (
        <AdminLayout title="সেটিংস">
            <PageHeader title="সাইট সেটিংস" subtitle="এখানের তথ্য বদলালে পুরো সাইটে বদলে যায়" />
            <div className="grid gap-5 lg:grid-cols-[240px_minmax(0,1fr)]">
                <Card bodyClass="p-2" className="self-start">
                    <nav className="flex gap-1 overflow-x-auto lg:flex-col">
                        {TABS.map(([k, l, Icon]) => (
                            <button key={k} onClick={() => open(k)} className={`flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-semibold ${tab === k ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-50'}`}><Icon size={16} /> {l}</button>
                        ))}
                    </nav>
                    <p className="p-3 text-xs text-slate-500">হেডারের মেনু বদলাতে <Link href="/admin/categories" className="text-brand underline">ক্যাটাগরি</Link> পাতায় যান।</p>
                </Card>

                <Card title={TABS.find(([k]) => k === tab)[1]}>
                    <form onSubmit={save} className="space-y-5">
                        {tab === 'general' && (
                            <div className="grid gap-4 md:grid-cols-2">
                                {field('name', 'সাইটের নাম')}
                                {field('tagline', 'স্লোগান')}
                                {field('copyright', 'কপিরাইট লেখা', { hint: ':year আর :name নিজে থেকে বসে', className: 'md:col-span-2' })}
                            </div>
                        )}
                        {tab === 'brand' && (
                            <>
                                <div className="grid gap-5 md:grid-cols-3">
                                    {image('logo', 'প্রধান লোগো', 'হেডারে। না দিলে লেখা দিয়ে নাম দেখাবে')}
                                    {image('logo_footer', 'ফুটারের লোগো', 'গাঢ় ব্যাকগ্রাউন্ডে, নিউজ কার্ডেও', true)}
                                    {image('favicon', 'ফেভিকন', 'ব্রাউজার ট্যাবের ছোট আইকন')}
                                </div>
                                <div className="grid gap-4 md:grid-cols-2">
                                    <Field as="div" label="ব্র্যান্ডের রং" error={errors['theme.primary']}>
                                        <div className="flex items-center gap-3">
                                            <input type="color" aria-label="রং বাছাই" value={/^#[0-9a-f]{6}$/i.test(d.theme.primary) ? d.theme.primary : '#000000'} onChange={(e) => setData('theme.primary', e.target.value)} className="h-10 w-14 cursor-pointer rounded border border-slate-300" />
                                            <Input aria-label="রঙের কোড" value={d.theme.primary} onChange={(e) => setData('theme.primary', e.target.value)} className="max-w-[140px] font-mono" />
                                        </div>
                                    </Field>
                                    <Field as="div" label="প্রিভিউ">
                                        <div className="flex items-center gap-3">
                                            <span className="rounded-full px-4 py-1.5 text-sm text-white" style={{ background: d.theme.primary }}>ট্রেন্ডিং</span>
                                            <span className="font-heading text-xl font-bold" style={{ color: d.theme.primary }}>{d.name}</span>
                                        </div>
                                    </Field>
                                </div>
                            </>
                        )}
                        {tab === 'contact' && (
                            <div className="grid gap-4 md:grid-cols-2">
                                {field('contact.editor', 'সম্পাদক')}
                                {field('contact.publisher', 'প্রকাশক')}
                                {field('contact.address', 'ঠিকানা', { rows: 2, className: 'md:col-span-2' })}
                                {field('contact.phone', 'ফোন')}
                                {field('contact.email', 'ইমেইল')}
                                {field('contact.ad_phone', 'বিজ্ঞাপন বিভাগের ফোন')}
                                {field('contact.ad_email', 'বিজ্ঞাপন বিভাগের ইমেইল')}
                            </div>
                        )}
                        {tab === 'social' && (
                            <div className="grid gap-4 md:grid-cols-2">
                                {Object.keys(d.social).map((k) => <div key={k}>{field(`social.${k}`, SOCIAL[k] ?? k, { placeholder: 'https://...', hint: d.social[k] ? undefined : 'এখনো যোগ করা হয়নি' })}</div>)}
                            </div>
                        )}
                        {tab === 'epaper' && (
                            <div className="grid gap-4 md:grid-cols-2">
                                {image('epaper.logo', 'ই-পেপারের লোগো', 'প্রথম পাতার উপরে আর পাতার হালকা জলছাপে')}
                                <div className="space-y-4">
                                    {field('epaper.city', 'শহর')}
                                    {field('epaper.price', 'দাম', { placeholder: 'যেমন: ৫ টাকা' })}
                                </div>
                                {field('epaper.registration', 'রেজিস্ট্রেশন নম্বর')}
                                {field('epaper.website', 'ওয়েবসাইট')}
                                <Field label="হিজরি তারিখ ঠিক করা" hint="চাঁদ দেখার কারণে এক-দুই দিন আগে-পরে হলে" error={errors['epaper.hijri_offset']}>
                                    <Select value={String(get('epaper.hijri_offset') || 0)} onChange={(e) => setData('epaper.hijri_offset', Number(e.target.value))}>
                                        <option value="-2">২ দিন কম</option><option value="-1">১ দিন কম</option><option value="0">যা আছে তাই</option><option value="1">১ দিন বেশি</option><option value="2">২ দিন বেশি</option>
                                    </Select>
                                </Field>
                            </div>
                        )}
                        {tab === 'seo' && (
                            <div className="grid gap-4">
                                {field('seo.description', 'মেটা বিবরণ', { rows: 3, hint: 'গুগল সার্চে সাইটের নামের নিচে দেখায়। খালি রাখলে স্লোগান।' })}
                                {field('seo.google_analytics', 'Google Analytics আইডি', { placeholder: 'G-XXXXXXX', hint: 'প্যানেলের নিজের হিসাব এটা ছাড়াই চলে; চাইলে গুগলেরটাও যোগ করুন' })}
                                {field('seo.facebook_pixel', 'Facebook Pixel আইডি', { placeholder: 'শুধু সংখ্যা' })}
                                {field('seo.google_verification', 'Google Search Console যাচাই কোড', { hint: 'content="..." এর ভেতরের কোডটুকু' })}
                            </div>
                        )}
                        <div className="flex justify-end border-t border-slate-100 pt-4"><Button disabled={form.processing}>সেভ করুন</Button></div>
                    </form>
                </Card>
            </div>
        </AdminLayout>
    );
}
