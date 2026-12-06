import { useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import MainLayout from '../Layouts/MainLayout';
import PageHeader from '../Components/PageHeader';
import Ad from '../Components/Ad';
import { ListRow } from '../Components/News';
import { LatestTabs } from '../Components/Home/TopSections';
import { SearchIcon } from '../Components/Icons';
import { bn } from '../utils';

export default function Search({ q, results, latest, popular }) {
    const { site } = usePage().props;
    const [value, setValue] = useState(q);

    const submit = (e) => {
        e.preventDefault();
        router.get('/search', value.trim() ? { q: value.trim() } : {});
    };

    return (
        <MainLayout>
            <Head title={`${q ? `"${q}" ` : ''}খুঁজুন | ${site.name}`} />
            <PageHeader title="খুঁজুন">
                <form onSubmit={submit} className="mt-4 flex max-w-2xl border border-line bg-white focus-within:border-brand">
                    <input
                        type="search"
                        value={value}
                        onChange={(e) => setValue(e.target.value)}
                        placeholder="খবর, বিষয় বা বিভাগ লিখে খুঁজুন..."
                        className="min-w-0 flex-1 px-4 py-3 text-[17px] outline-none"
                    />
                    <button className="bg-brand px-5 text-white hover:bg-brand-dark" aria-label="খুঁজুন">
                        <SearchIcon width={22} height={22} />
                    </button>
                </form>
            </PageHeader>

            <div className="container-news grid gap-8 pt-6 lg:grid-cols-[minmax(0,1fr)_310px]">
                <div>
                    {q ? (
                        <p className="border-b border-line pb-3 text-muted">
                            "<span className="text-ink">{q}</span>" {results.length > 0 ? `লিখে ${bn(results.length)}টি খবর পাওয়া গেছে` : 'লিখে কোনো খবর পাওয়া যায়নি'}
                        </p>
                    ) : (
                        <p className="text-muted">কী খুঁজতে চান উপরের বক্সে লিখুন।</p>
                    )}

                    {q && results.length === 0 && (
                        <div className="mt-6 bg-card p-6 text-center">
                            <p className="text-lg">দুঃখিত, মিল পাওয়া যায়নি।</p>
                            <p className="mt-1 text-muted">অন্য কোনো শব্দ দিয়ে আবার চেষ্টা করুন।</p>
                        </div>
                    )}

                    <div className="divide-y divide-line">
                        {results.map((item) => (
                            <ListRow key={item.id} item={item} showCategory />
                        ))}
                    </div>
                </div>

                <aside className="space-y-6">
                    <Ad slot="list_sidebar" />
                    <LatestTabs latest={latest} popular={popular} height="h-[380px]" />
                </aside>
            </div>
        </MainLayout>
    );
}
