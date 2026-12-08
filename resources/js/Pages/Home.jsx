import { Head, usePage } from '@inertiajs/react';
import MainLayout from '../Layouts/MainLayout';
import Ad, { useAdVisible } from '../Components/Ad';
import { LatestTabs, LeadSection, TrendingBar } from '../Components/Home/TopSections';
import { AreaNewsSearch, CountrySection, ListSection, PhotoSection, WithSidebar } from '../Components/Home/CategorySections';

export default function Home(props) {
    const { site } = usePage().props;
    const sidebarAd = useAdVisible('home_sidebar');
    const sidebarAd2 = useAdVisible('home_sidebar_2');

    return (
        <MainLayout>
            <Head title={`${site.name} | ${site.tagline}`} />

            <div className="container-news space-y-9 pt-4 sm:space-y-12 sm:pt-6">
                <TrendingBar tags={props.trending} />
                <LeadSection lead={props.lead} slider={props.slider} latest={props.latest} popular={props.popular} />

                <Ad slot="home_top" />

                {/* Two designs take turns (ListSection, PhotoSection); only সারাদেশ has its own */}
                {/* Sidebar ad slots: with no ad and "hide", the section takes the full width */}
                <WithSidebar sidebar={sidebarAd && <div className="lg:sticky lg:top-16"><Ad slot="home_sidebar" /></div>}>
                    <ListSection title="জাতীয়" url="/category/national" items={props.national} />
                </WithSidebar>

                <WithSidebar sidebar={sidebarAd2 && <div className="lg:sticky lg:top-16"><Ad slot="home_sidebar_2" /></div>}>
                    <PhotoSection title="আন্তর্জাতিক" url="/category/international" items={props.international} />
                </WithSidebar>

                <WithSidebar sidebar={<div className="hidden lg:block"><LatestTabs latest={props.popular} popular={props.latest} height="h-[300px]" /></div>}>
                    <ListSection title="রাজনীতি" url="/category/politics" items={props.politics} />
                </WithSidebar>

                <WithSidebar sidebar={<AreaNewsSearch />}>
                    <CountrySection items={props.country} />
                </WithSidebar>

                <ListSection title="অর্থনীতি" url="/category/economy" items={props.economy} />
                <PhotoSection big title="খেলা" url="/category/sports" items={props.sports} ad="home_sports" />
                <ListSection title="ইসলাম ও জীবন" url="/category/religion" items={props.religion} />
                <PhotoSection big title="বিনোদন" url="/category/entertainment" items={props.entertainment} ad="home_entertainment" />

                <Ad slot="home_middle" />

                <ListSection video title="ভিডিও" url="/category/video" items={props.videos} />
                <PhotoSection title="শিক্ষাঙ্গন" url="/category/education" items={props.education} />
                <ListSection title="স্বাস্থ্য" url="/category/health" items={props.health} />
                <PhotoSection title="বিজ্ঞান ও প্রযুক্তি" url="/category/tech" items={props.tech} />
                <ListSection title="প্রবাস" url="/category/probash" items={props.probash} />
            </div>
        </MainLayout>
    );
}
