/*
 * Typesetting for the e-paper: measures words with a canvas, breaks them into
 * justified lines and flows a story through its newspaper columns.
 */
import { useEffect, useState } from 'react';

export const GAP = 18; // between text columns
const LH = 21; // body line height
export const BODY_SIZE = 14.5;

let ctx;
let widths = new Map();

function family(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(`--font-${name}`).trim() || 'serif';
}

/** Width of a word, measured once at 100px and scaled. */
function measure(word, size, font) {
    const key = `${font}|${word}`;
    let w = widths.get(key);
    if (w === undefined) {
        ctx ??= document.createElement('canvas').getContext('2d');
        ctx.font = font === 'heading' ? `700 100px ${family('heading')}` : `${font === 'bold' ? 600 : 400} 100px ${family('body')}`;
        w = ctx.measureText(word).width;
        widths.set(key, w);
    }
    return (w * size) / 100;
}

/** Re-render once the web fonts are in, because their widths differ from the fallback. */
export function useFontsReady() {
    const [version, setVersion] = useState(0);
    useEffect(() => {
        let alive = true;
        Promise.all([
            document.fonts.load(`700 20px ${family('heading')}`, 'বাংলা ১'),
            document.fonts.load(`400 20px ${family('body')}`, 'বাংলা ১'),
            document.fonts.load(`600 20px ${family('body')}`, 'বাংলা ১'),
        ])
            .catch(() => {})
            .then(() => {
                if (!alive) return;
                widths = new Map();
                setVersion((v) => v + 1);
            });
        return () => {
            alive = false;
        };
    }, []);
    return version;
}

/** Break text into lines: [{ text, width, words, end }] */
export function breakLines(text, width, size, font = 'body', indent = 0) {
    const space = measure(' ', size, font);
    const lines = [];
    let words = [];
    let used = indent;
    for (const word of text.split(/\s+/).filter(Boolean)) {
        const w = measure(word, size, font);
        if (words.length && used + space + w > width) {
            lines.push({ text: words.join(' '), width: used, words: words.length });
            words = [word];
            used = w;
        } else {
            used += (words.length ? space : 0) + w;
            words.push(word);
        }
    }
    if (words.length) lines.push({ text: words.join(' '), width: used, words: words.length, end: true });
    return lines;
}

/** Place everything of one story inside its own box (0,0,w,h). */
export function layoutStory({ w: boxW, h: boxH, columns, style, article }) {
    const pad = style.tint ? 12 : 0;
    const w = boxW - pad * 2;
    const h = boxH - pad;
    const colW = (w - GAP * (columns - 1)) / columns;
    const colX = (c) => pad + c * (colW + GAP);

    // Text as lines, with a small indent at each paragraph
    const text = article.body.flatMap((p, i) =>
        breakLines(p, colW, BODY_SIZE, 'body', i ? 14 : 0).map((l, n) => ({ ...l, indent: i && n === 0 ? 14 : 0 })),
    );
    // Wide stories keep their headline within two lines, narrow ones within four
    const maxLines = columns > 2 ? 2 : columns === 2 ? 3 : 4;
    let head = style.head;
    let headLines = breakLines(article.title, w, head, 'heading');
    while (headLines.length > maxLines && head > style.head * 0.65) {
        head -= 1;
        headLines = breakLines(article.title, w, head, 'heading');
    }
    // One short word alone on the last line: shrink a little to pull it up
    const lone = headLines.at(-1).width < w * 0.3 && headLines.length > 1;
    for (let size = head; lone && size > head * 0.8; size -= 1) {
        const tighter = breakLines(article.title, w, size, 'heading');
        if (tighter.length < headLines.length) {
            head = size;
            headLines = tighter;
            break;
        }
    }
    const headLh = head * 1.28;
    const caption = 22;

    const place = (photoH) => {
        const out = { texts: [], lines: [], photo: null, quote: null, pad };
        let y = pad;
        const photo = style.photo;

        if (photo && style.top) {
            out.photo = { x: pad, y, w, h: photoH };
            y += photoH + caption + 4;
        }
        if (style.kicker) {
            out.kicker = { x: style.center ? pad + w / 2 : pad, y: y + 15, text: article.kicker };
            y += 22;
        }
        out.head = { x: style.center ? pad + w / 2 : pad, y: y + head * 0.95, size: head, lh: headLh, lines: headLines.map((l) => l.text) };
        y += headLines.length * headLh + 10;

        // Free part of every column
        const cols = Array.from({ length: columns }, () => ({ from: y, to: h }));
        if (photo && !style.top) {
            const [c, span] = photo;
            out.photo = { x: colX(c), y: y + 2, w: span * colW + (span - 1) * GAP, h: photoH };
            for (let i = c; i < c + span; i++) cols[i].from = y + photoH + caption + 8;
        }
        if (style.quote !== undefined) {
            const lines = breakLines(article.body[1].split('।')[0] + '।', colW - 24, 18, 'bold').map((l) => l.text);
            const qh = lines.length * 27 + 26;
            const col = cols[style.quote];
            const qy = col.from + 2;
            out.quote = { x: colX(style.quote), y: qy, w: colW, h: qh, lines };
            col.hole = [qy - 8, qy + qh + 6];
        }

        out.byline = { x: colX(0), y: cols[0].from + 13, w: colW };
        cols[0].from += 26;

        // Flow the text
        let n = 0;
        let last = null;
        cols.forEach((col, c) => {
            for (let ly = col.from; ly + LH <= col.to; ly += LH) {
                if (col.hole && ly + LH > col.hole[0] && ly < col.hole[1]) continue;
                if (n >= text.length) {
                    out.free = (out.free ?? 0) + 1;
                    continue;
                }
                const l = text[n++];
                const room = colW - l.width;
                last = { x: colX(c) + l.indent, y: ly + 15, text: l.text, gap: l.end || l.words < 2 ? 0 : Math.min(room / (l.words - 1), 16) };
                out.lines.push(last);
            }
        });
        // Story goes on: the last line says so (the full text opens in the side panel)
        if (n < text.length && last) {
            out.lines.pop();
            out.more = { x: last.x, y: last.y };
        }
        return out;
    };

    // Short text: let the photo grow until the columns are full
    let photoH = style.photo?.[2] ?? 0;
    let result = place(photoH);
    while (style.photo && result.free && photoH < boxH * 0.62) {
        photoH += 12;
        result = place(photoH);
    }
    return result;
}

/** A story opened on its own: as tall as the whole text needs. */
export function layoutClip(article, narrow) {
    const region = narrow
        ? { w: 380, columns: 1, style: { head: 32, photo: [0, 1, 230] }, article }
        : { w: 860, columns: 3, style: { head: 50, photo: [1, 2, 330] }, article };
    let h = 420;
    let layout = layoutStory({ ...region, h });
    while (layout.more && h < 20000) {
        h += LH;
        layout = layoutStory({ ...region, h });
    }
    return { region: { ...region, h }, layout };
}
