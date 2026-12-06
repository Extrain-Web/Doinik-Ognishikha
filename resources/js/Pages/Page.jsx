import { Head, Link, usePage } from '@inertiajs/react';
import MainLayout from '../Layouts/MainLayout';
import PageHeader from '../Components/PageHeader';

/** About, privacy policy, terms, advertise. */
export default function Page({ page, links }) {
    const { site } = usePage().props;
    const current = usePage().url.split('?')[0];

    return (
        <MainLayout>
            <Head title={`${page.title} | ${site.name}`} />
            <PageHeader title={page.title} />

            <div className="container-news grid gap-8 pt-8 lg:grid-cols-[minmax(0,1fr)_280px]">
                <article className="max-w-3xl text-[17px] leading-[1.9]">
                    <p className="border-l-4 border-brand bg-card px-5 py-4 text-lg">{page.intro}</p>

                    {page.sections.map((section) => (
                        <section key={section.heading} className="mt-8">
                            <h2 className="mb-3 text-2xl font-semibold">{section.heading}</h2>
                            {section.body?.map((p, i) => (
                                <p key={i} className="mb-3">{p}</p>
                            ))}
                            {section.list && (
                                <ul className="space-y-2">
                                    {section.list.map((li) => (
                                        <li key={li} className="flex gap-3">
                                            <span className="mt-3 h-2 w-2 shrink-0 bg-brand" />
                                            {li}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>
                    ))}
                </article>

                <aside>
                    <nav className="border border-line lg:sticky lg:top-16">
                        <p className="bg-brand px-4 py-2.5 text-lg text-white">প্রয়োজনীয় তথ্য</p>
                        {links.map((l) => (
                            <Link
                                key={l.url}
                                href={l.url}
                                className={`block border-b border-line px-4 py-2.5 last:border-0 hover:bg-card hover:text-brand ${l.url === current ? 'bg-card font-semibold text-brand' : ''}`}
                            >
                                {l.label}
                            </Link>
                        ))}
                    </nav>
                </aside>
            </div>
        </MainLayout>
    );
}
