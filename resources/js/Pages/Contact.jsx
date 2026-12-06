import { Head, useForm, usePage } from '@inertiajs/react';
import MainLayout from '../Layouts/MainLayout';
import PageHeader from '../Components/PageHeader';
import { SocialLinks } from '../Layouts/Header';
import { MailIcon, PhoneIcon, PinIcon } from '../Components/Icons';

function Field({ label, error, required, children }) {
    return (
        <label className="block">
            <span className="mb-1 block text-[15px]">
                {label} {required && <span className="text-brand">*</span>}
            </span>
            {children}
            {error && <span className="mt-1 block text-sm text-brand">{error}</span>}
        </label>
    );
}

export default function Contact() {
    const { site, flash } = usePage().props;
    const c = site.contact;
    const form = useForm({ name: '', email: '', phone: '', subject: '', message: '' });

    const submit = (e) => {
        e.preventDefault();
        form.post('/contact', { preserveScroll: true, onSuccess: () => form.reset() });
    };

    const input = (key) => ({
        value: form.data[key],
        onChange: (e) => form.setData(key, e.target.value),
        className: `w-full border px-3 py-2.5 outline-none focus:border-brand ${form.errors[key] ? 'border-brand' : 'border-line'}`,
    });

    const cards = [
        { icon: PinIcon, title: 'ঠিকানা', lines: [c.address] },
        { icon: PhoneIcon, title: 'ফোন', lines: [c.phone], href: `tel:${c.phone}` },
        { icon: MailIcon, title: 'ইমেইল', lines: [c.email], href: `mailto:${c.email}` },
        { icon: PhoneIcon, title: 'বিজ্ঞাপন বিভাগ', lines: [c.ad_phone, c.ad_email] },
    ];

    return (
        <MainLayout>
            <Head title={`যোগাযোগ | ${site.name}`} />
            <PageHeader title="যোগাযোগ" />

            <div className="container-news pt-8">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {cards.map(({ icon: Icon, title, lines, href }) => (
                        <div key={title} className="flex gap-3 border border-line p-4">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand text-white">
                                <Icon width={18} height={18} />
                            </span>
                            <div className="min-w-0">
                                <p className="font-semibold">{title}</p>
                                {lines.map((line) =>
                                    href ? (
                                        <a key={line} href={href} className="block text-[15px] break-words text-muted hover:text-brand">{line}</a>
                                    ) : (
                                        <p key={line} className="text-[15px] break-words text-muted">{line}</p>
                                    ),
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
                    <form onSubmit={submit} className="border border-line p-5 sm:p-6" noValidate>
                        <h2 className="text-2xl font-semibold">আমাদের লিখুন</h2>
                        <p className="mt-1 text-[15px] text-muted">সংবাদ, মতামত, অভিযোগ বা পরামর্শ জানাতে নিচের ফর্মটি পূরণ করুন।</p>

                        {flash?.success && (
                            <div className="mt-4 border-l-4 border-green-600 bg-green-50 px-4 py-3 text-green-800">{flash.success}</div>
                        )}

                        <div className="mt-5 grid gap-4 sm:grid-cols-2">
                            <Field label="নাম" required error={form.errors.name}><input {...input('name')} /></Field>
                            <Field label="ইমেইল" required error={form.errors.email}><input type="email" {...input('email')} /></Field>
                            <Field label="ফোন" error={form.errors.phone}><input type="tel" {...input('phone')} /></Field>
                            <Field label="বিষয়" required error={form.errors.subject}><input {...input('subject')} /></Field>
                        </div>
                        <div className="mt-4">
                            <Field label="বার্তা" required error={form.errors.message}><textarea rows={6} {...input('message')} /></Field>
                        </div>
                        <button disabled={form.processing} className="mt-5 bg-brand px-8 py-2.5 text-white hover:bg-brand-dark disabled:opacity-60">
                            {form.processing ? 'পাঠানো হচ্ছে...' : 'বার্তা পাঠান'}
                        </button>
                    </form>

                    <aside className="space-y-5">
                        <div className="border border-line p-5">
                            <h3 className="text-lg font-semibold">সম্পাদকীয় দপ্তর</h3>
                            <p className="mt-2 text-[15px] text-muted">সম্পাদক: <span className="text-ink">{c.editor}</span></p>
                            <p className="text-[15px] text-muted">প্রকাশক: <span className="text-ink">{c.publisher}</span></p>
                        </div>
                        <div className="border border-line p-5">
                            <h3 className="mb-3 text-lg font-semibold">সামাজিক মাধ্যমে আমরা</h3>
                            <SocialLinks size="h-10 w-10" />
                        </div>
                    </aside>
                </div>
            </div>
        </MainLayout>
    );
}
