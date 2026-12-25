import { router } from '@inertiajs/react';

/*
 * Counts page views and reading time for the admin panel's analytics.
 * The reader gets a random number kept in this browser; no name, no address.
 */
function visitorId() {
    try {
        let id = localStorage.getItem('visitor');
        if (!/^[a-f0-9]{32}$/.test(id ?? '')) {
            id = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('');
            localStorage.setItem('visitor', id);
        }
        return id;
    } catch {
        return null; // storage blocked: not counted
    }
}

export function startTracker() {
    const visitor = visitorId();
    if (!visitor) return;

    let current = null; // { id, shown (ms on screen so far), since }
    let landing = true;
    let last = null;

    const elapsed = () => current.shown + (current.since ? Date.now() - current.since : 0);
    const leave = () => {
        if (!current?.id) return;
        const seconds = Math.min(1800, Math.round(elapsed() / 1000));
        if (seconds < 1) return;
        navigator.sendBeacon(`/hit/${current.id}`, new Blob([JSON.stringify({ visitor, seconds })], { type: 'application/json' }));
    };

    router.on('navigate', (event) => {
        const { url, props } = event.detail.page;
        const path = url.split(/[?#]/)[0];
        if (path.startsWith('/admin') || path === last) return;
        leave();
        last = path;
        const visit = { id: null, shown: 0, since: document.hidden ? null : Date.now() };
        current = visit;
        fetch('/hit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({ visitor, path: path.slice(0, 200), post: props.article?.id ?? null, landing, referrer: document.referrer.slice(0, 500) }),
            keepalive: true,
        })
            .then((r) => (r.ok ? r.json() : null))
            .then((r) => {
                visit.id = r?.id ?? null;
            })
            .catch(() => {});
        landing = false;
    });

    // Only the time the page is really on the screen counts
    document.addEventListener('visibilitychange', () => {
        if (!current) return;
        if (document.hidden) {
            leave();
            current.shown = elapsed();
            current.since = null;
        } else {
            current.since = Date.now();
        }
    });
    window.addEventListener('pagehide', leave);
}
