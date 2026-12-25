import { Head, usePage } from '@inertiajs/react';
import MainLayout from '../Layouts/MainLayout';
import Ad, { useAdVisible } from '../Components/Ad';
import { LatestTabs, LeadSection, TrendingBar } from '../Components/Home/TopSections';
import { AreaNewsSearch, CountrySection, ListSection, PhotoSection, WithSidebar } from '../Components/Home/CategorySections';

export default function Home(props) {
    const { site } = usePage().props;
    const b = props.blocks;
    const sidebarAd = useAdVisible('home_sidebar');
    const sidebarAd2 = useAdVisible('home_sidebar_2');

    return (
        <MainLayout>
            <Head title={`${site.name} | ${site.tagline}`} />

            <div className="container-news space-y-9 pt-4 sm:space-y-12 sm:pt-6">
                <TrendingBar tags={props.trending} />
                {props.lead && <LeadSection lead={props.lead} slider={props.slider} latest={props.latest} popular={props.popular} />}
                {!props.lead && <p className="bg-card py-16 text-center text-lg text-muted">এখনো কোনো খবর প্রকাশিত হয়নি।</p>}

                <Ad slot="home_top" />

                {/* Two designs take turns (ListSection, PhotoSection); only সারাদেশ has its own */}
                {/* Sidebar ad slots: with no ad and "hide", the section takes the full width */}
                {/* A category without news is left out */}
                {b.national && (
                    <WithSidebar sidebar={sidebarAd && <div className="lg:sticky lg:top-16"><Ad slot="home_sidebar" /></div>}>
                        <ListSection {...b.national} />
                    </WithSidebar>
                )}

                {b.international && (
                    <WithSidebar sidebar={sidebarAd2 && <div className="lg:sticky lg:top-16"><Ad slot="home_sidebar_2" /></div>}>
                        <PhotoSection {...b.international} />
                    </WithSidebar>
                )}

                {b.politics && (
                    <WithSidebar sidebar={<div className="hidden lg:block"><LatestTabs latest={props.latest} popular={props.popular} first="popular" height="h-[300px]" /></div>}>
                        <ListSection {...b.politics} />
                    </WithSidebar>
                )}

                {b.country && (
                    <WithSidebar sidebar={<AreaNewsSearch />}>
                        <CountrySection {...b.country} />
                    </WithSidebar>
                )}

                {b.economy && <ListSection {...b.economy} />}
                {b.sports && <PhotoSection big {...b.sports} ad="home_sports" />}
                {b.religion && <ListSection {...b.religion} />}
                {b.entertainment && <PhotoSection big {...b.entertainment} ad="home_entertainment" />}

                <Ad slot="home_middle" />

                {b.video && <ListSection video {...b.video} />}
                {b.education && <PhotoSection {...b.education} />}
                {b.health && <ListSection {...b.health} />}
                {b.tech && <PhotoSection {...b.tech} />}
                {b.probash && <ListSection {...b.probash} />}
            </div>
        </MainLayout>
    );
}
