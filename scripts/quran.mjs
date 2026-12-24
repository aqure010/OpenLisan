// Looks up words in the Quran text, their audio timings, and the reading rules that apply to them.
import { readFileSync } from 'node:fs';
const read = f => JSON.parse(readFileSync(new URL(`../data/${f}`, import.meta.url), 'utf8'));
const text = read('quran-uthmani.json').ayahs, times = read('husary-timings.json').ayahs, stops = read('quran-stops.json');
export const surahNames = Object.fromEntries(stops.surahs);
export const F='\u064e', K='\u0650', D='\u064f', S='\u0652', X='\u0651', DA='\u0670', MD='\u0653';
export const MARK = '[\\u064b-\\u0655\\u0670\\u06d6-\\u06ed]';
const basmala = text[0][2].split(' ');
const STOP = /[\u06D6-\u06DB]/;

export const ayahs = text.map(([s, a, t], i) => {
  let w = t.split(' ').filter(x => !new RegExp(`^${MARK}+$`).test(x));
  if (a === 1 && s !== 1 && s !== 9) w = w.slice(4); // the basmala line that precedes a surah
  const stopWords = stops.ayahs[i].split(/\s+/).filter(x => !/^[\u06D6-\u06ED]+$/.test(x));
  const seg = Array(w.length).fill(null);
  for (const [f, e, b, c] of times[i]) if (e === f + 1 && f < w.length) seg[f] = [b, c];
  const aligned = Math.max(0, ...times[i].map(x => x[1])) === w.length;
  return { s, a, g: i + 1, w, seg, aligned, stop: stopWords.length === w.length ? stopWords.map(x => STOP.test(x)) : null, raw: stops.ayahs[i] };
});
export const at = (s, a) => ayahs.find(x => x.s === s && x.a === a);
export const skel = w => w.replace(new RegExp(MARK + '|ـ', 'g'), '').replace(/ٱ/g, 'ا');
export const words = [];
for (const y of ayahs) {
  if (!y.aligned || (y.s === 12 && (y.a === 39 || y.a === 41))) continue;
  y.w.forEach((w, i) => { if (y.seg[i] && y.seg[i][1] - y.seg[i][0] >= 200) words.push({ w, sk: skel(w), y, i, last: i === y.w.length - 1, first: i === 0, stop: y.stop ? y.stop[i] : true }); });
}
export const clip = (y, i, j = i) => ({ g: y.g, f: y.seg[i][0], t: y.seg[j][1] });
export const ref = y => `${y.s}:${y.a}`;
export const wordItem = x => ({ w: x.w, au: clip(x.y, x.i), r: ref(x.y) });
const rank = x => (x.y.s >= 78 ? 0 : x.y.s >= 50 ? 10 : 20) + x.sk.length + (x.y.s === 1 ? -3 : 0);
export function find(re, n, { open = false, len = [2, 7], not, medial = false, used = new Set() } = {}) {
  const out = [], seen = new Set(used);
  const c = words.filter(x => re.test(x.w) && !(not && not.test(x.w)) && x.sk.length >= len[0] && x.sk.length <= len[1] && !(open && (x.last || x.stop)) && !(medial && x.first));
  c.sort((a, b) => rank(a) - rank(b) || a.y.g - b.y.g || a.i - b.i);
  for (const x of c) { if (seen.has(x.sk)) continue; seen.add(x.sk); out.push(x); if (out.length === n) break; }
  if (out.length < n) throw new Error(`Only ${out.length}/${n} words for ${re}`);
  return out;
}
export const pairs = [];
for (const y of ayahs) if (y.aligned && y.stop) for (let i = 0; i < y.w.length - 1; i++) if (y.seg[i] && y.seg[i + 1] && !y.stop[i]) pairs.push({ y, i, a: y.w[i], b: y.w[i + 1] });
export const pairItem = p => ({ w: `${p.a} ${p.b}`, au: clip(p.y, p.i, p.i + 1), r: ref(p.y) });

// ---- reading rules, worked out from the text itself ----
const firstLetter = w => w[0] === 'أ' || w[0] === 'إ' || w[0] === 'ء' ? 'ء' : w[0];
const nunEnd = /(ن\u0652?\u06e2?|[\u064b\u064c\u064d][\u06e2\u06ed]?[اى]?)$/;
export function nunRule(p) {
  if (!nunEnd.test(p.a)) return null;
  const l = firstLetter(p.b);
  if (l === 'ٱ' || l === 'ا') return null;
  if ('ءهعحغخ'.includes(l)) return 'izhar';
  if ('ينمو'.includes(l)) return 'ghunnah';
  if ('لر'.includes(l)) return 'noghunnah';
  if (l === 'ب') return 'iqlab';
  return 'ikhfa';
}
export function mimRule(p) {
  if (!/م\u0652?$/.test(p.a)) return null;
  const l = firstLetter(p.b); if (l === 'ٱ') return null;
  return l === 'ب' ? 'ikhfa' : l === 'م' ? 'idgham' : 'izhar';
}
const ltr = /([ء-يٱ])((?:[\u064b-\u0655\u0670\u06d6-\u06ed])*)/g;
export const split = w => [...w.replace(/ـ/g, '').matchAll(ltr)].map(m => [m[1], m[2]]);
export function raRule(x) {
  if (x.last || x.stop) return null;
  const L = split(x.w), at = L.map((l, i) => l[0] === 'ر' ? i : -1).filter(i => i >= 0);
  if (at.length !== 1) return null;
  const i = at[0], m = L[i][1];
  if (/[\u064e\u064f\u064b\u064c]/.test(m)) return 'heavy';
  if (/[\u0650\u064d]/.test(m)) return 'light';
  if (!m.includes(S) || i === 0) return null;
  const p = L[i - 1][1], n = L[i + 1];
  if (L[i - 1][0] === 'ٱ') return null;
  if (/[\u064e\u064f]/.test(p)) return 'heavy';
  if (/\u0650/.test(p)) return n && 'خصضغطقظ'.includes(n[0]) ? (/[\u0650\u064d]/.test(n[1]) ? null : 'heavy') : 'light';
  return null;
}
export function maddWord(w) {
  if (/^([أوف]\u064e)?(يَٰٓ|هَٰٓ)/.test(w)) return null; // vocative yā and hā count as separated
  if (/([اوىي]|[\u0670\u06e5\u06e6])\u0653ـ?[ء-ي]\u0651/.test(w)) return 'lazim';
  if (/([اوىي]|[\u0670])\u0653ـ?([ءأإؤئ]|\u0654)/.test(w)) return 'muttasil';
  return null;
}
export const munfasil = p => /([اوى]|[\u0670\u06e5\u06e6])\u0653[اى]?\u06df?$/.test(p.a) && /^[أإء]/.test(p.b);

// ---- plain transliteration, only for words where every sound is written the simple way ----
const TL = { 'ء':'ʾ','أ':'ʾ','إ':'ʾ','ؤ':'ʾ','ئ':'ʾ','ب':'b','ت':'t','ث':'th','ج':'j','ح':'ḥ','خ':'kh','د':'d','ذ':'dh','ر':'r','ز':'z','س':'s','ش':'sh','ص':'ṣ','ض':'ḍ','ط':'ṭ','ظ':'ẓ','ع':'ʿ','غ':'gh','ف':'f','ق':'q','ك':'k','ل':'l','م':'m','ن':'n','ه':'h','و':'w','ي':'y','ى':'y' };
export function translit(w) {
  if (/[ٱةآ\u0653\u06d6-\u06e4\u06e7-\u06ed\u0654]/.test(w)) return null;
  const L = split(w); let out = '', prev = '';
  for (let i = 0; i < L.length; i++) {
    const [c, m] = L[i];
    if (m === '' ) {
      if (c === 'ا' && prev === 'a') { out = out.slice(0, -1) + 'ā'; prev = ''; continue; }
      if (c === 'ا' && prev === 'an' && i === L.length - 1) continue;
      if (c === 'و' && prev === 'u') { out = out.slice(0, -1) + 'ū'; prev = ''; continue; }
      if ((c === 'ي' || c === 'ى') && prev === 'i') { out = out.slice(0, -1) + 'ī'; prev = ''; continue; }
      return null;
    }
    if (m === DA && (c === 'ى' || c === 'و') && prev === 'a') { out = out.slice(0, -1) + 'ā'; prev = ''; continue; }
    const t = TL[c]; if (!t) return null;
    out += m.includes(X) ? (t.length > 1 ? `${t}-${t}` : t + t) : t;
    const r = m.replace(X, '');
    if (r === F) { out += prev = 'a'; } else if (r === K) { out += prev = 'i'; } else if (r === D) { out += prev = 'u'; }
    else if (r === S) prev = '';
    else if (r === F + DA) { out += 'ā'; prev = ''; }
    else if (r === '\u064b') { out += prev = 'an'; } else if (r === '\u064c') { out += prev = 'un'; } else if (r === '\u064d') { out += prev = 'in'; }
    else if (r === D + '\u06e5') { out += 'ū'; prev = ''; } else if (r === K + '\u06e6') { out += 'ī'; prev = ''; }
    else return null;
  }
  return out;
}
export const tl = TL;
