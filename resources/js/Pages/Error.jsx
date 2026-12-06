import { Head, Link, usePage } from '@inertiajs/react';
import MainLayout from '../Layouts/MainLayout';
import { bn } from '../utils';

const MESSAGES = {
    404: ['পাতাটি খুঁজে পাওয়া যায়নি', 'আপনি যে পাতাটি খুঁজছেন সেটি সরিয়ে ফেলা হয়েছে, নাম বদলেছে অথবা কখনো ছিল না।'],
    403: ['প্রবেশাধিকার নেই', 'এই পাতাটি দেখার অনুমতি আপনার নেই।'],
    500: ['সার্ভারে সমস্যা হয়েছে', 'দুঃখিত, কিছু একটা ভুল হয়েছে। একটু পরে আবার চেষ্টা করুন।'],
    503: ['রক্ষণাবেক্ষণ চলছে', 'সাইটের কাজ চলছে। কিছুক্ষণ পরে আবার আসুন।'],
};

export default function Error({ status }) {
    const { site } = usePage().props;
    const [title, text] = MESSAGES[status] ?? MESSAGES[500];

    return (
        <MainLayout>
            <Head title={`${title} | ${site.name}`} />
            <div className="container-news flex flex-col items-center py-20 text-center">
                <p className="font-heading text-8xl font-bold text-brand">{bn(status)}</p>
                <h1 className="mt-4 text-3xl font-bold">{title}</h1>
                <p className="mt-3 max-w-lg text-muted">{text}</p>
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                    <Link href="/" className="bg-brand px-6 py-2.5 text-white hover:bg-brand-dark">প্রচ্ছদে যান</Link>
                    <Link href="/search" className="border border-line px-6 py-2.5 hover:border-brand hover:text-brand">খবর খুঁজুন</Link>
                </div>
            </div>
        </MainLayout>
    );
}
