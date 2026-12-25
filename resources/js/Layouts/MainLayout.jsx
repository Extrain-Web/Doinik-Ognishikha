import Header from './Header';
import Footer from './Footer';
import BreakingBar from '../Components/BreakingBar';

/** `bare`: a page with its own bar at the top, such as the e-paper. */
export default function MainLayout({ children, bare = false }) {
    return (
        <div className="min-h-screen text-ink">
            {!bare && <><Header /><BreakingBar /></>}
            <main>{children}</main>
            <Footer />
        </div>
    );
}
