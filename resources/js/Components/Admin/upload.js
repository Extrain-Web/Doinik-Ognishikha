/* Photo upload for the admin panel: made smaller in the browser, then sent to /admin/media. */

const MAX = 1600;

async function shrink(file) {
    // GIFs may be animated; small files are fine as they are
    if (file.type === 'image/gif' || file.size < 400 * 1024) return file;
    try {
        const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
        const scale = Math.min(1, MAX / bitmap.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(bitmap.width * scale);
        canvas.height = Math.round(bitmap.height * scale);
        canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        // WebP keeps see-through parts of a PNG
        const type = file.type === 'image/jpeg' ? 'image/jpeg' : 'image/webp';
        const blob = await new Promise((r) => canvas.toBlob(r, type, 0.86));
        return blob && blob.size < file.size ? blob : file;
    } catch {
        return file; // the server decides
    }
}

export const token = () => decodeURIComponent(document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]+)/)?.[1] ?? '');

/** Uploads one photo and gives its media row ({ id, url, name ... }). Throws an Error with a Bangla message. */
export async function uploadImage(file) {
    const form = new FormData();
    form.append('file', await shrink(file), file.name);
    let res;
    try {
        res = await fetch('/admin/media', { method: 'POST', body: form, headers: { Accept: 'application/json', 'X-XSRF-TOKEN': token() } });
    } catch {
        throw new Error('ইন্টারনেট সমস্যা, ছবিটি আপলোড হয়নি।');
    }
    if (res.redirected || res.status === 419) throw new Error('লগইনের সময় শেষ। পাতাটি রিফ্রেশ করে আবার লগইন করুন।');
    if (res.status === 413) throw new Error('ছবিটি অনেক বড়।');
    const data = await res.json().catch(() => null);
    if (!res.ok || !data) throw new Error(data?.errors?.file?.[0] ?? 'ছবিটি আপলোড হয়নি, আবার চেষ্টা করুন।');
    return data;
}

export async function mediaPage(page, q) {
    const res = await fetch(`/admin/media?${new URLSearchParams({ page, q })}`, { headers: { Accept: 'application/json' } });
    if (!res.ok || res.redirected) throw new Error('ছবি আনা যায়নি।');
    return res.json();
}

/** Uploads one page of the printed paper. Only very large pictures are made smaller first: small print must stay sharp. */
export async function uploadPage(file, date, number) {
    let body = file;
    try {
        const bitmap = await createImageBitmap(file);
        if (bitmap.width > 2400 || file.size > 10 * 1024 * 1024) {
            const scale = Math.min(1, 2400 / bitmap.width);
            const canvas = document.createElement('canvas');
            canvas.width = Math.round(bitmap.width * scale);
            canvas.height = Math.round(bitmap.height * scale);
            canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
            body = (await new Promise((r) => canvas.toBlob(r, 'image/jpeg', 0.92))) ?? file;
        }
    } catch {
        /* the server decides */
    }
    const form = new FormData();
    form.append('date', date);
    form.append('number', number);
    form.append('file', body, body === file ? file.name : 'page.jpg');
    let res;
    try {
        res = await fetch('/admin/epaper/pages', { method: 'POST', body: form, headers: { Accept: 'application/json', 'X-XSRF-TOKEN': token() } });
    } catch {
        throw new Error('ইন্টারনেট সমস্যা, আপলোড হয়নি।');
    }
    if (res.redirected || res.status === 419) throw new Error('লগইনের সময় শেষ। আবার লগইন করুন।');
    if (res.status === 413) throw new Error('ফাইলটি অনেক বড়।');
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(Object.values(data?.errors ?? {})[0]?.[0] ?? 'আপলোড হয়নি, আবার চেষ্টা করুন।');
}
