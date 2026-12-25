import { Head, router, usePage } from '@inertiajs/react';
import MainLayout from '../Layouts/MainLayout';
import PageHeader from '../Components/PageHeader';
import Ad from '../Components/Ad';
import DatePick from '../Components/DatePick';
import { ListRow } from '../Components/News';
import { LatestTabs } from '../Components/Home/TopSections';
import { ChevronLeft, ChevronRight } from '../Components/Icons';

function shift(date, days) {
    const d = new Date(`${date}T00:00:00`);
    d.setDate(d.getDate() + days);
    return d.toLocaleDateString('en-CA');
}

export default function Archive({ date, dateLabel, minDate, maxDate, items, latest, popular }) {
    const { site } = usePage().props;
    const go = (d) => router.get('/archive', { date: d });
    const btn = 'flex h-10 items-center gap-1 border border-line bg-white px-3 hover:border-brand hover:text-brand';

    return (
        <MainLayout>
            <Head title={`আর্কাইভ: ${dateLabel} | ${site.name}`} />
            <PageHeader title="আর্কাইভ">
                <div className="mt-4 flex flex-wrap items-center gap-2">
                    <button onClick={() => go(shift(date, -1))} disabled={date <= minDate} className={`${btn} disabled:pointer-events-none disabled:opacity-40`}>
                        <ChevronLeft width={16} height={16} /> আগের দিন
                    </button>
                    <DatePick key={date} date={date} min={minDate} max={maxDate} onPick={go} className="h-10" />
                    <button onClick={() => go(shift(date, 1))} disabled={date >= maxDate} className={`${btn} disabled:pointer-events-none disabled:opacity-40`}>
                        পরের দিন <ChevronRight width={16} height={16} />
                    </button>
                </div>
            </PageHeader>

            <div className="container-news grid gap-8 pt-6 lg:grid-cols-[minmax(0,1fr)_310px]">
                <div>
                    <h2 className="border-b-2 border-line pb-2 text-xl font-semibold">{dateLabel}</h2>
                    {items.length === 0 && <p className="mt-4 bg-card py-12 text-center text-lg text-muted">এই দিনে কোনো খবর প্রকাশিত হয়নি।</p>}
                    <div className="divide-y divide-line">
                        {items.map((item) => (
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
