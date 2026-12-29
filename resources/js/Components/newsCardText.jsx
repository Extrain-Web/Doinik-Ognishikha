/*
 * Sets the headline of a news card in its box. Works word by word, because a word
 * may have its own size (`c.scales`: word number => factor) and a line may be ended
 * by hand (`c.breaks`: numbers of the words before a new line).
 */
const MIN = 34;

/** font: { lead, width(text, size) }. Returns { size, height, lines: [{ y, rise, words: [{ n, text, scale }] }] }, y from the top of the box. */
export function setHeadline(c, { w, h, max, maxLines, font, tight = false }) {
    const { lead, width } = font;
    const space = width('ক ক', 100) - 2 * width('ক', 100);
    const words = c.title.split(/\s+/).filter(Boolean).map((text, n) => {
        const scale = c.scales?.[n] ?? 1;
        return { n, text, scale, wide: (width(text, 100) * scale) / 100, space: (space * scale) / 100 };
    });
    const most = maxLines + (c.breaks?.size ?? 0);

    // Widths are for size 1: a line is `limit / size` wide
    const wrap = (limit, size) => {
        const lines = [];
        let line;
        for (const word of words) {
            if (line && !c.breaks?.has(word.n - 1) && (line.wide + word.space + word.wide) * size <= limit) {
                line.words.push(word);
                line.wide += word.space + word.wide;
                line.scale = Math.max(line.scale, word.scale);
            } else {
                line = { words: [word], wide: word.wide, scale: word.scale };
                lines.push(line);
            }
        }
        return lines;
    };
    const tall = (lines, size) => lines.reduce((sum, l) => sum + l.scale * size * lead, 0);
    const wide = (lines, limit, size) => lines.some((l) => l.wide * size > limit);

    let size = max;
    let lines = wrap(w, size);
    while (size > MIN && (lines.length > most || tall(lines, size) > h || wide(lines, w, size))) {
        size -= 2;
        lines = wrap(w, size);
    }
    // A little smaller when that saves a line: narrow columns otherwise get one word per line
    if (tight) {
        const smaller = [0.92, 0.85].map((k) => Math.round(size * k)).find((s) => s >= MIN && wrap(w, s).length < lines.length);
        if (smaller) {
            size = smaller;
            lines = wrap(w, size);
        }
    }
    if (lines.length > most || tall(lines, size) > h) {
        while (lines.length > 1 && (lines.length > most || tall(lines, size) > h)) lines.pop();
        const last = lines.at(-1).words;
        last.push({ ...last.pop(), cut: true });
    } else {
        // Lines of about the same length
        for (let narrow = w - 20; narrow > w * 0.5; narrow -= 20) {
            const next = wrap(narrow, size);
            if (next.length > lines.length || wide(next, narrow, size) || tall(next, size) > h) break;
            lines = next;
        }
    }

    let y = 0;
    const placed = lines.map((l) => {
        const at = { y, scale: l.scale, words: l.words.map(({ n, text, scale, cut }) => ({ n, scale, text: cut ? `${text}…` : text })) };
        y += l.scale * size * lead;
        return at;
    });
    return { size, height: y, lines: placed };
}

/** The lines as SVG text. top: of the first line; rise: from the top of a line to its baseline, in em. */
export function HeadlineText({ c, set, x, top, rise, style, fill, color, anchor = 'start' }) {
    return (
        <g fontSize={set.size} style={style} textAnchor={anchor} fill={fill}>
            {set.lines.map((l, i) => (
                <text key={i} x={x} y={top + l.y + set.size * l.scale * rise}>
                    {l.words.map((word, k) => (
                        <tspan key={word.n} fill={c.highlight.has(word.n) ? color : undefined} fontSize={word.scale === 1 ? undefined : set.size * word.scale}>{k > 0 && ' '}{word.text}</tspan>
                    ))}
                </text>
            ))}
        </g>
    );
}
