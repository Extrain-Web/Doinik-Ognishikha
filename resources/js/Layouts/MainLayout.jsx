import Header from './Header';
import Footer from './Footer';
import BreakingBar from '../Components/BreakingBar';

export default function MainLayout({ children }) {
    return (
        <div className="min-h-screen text-ink">
            <Header />
            <BreakingBar />
            <main>{children}</main>
            <Footer />
        </div>
    );
}
