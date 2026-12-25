import '../css/app.css';
import { createInertiaApp } from '@inertiajs/react';
import { createRoot } from 'react-dom/client';
import { startTracker } from './tracker';

startTracker();

createInertiaApp({
    title: (title) => title,
    // Site pages are bundled together; admin pages load on demand so readers never download them
    resolve: (name) => {
        const site = import.meta.glob(['./Pages/*.jsx'], { eager: true });
        const admin = import.meta.glob('./Pages/Admin/*.jsx');
        return site[`./Pages/${name}.jsx`] ?? admin[`./Pages/${name}.jsx`]();
    },
    setup({ el, App, props }) {
        createRoot(el).render(<App {...props} />);
    },
    progress: { color: '#c4161c' },
});
