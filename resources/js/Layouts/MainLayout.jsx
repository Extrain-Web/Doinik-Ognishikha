import Header from './Header';
import Footer from './Footer';

export default function MainLayout({ children }) {
    return (
        <div className="min-h-screen text-ink">
            <Header />
            <main>{children}</main>
            <Footer />
        </div>
    );
}
