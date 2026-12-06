import { Head, usePage } from '@inertiajs/react';
import MainLayout from '../Layouts/MainLayout';
import Ad, { useAdVisible } from '../Components/Ad';
import { LatestTabs, LeadSection, TrendingBar } from '../Components/Home/TopSections';
import {
    AreaNewsSearch,
    CategoryQuad,
    CountrySection,
    EconomySection,
    EntertainmentSection,
    InternationalSection,
    NationalSection,
    PoliticsSection,
    ReligionSection,
    SportsSection,
    VideoSection,
    WithSidebar,
} from '../Components/Home/CategorySections';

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

                {/* Sidebar ad slots: with no ad and "hide", the section takes the full width */}
                <WithSidebar sidebar={sidebarAd && <div className="lg:sticky lg:top-16"><Ad slot="home_sidebar" /></div>}>
                    <NationalSection items={props.national} />
                </WithSidebar>

                <WithSidebar sidebar={sidebarAd2 && <div className="lg:sticky lg:top-16"><Ad slot="home_sidebar_2" /></div>}>
                    <InternationalSection items={props.international} />
                </WithSidebar>

                <WithSidebar sidebar={<div className="hidden lg:block"><LatestTabs latest={props.popular} popular={props.latest} height="h-[300px]" /></div>}>
                    <PoliticsSection items={props.politics} />
                </WithSidebar>

                <WithSidebar sidebar={<AreaNewsSearch />}>
                    <CountrySection items={props.country} />
                </WithSidebar>

                <EconomySection items={props.economy} />
                <SportsSection items={props.sports} />
                <ReligionSection items={props.religion} />
                <EntertainmentSection items={props.entertainment} />

                <Ad slot="home_middle" />

                <VideoSection items={props.videos} />
                <CategoryQuad blocks={props.quad} />
            </div>
        </MainLayout>
    );
}
