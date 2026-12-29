/*
 * The logo with a thin white edge and a light white glow around its letters, so that a
 * dark logo can stand directly on a photo or a colour. Drawn once on a canvas:
 * SVG filters are not reliable when a card is saved in Safari.
 */
import { useEffect, useState } from 'react';

const HEIGHT = 280;
export const GLOW_PAD = 0.3; // room for the glow on every side, as a part of the logo's height
const made = new Map();

async function draw(url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${res.status} ${url}`);
    const file = URL.createObjectURL(await res.blob());
    try {
        const img = new Image();
        img.src = file;
        await img.decode();
        if (!img.naturalWidth || !img.naturalHeight) throw new Error('logo without a size');
        const ratio = img.naturalWidth / img.naturalHeight;
        const w = Math.round(HEIGHT * ratio);
        const pad = HEIGHT * GLOW_PAD;
        const canvas = (cw, ch) => Object.assign(document.createElement('canvas'), { width: cw, height: ch });

        const white = canvas(w, HEIGHT);
        const ink = white.getContext('2d');
        ink.drawImage(img, 0, 0, w, HEIGHT);
        ink.globalCompositeOperation = 'source-in';
        ink.fillStyle = '#fff';
        ink.fillRect(0, 0, w, HEIGHT);

        const out = canvas(w + pad * 2, HEIGHT + pad * 2);
        const pen = out.getContext('2d');
        pen.shadowColor = '#fff';
        [0.18, 0.1].forEach((blur) => {
            pen.shadowBlur = HEIGHT * blur;
            pen.drawImage(white, pad, pad);
        });
        pen.shadowBlur = 0;
        const edge = HEIGHT * 0.028;
        for (let i = 0; i < 32; i++) {
            const a = (i / 32) * Math.PI * 2;
            pen.drawImage(white, pad + Math.cos(a) * edge, pad + Math.sin(a) * edge);
        }
        pen.drawImage(img, pad, pad, w, HEIGHT);
        return { src: out.toDataURL('image/png'), ratio };
    } finally {
        URL.revokeObjectURL(file);
    }
}

/** { src, ratio }, or null while it is made and when it cannot be made. */
export function useLogoGlow(url) {
    const [glow, setGlow] = useState(null);
    useEffect(() => {
        let on = true;
        setGlow(null);
        if (!url) return undefined;
        if (!made.has(url)) made.set(url, draw(url));
        made.get(url).then((g) => on && setGlow(g), (e) => {
            made.delete(url);
            console.warn(e);
        });
        return () => {
            on = false;
        };
    }, [url]);
    return glow;
}
