/*
 * Message sound of the panel. Browsers allow sound only after the person has
 * clicked or typed something on the page, so the audio is opened then.
 */
const KEY = 'notice-sound';
let audio;

const open = () => {
    const Context = window.AudioContext ?? window.webkitAudioContext;
    if (!Context) return;
    audio ??= new Context();
    if (audio.state === 'suspended') audio.resume();
};
if (typeof window !== 'undefined') ['pointerdown', 'keydown'].forEach((e) => window.addEventListener(e, open));

export const soundOn = () => {
    try {
        return localStorage.getItem(KEY) !== 'off';
    } catch {
        return true;
    }
};

export const setSoundOn = (on) => {
    try {
        localStorage.setItem(KEY, on ? 'on' : 'off');
    } catch {
        /* only a convenience */
    }
};

/** Two soft bell notes. */
export function chime() {
    if (audio?.state !== 'running') return;
    [[880, 0], [1318.5, 0.16]].forEach(([pitch, wait]) => {
        const at = audio.currentTime + wait;
        const tone = audio.createOscillator();
        const volume = audio.createGain();
        tone.frequency.value = pitch;
        volume.gain.setValueAtTime(0, at);
        volume.gain.linearRampToValueAtTime(0.35, at + 0.015);
        volume.gain.exponentialRampToValueAtTime(0.001, at + 0.9);
        tone.connect(volume).connect(audio.destination);
        tone.start(at);
        tone.stop(at + 1);
    });
}

/** Newest notification each person has already heard; a page change must not ring again. */
const heard = {};
export function ringForNew(admin) {
    const newest = Math.max(0, ...admin.notices.filter((n) => !n.read).map((n) => n.id));
    const before = heard[admin.id];
    heard[admin.id] = Math.max(before ?? 0, newest);
    if (before !== undefined && newest > before && soundOn()) chime();
}
