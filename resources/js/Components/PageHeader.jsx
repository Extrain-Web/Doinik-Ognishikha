import { Link } from '@inertiajs/react';

/** Grey band with breadcrumb and page title, shared by inner pages. */
export default function PageHeader({ title, crumbs = [], children }) {
    return (
        <div className="border-b border-line bg-card">
            <div className="container-news py-5">
                <nav className="flex flex-wrap items-center gap-2 text-sm text-muted">
                    <Link href="/" className="hover:text-brand">প্রচ্ছদ</Link>
                    {crumbs.map((c) => (
                        <span key={c.label} className="flex items-center gap-2">
                            <span>›</span>
                            {c.url ? <Link href={c.url} className="hover:text-brand">{c.label}</Link> : <span className="text-ink">{c.label}</span>}
                        </span>
                    ))}
                    <span>›</span>
                    <span className="text-ink">{title}</span>
                </nav>
                <h1 className="mt-2 flex items-center gap-3 text-3xl font-bold md:text-4xl">
                    <span className="inline-block h-8 w-2.5 bg-brand" />
                    {title}
                </h1>
                {children}
            </div>
        </div>
    );
}
