import { toast } from './ui.js';
let letters = {}, el = null, raf = 0, stopNow = null;
export const setLetters = l => { letters = Object.fromEntries(l.map(x => [x.c, x])); };
export const ayahUrl = g => `https://cdn.islamic.network/quran/audio/64/ar.husary/${g}.mp3`;
const cache = new Map();
function media(url) { let a = cache.get(url); if (!a) { a = new Audio(); a.preload = 'auto'; a.src = url; cache.set(url, a); if (cache.size > 24) { const [k, v] = cache.entries().next().value; if (v !== el) { v.removeAttribute('src'); cache.delete(k); } } } return a; }
export function preload(ref) { if (!ref) return; media(ref.L ? letters[ref.L]?.audio : ayahUrl(ref.g)); }
export function stop() { cancelAnimationFrame(raf); if (el) el.pause(); const f = stopNow; stopNow = null; f?.(); }
// ref: {L: letter} or {g: ayah number, f: from ms, t: to ms}. Resolves true when it finishes, false if it could not play.
export function play(ref, { button, onTime } = {}) {
  stop();
  const url = ref.url ?? (ref.L ? letters[ref.L]?.audio : ayahUrl(ref.g)); if (!url) return Promise.resolve(false);
  const a = el = media(url), from = Math.max(0, (ref.f ?? 0) - 40) / 1000, to = ref.t ? (ref.t + 40) / 1000 : Infinity;
  button?.classList.add('playing');
  return new Promise(done => {
    let over = false;
    const end = (ok, silent) => { if (over) return; over = true; clearTimeout(slow); cancelAnimationFrame(raf); a.pause(); a.removeEventListener('error', bad); a.removeEventListener('ended', fin); button?.classList.remove('playing'); if (stopNow === cut) stopNow = null; if (!ok && !silent) { cache.delete(url); toast('The audio could not be loaded. Check your connection and try again.'); } done(ok); };
    const bad = () => end(false), fin = () => end(true), cut = () => end(true, true);
    const slow = setTimeout(() => { if (a.readyState < 2) bad(); }, 12000);
    stopNow = cut; a.addEventListener('error', bad); a.addEventListener('ended', fin);
    const tick = () => { if (over) return; onTime?.(a.currentTime * 1000); if (a.currentTime >= to) return fin(); raf = requestAnimationFrame(tick); };
    const go = () => { if (over) return; try { a.currentTime = from; } catch { /* not ready */ } a.play().then(tick, e => end(false, e.name === 'AbortError')); };
    if (a.error) return bad();
    a.readyState >= 1 ? go() : a.addEventListener('loadedmetadata', go, { once: true });
  });
}
// Recordings stay in this tab's memory. They are never uploaded or saved.
export async function record() {
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) throw new Error('This browser cannot record.');
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true }), rec = new MediaRecorder(stream), parts = [];
  rec.ondataavailable = e => e.data.size && parts.push(e.data); rec.start();
  return { stop: () => new Promise(r => { rec.onstop = () => { stream.getTracks().forEach(t => t.stop()); r(URL.createObjectURL(new Blob(parts, { type: rec.mimeType }))); }; if (rec.state !== 'inactive') rec.stop(); }) };
}
