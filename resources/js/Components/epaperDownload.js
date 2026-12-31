/*
 * Save an SVG from the page as PNG, JPG or PDF, in the browser.
 * An SVG drawn to a canvas cannot load anything from outside, so its photos and
 * the web fonts are put inside it first.
 */
const SCALE = 2.5;

const dataUrl = async (url) => {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${res.status} ${url}`);
    const blob = await res.blob();
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
};

/** The page's web fonts as @font-face rules with the files inside. */
let fontRules;
let fontKey;
const fontSheets = () => [...document.querySelectorAll('link[rel=stylesheet][href*="fonts.googleapis.com"]')].map((l) => l.href);
async function fontCss(sheets) {
    const css = (await Promise.all(sheets.map((href) => fetch(href).then((r) => r.text())))).join('\n');
    // Only the Bangla and basic Latin parts are used
    const faces = (css.match(/@font-face\s*{[^}]*}/g) ?? []).filter((f) => /U\+(0?980|0000-00FF)/i.test(f) || !f.includes('unicode-range'));
    const files = new Map();
    await Promise.all(
        [...new Set(faces.map((f) => f.match(/url\(([^)]+)\)/)?.[1]).filter(Boolean))].map(async (u) => files.set(u, await dataUrl(u.replace(/["']/g, '')))),
    );
    return faces.map((f) => f.replace(/url\(([^)]+)\)/, (m, u) => `url(${files.get(u)})`)).join('\n');
}

async function toCanvas(svg, scale) {
    const copy = svg.cloneNode(true);
    const { width, height } = svg.viewBox.baseVal;
    copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    copy.setAttribute('width', width * scale);
    copy.setAttribute('height', height * scale);
    copy.removeAttribute('class');

    await Promise.all(
        [...copy.querySelectorAll('image')].map(async (img) => {
            img.setAttribute('href', await dataUrl(img.getAttribute('href')));
        }),
    );

    // Fonts may be added later, such as those of the news card
    const sheets = fontSheets();
    if (fontKey !== sheets.join()) fontRules = undefined;
    fontKey = sheets.join();
    fontRules ??= fontCss(sheets).catch((e) => {
        fontRules = undefined;
        throw e;
    });
    const root = getComputedStyle(document.documentElement);
    const vars = ['--font-heading', '--font-body', '--color-brand', '--color-brand-dark'].map((v) => `${v}:${root.getPropertyValue(v)}`).join(';');
    const style = document.createElementNS('http://www.w3.org/2000/svg', 'style');
    style.textContent = `${await fontRules}\nsvg{${vars}}`;
    copy.prepend(style);

    const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)], { type: 'image/svg+xml' }));
    try {
        const img = new Image();
        img.src = url;
        await img.decode();
        // Safari paints embedded fonts and photos a moment after decoding
        await new Promise((r) => setTimeout(r, 300));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(width * scale);
        canvas.height = Math.round(height * scale);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        return canvas;
    } finally {
        URL.revokeObjectURL(url);
    }
}

const toBlob = (canvas, type, quality) =>
    new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('canvas'))), type, quality));

/** A PDF with one JPEG per page: [{ jpeg, width, height }]. Pages are A4 wide and as tall as the picture. */
export function jpegsToPdf(pictures) {
    const w = 595;
    // Objects 1 and 2 are the catalog and the page list, then three for each page
    const id = (i) => 3 + i * 3;
    const objects = [
        ['<< /Type /Catalog /Pages 2 0 R >>'],
        [`<< /Type /Pages /Kids [${pictures.map((p, i) => `${id(i)} 0 R`).join(' ')}] /Count ${pictures.length} >>`],
        ...pictures.flatMap(({ jpeg, width, height }, i) => {
            const h = Math.round((w * height) / width);
            const draw = `q ${w} 0 0 ${h} 0 0 cm /Im0 Do Q`;
            return [
                [`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Resources << /XObject << /Im0 ${id(i) + 1} 0 R >> >> /Contents ${id(i) + 2} 0 R >>`],
                [`<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`, jpeg, '\nendstream'],
                [`<< /Length ${draw.length} >>\nstream\n${draw}\nendstream`],
            ];
        }),
    ];
    const parts = [];
    const offsets = [];
    let size = 0;
    const encoder = new TextEncoder();
    const put = (part) => {
        const bytes = typeof part === 'string' ? encoder.encode(part) : part;
        parts.push(bytes);
        size += bytes.length;
    };
    put('%PDF-1.4\n');
    objects.forEach((object, i) => {
        offsets.push(size);
        put(`${i + 1} 0 obj\n`);
        object.forEach(put);
        put('\nendobj\n');
    });
    const xref = size;
    put(`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}`);
    put(`trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
    return new Blob(parts, { type: 'application/pdf' });
}

/** The SVG as a JPG address for an <img>. The caller revokes it. */
export async function svgPicture(svg, scale = SCALE) {
    return URL.createObjectURL(await toBlob(await toCanvas(svg, scale), 'image/jpeg', 0.93));
}

export async function downloadSvg(svg, name, type, scale = SCALE) {
    const canvas = await toCanvas(svg, scale);
    let blob;
    if (type === 'pdf') {
        const jpeg = new Uint8Array(await (await toBlob(canvas, 'image/jpeg', 0.93)).arrayBuffer());
        blob = jpegsToPdf([{ jpeg, width: canvas.width, height: canvas.height }]);
    } else if (type === 'jpg') {
        blob = await toBlob(canvas, 'image/jpeg', 0.95);
    } else {
        blob = await toBlob(canvas, 'image/png');
    }
    saveAs(blob, `${name}.${type}`);
}

function saveAs(blob, name) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}

/** All uploaded pages of a day as one PDF. Uploaded pages are always RGB JPEGs, so they go in as they are. */
export async function downloadPages(sheets, name) {
    const pictures = [];
    for (const { image, w, h } of sheets) {
        const res = await fetch(image);
        if (!res.ok) throw new Error(`${res.status} ${image}`);
        pictures.push({ jpeg: new Uint8Array(await res.arrayBuffer()), width: w, height: h });
    }
    saveAs(jpegsToPdf(pictures), `${name}.pdf`);
}
