// Compiles content/ into the JSON files the site reads. Run: npm run build
import { writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import * as Q from './quran.mjs';
import { letters, byChar, near, look, places, areas, sifat } from '../content/letters.mjs';
import { stages, planned, skills } from '../content/plan.mjs';
import { existsSync } from 'node:fs';
import { LAST_WRITTEN } from '../public/js/rules.js';
import { makeSarf } from './sarf.mjs';
import { makeNahw } from './nahw.mjs';
import { makeGrammar, vocabFor, vocabItem, coverage, words as allWords, W, has, per, assign, glossOf, segs } from './grammar.mjs';
import { makeReading } from './reading.mjs';
import { makeBooks } from './books.mjs';
import { sources } from '../content/sources.mjs';
const OUT = new URL('../public/courses/quranic-arabic/', import.meta.url);
const V = { a: Q.F, i: Q.K, u: Q.D };
const md5 = s => createHash('md5').update(s).digest('hex');
let seed = 7; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const uniq = a => [...new Set(a)];
const commons = file => { const f = file.replace(/ /g, '_'), m = md5(f); return `https://upload.wikimedia.org/wikipedia/commons/${m[0]}/${m.slice(0, 2)}/${encodeURIComponent(f).replace(/\(/g, '%28').replace(/\)/g, '%29')}`; };
const ar = c => `{${c}}`;
const nm = c => byChar[c].name;

// ---- pairs of words by rule ----
const byRule = {};
const push = (k, p) => (byRule[k] ??= []).push(p);
for (const p of Q.pairs) {
  const n = Q.nunRule(p); if (n) push(n, p);
  const m = Q.mimRule(p); if (m) push('mim-' + m, p);
  if (Q.munfasil(p)) push('munfasil', p);
  if (/^ٱلل\u0651\u064eه[\u064e\u064f\u0650]$/.test(p.b)) { if (/[\u064e\u064f]$/.test(p.a)) push('allah-heavy', p); else if (/\u0650$/.test(p.a)) push('allah-light', p); }
  if (/^ٱ/.test(p.b) && /[\u064e\u064f\u0650]$/.test(p.a) && !/لل/.test(p.b)) push('wasl', p);
}
const prank = p => (p.y.s >= 78 ? 0 : p.y.s >= 50 ? 12 : 26) + Q.skel(p.a).length + Q.skel(p.b).length;
for (const k in byRule) { const seen = new Set(); byRule[k] = byRule[k].sort((a, b) => prank(a) - prank(b) || a.y.g - b.y.g || a.i - b.i).filter(p => { const s = Q.skel(p.a) + ' ' + Q.skel(p.b); return !seen.has(s) && seen.add(s); }); }
// Spread examples over different trigger letters.
const spread = (list, n, key) => { const g = {}; for (const x of list) (g[key(x)] ??= []).push(x); const ks = Object.keys(g), out = []; for (let r = 0; out.length < n && r < 40; r++) for (const k of ks) if (g[k][r] && out.length < n) out.push(g[k][r]); return out; };
const pick = (rule, n) => spread(byRule[rule], n, p => p.b.replace(/^ٱل?/, '')[0]);

// ---- question generators; each returns {k,f,s,q,...,o:[right,...wrong]} ----
const G = {
  letters(cs, words = 2) {
    const out = [], L = [...cs];
    for (const c of L) {
      const d = byChar[c], n = shuffle([...near[c]]).slice(0, 3), lk = shuffle([...look[c]].filter(x => byChar[x])).slice(0, 3);
      const wrong = uniq([...lk, ...n]).filter(x => x !== c).slice(0, 3);
      out.push({ f: 'glyph', s: 'letters', q: `Which letter is ${d.name}?`, o: [c, ...wrong].map(ar), oa: 1 });
      out.push({ f: 'name', s: 'letters', q: 'What is this letter called?', ar: c, o: [d.name, ...wrong.map(nm)] });
      out.push({ f: 'hearletter', s: 'listening', q: 'Which letter do you hear?', au: { L: c }, o: [c, ...n].map(ar), oa: 1 });
      const ps = shuffle(Object.keys(places).filter(p => p !== d.place && p !== 'khayshum' && p !== 'jawf')).slice(0, 3);
      if (d.place !== 'jawf') out.push({ f: 'place', s: 'makhraj', q: `Where does ${ar(c)} come from?`, o: [places[d.place], ...ps.map(p => places[p])].map(p => p.short), why: `${d.name} comes from ${places[d.place].name}.` });
      const other = shuffle(letters.filter(x => x.place !== d.place && x.c !== 'ا')).slice(0, 3).map(x => x.c);
      if (d.place !== 'jawf') out.push({ f: 'whichplace', s: 'makhraj', q: `Which letter comes from ${places[d.place].name}?`, o: [c, ...other].map(ar), oa: 1, why: `${d.name} comes from ${places[d.place].name}.` });
      if (!'اء'.includes(c)) for (const x of Q.find(new RegExp(`^${c}[\\u064e\\u064f\\u0650]`), words, { len: [3, 6] })) out.push({ f: 'firstletter', s: 'listening', q: 'Listen. Which letter does this word begin with?', au: Q.clip(x.y, x.i), o: [c, ...n.filter(z => z !== 'ا')].map(ar), oa: 1 });
    }
    return out;
  },
  forms(cs) {
    const out = [], Z = '\u200d';
    for (const c of cs) {
      const join = !'ادذرزو'.includes(c), wrong = shuffle(uniq([...look[c], ...near[c]]).filter(x => byChar[x] && x !== c && x !== 'ء')).slice(0, 3);
      const shapes = join ? [['at the start of a word', c + Z], ['in the middle of a word', Z + c + Z], ['at the end of a word', Z + c]] : [['joined to the letter before it', Z + c]];
      for (const [w, g] of shapes) out.push({ f: 'form', s: 'letters', q: `Here is a letter ${w}. Which one is it?`, ar: g, o: [c, ...wrong].map(ar), oa: 1 });
      if (join) out.push({ f: 'form2', s: 'letters', q: `Which one is ${byChar[c].name} in the middle of a word?`, o: [c, ...wrong].map(x => ar(Z + x + ('ادذرزو'.includes(x) ? '' : Z))), oa: 1 });
      for (const x of Q.find(new RegExp('.' + c), 2, { len: [3, 5], not: /[ىةٱأإؤئء]/ })) { const w = shuffle(uniq([...look[c], ...near[c], ...'سعقمهك']).filter(z => byChar[z] && z !== 'ء' && z !== c && !x.sk.includes(z))).slice(0, 3); out.push({ f: 'inword', s: 'letters', q: 'Which of these letters is in this word?', ar: x.sk, o: [c, ...w].map(ar), oa: 1 }); }
    }
    return out;
  },
  syll(cs, vs) {
    const out = [];
    for (const c of cs) for (const v of vs.length > 1 ? [vs[Math.floor(rnd() * 3)]] : [vs]) {
      const t = byChar[c].tl, n = [...near[c]].filter(x => x !== 'ا').slice(0, 3), ov = 'aiu'.replace(v, '');
      out.push({ f: 'syll', s: 'reading', q: 'How is this read?', ar: c + V[v], o: [t + v, t + ov[0], t + ov[1], byChar[n[0]].tl + v] });
      if (rnd() < .5) out.push({ f: 'syll2', s: 'reading', q: `Which one reads “${t}${v}”?`, o: [c + V[v], c + V[ov[0]], c + V[ov[1]], n[0] + V[v]].map(ar), oa: 1 });
    }
    return out;
  },
  read(re, n) {
    const R = new RegExp(re), seen = new Set(), c = [];
    for (const x of Q.words) if (R.test(x.w) && !x.last && !x.stop && x.y.s >= 50 && x.sk.length >= 2 && x.sk.length <= 7 && !/^.\u0651/.test(x.w)) { if (seen.has(x.sk)) continue; const t = Q.translit(x.w); if (t && t.length > 3) { seen.add(x.sk); c.push([x, t]); } }
    if (c.length < n) throw new Error(`read: ${c.length}/${n} for ${re}`);
    return shuffle(c).slice(0, n).map(([x, t]) => ({ f: 'read', s: 'reading', q: 'How is this read, pronouncing every mark?', ar: x.w, o: [t, ...mutate(t)], pl: { au: Q.clip(x.y, x.i) } }));
  },
  listen({ len = [3, 5], re = '.' } = {}) {
    const R = new RegExp(re), seen = new Set(), pool = Q.words.filter(x => x.y.s >= 67 && R.test(x.w) && x.sk.length >= len[0] && x.sk.length <= len[1] && x.y.seg[x.i][1] - x.y.seg[x.i][0] > 350 && !seen.has(x.sk) && seen.add(x.sk));
    const out = [];
    for (const x of shuffle(pool).slice(0, 12)) {
      const c = pool.filter(z => z !== x).map(z => [lev(x.sk, z.sk), z]).filter(z => z[0] >= 1).sort((a, b) => a[0] - b[0]).slice(0, 5).map(z => z[1]);
      const w = shuffle(c).slice(0, 3);
      if (out.length % 2) out.push({ f: 'hearword', s: 'listening', q: 'Which word do you hear?', au: Q.clip(x.y, x.i), o: [x, ...w].map(z => ar(z.w)), oa: 1 });
      else out.push({ f: 'wordaudio', s: 'listening', q: 'Read this word, then choose the matching recitation.', ar: x.w, oau: [x, ...w.slice(0, 2)].map(z => Q.clip(z.y, z.i)), o: ['1', '2', '3'] });
    }
    return out;
  },
  sun() { return [...sifat.sun].filter(c => c !== 'ل').concat([...sifat.moon]).map(c => { const s = sifat.sun.includes(c); return { f: 'sun', s: 'tajweed', q: `After {ٱلـ}, is the lām heard before ${ar(c)}?`, o: s ? ['No, it is a sun letter', 'Yes, it is a moon letter'] : ['Yes, it is a moon letter', 'No, it is a sun letter'] }; })
      .concat(Q.find(/^ٱل\u0652/, 6, { len: [4, 6] }).map(x => ({ f: 'sun', s: 'reading', q: 'Is the lām heard in this word?', ar: x.w, o: ['Yes', 'No'], pl: { au: Q.clip(x.y, x.i) } })), Q.find(/^ٱل[تثدذرزسشصضطظن]\u0651/, 6, { len: [4, 6] }).map(x => ({ f: 'sun', s: 'reading', q: 'Is the lām heard in this word?', ar: x.w, o: ['No', 'Yes'], pl: { au: Q.clip(x.y, x.i) } }))); },
  listenPair(rule, n) { const c = byRule[rule].slice(0, 40); return shuffle(c).slice(0, n).map(p => { const w = shuffle(c.filter(z => z !== p)).slice(0, 3); return { f: 'hearpair', s: 'listening', q: 'Which phrase do you hear?', au: Q.pairItem(p).au, o: [p, ...w].map(z => ar(z.a + ' ' + z.b)), oa: 1 }; }); },
  spot(ranges, n) { // words from the passages of a lesson
    const seen = new Set(), c = Q.words.filter(x => ranges.some(([s, a, b]) => x.y.s === s && x.y.a >= a && x.y.a <= b) && x.sk.length > 2 && !seen.has(x.sk) && seen.add(x.sk));
    return shuffle(c).slice(0, n).map(x => { const w = shuffle(c.filter(z => z !== x).sort((a, b) => lev(x.sk, a.sk) - lev(x.sk, b.sk)).slice(0, 5)).slice(0, 3); return { f: 'hearword', s: 'listening', q: 'Which word do you hear?', au: Q.clip(x.y, x.i), o: [x, ...w].map(z => ar(z.w)), oa: 1 }; });
  },
  waslStart(n) {
    const src = { a: Q.find(/^ٱل\u0652/, n, { len: [4, 7] }), i: Q.find(/^ٱ[ء-ي]\u0652[ء-ي][\u064e\u0650]/, n, { len: [3, 8], not: /^ٱل/ }), u: Q.find(/^ٱ(دْخُل|عْبُد|نظُر|ذْكُر|سْجُد|خْرُج|سْكُن|قْتُل)/, n, { len: [4, 9] }) };
    return Object.entries(src).flatMap(([v, x]) => x.map(w => ({ f: 'waslstart', s: 'reading', q: 'You begin reading from this word. Which vowel do you start with?', ar: w.w, o: [v, ...'aiu'.replace(v, '')].map(z => `“${z}”`), why: { a: '{ٱلـ} always starts with “a”.', i: 'The third letter does not have ḍammah.', u: 'The third letter has ḍammah.' }[v] })));
  },
  nun(all, focus, n) {
    const name = { izhar: 'Read it clearly', ghunnah: 'Merge it with a hum', noghunnah: 'Merge it without a hum', iqlab: 'Turn it into “m” with a hum', ikhfa: 'Hide it with a hum' };
    const why = { izhar: 'The next letter is a throat letter.', ghunnah: 'The next letter is one of {ي ن م و}.', noghunnah: 'The next letter is {ل} or {ر}.', iqlab: 'The next letter is {ب}.', ikhfa: 'The next letter is one of the fifteen letters of ikhfāʾ.' };
    const known = all.slice(0);
    const mk = (r, k) => pick(r, k + 8).slice(8).map(p => ({ f: 'nun', s: 'tajweed', q: 'What happens to the “n” sound where these two words meet?', ar: p.a + ' ' + p.b, o: [name[r], ...shuffle(known.filter(x => x !== r)).slice(0, 3).map(x => name[x])], why: why[r], pl: { au: Q.pairItem(p).au } }));
    return [...mk(focus, n), ...known.filter(x => x !== focus).flatMap(r => mk(r, 2))];
  },
  mim(n) { const name = { 'mim-ikhfa': 'Hide it with a hum', 'mim-idgham': 'Merge it with a hum', 'mim-izhar': 'Read it clearly' }, ks = Object.keys(name); return ks.flatMap(r => pick(r, 5 + n / 3).slice(-(n / 3)).map(p => ({ f: 'mim', s: 'tajweed', q: 'How do you read the final mīm of the first word?', ar: p.a + ' ' + p.b, o: [name[r], ...ks.filter(x => x !== r).map(x => name[x])], pl: { au: Q.pairItem(p).au } }))); },
  madd(kinds, n) {
    const name = { muttasil: 'Joined: 4 or 5 beats', munfasil: 'Separated: 4 or 5 beats', lazim: 'Compulsory: 6 beats' }, extra = ['Natural: 2 beats'];
    return kinds.flatMap(k => { const m = Math.ceil(n / kinds.length), src = k === 'munfasil' ? pick(k, m + 6).slice(-m).map(Q.pairItem) : (() => { const s = new Set(); return Q.words.filter(x => x.y.s >= 20 && !x.last && Q.maddWord(x.w) === k && !/\u0653.*\u0653/.test(x.w) && !(s.has(x.sk) || !s.add(x.sk))).sort((a, b) => b.y.g - a.y.g).slice(0, m).map(Q.wordItem); })();
      const all = uniq([...kinds, 'muttasil', 'munfasil', 'lazim']);
      return src.map(x => ({ f: 'madd', s: 'tajweed', q: 'Which madd is marked with the wavy line here?', ar: x.w, o: [name[k], ...all.filter(z => z !== k).map(z => name[z]), ...extra], pl: { au: x.au } })); });
  },
  ra(n) { const out = []; for (const r of ['heavy', 'light']) { const s = new Set(); out.push(...shuffle(Q.words.filter(x => x.y.s >= 60 && !x.w.startsWith('ٱ') && x.sk.length <= 7 && Q.raRule(x) === r && !s.has(x.sk) && s.add(x.sk))).slice(0, n / 2).map(x => ({ f: 'ra', s: 'tajweed', q: 'Reading on, is the rāʾ in this word heavy or light?', ar: x.w, o: r === 'heavy' ? ['Heavy', 'Light'] : ['Light', 'Heavy'], pl: { au: Q.clip(x.y, x.i) } }))); } return out; },
  allah(n) { return ['heavy', 'light'].flatMap(r => spread(byRule['allah-' + r], n / 2 + 4, p => Q.skel(p.a)).slice(-n / 2).map(p => ({ f: 'allah', s: 'tajweed', q: 'Is the lām in the Name heavy or light here?', ar: p.a + ' ' + p.b, o: r === 'heavy' ? ['Heavy', 'Light'] : ['Light', 'Heavy'], pl: { au: Q.pairItem(p).au } }))); },
  qalqala(n) {
    const yes = Q.find(/^[^ٱ]*[قطبجد]\u0652[ء-ي]/, n, { len: [3, 6] }), no = Q.find(/^[^ٱقطبجد]*[ء-ي][\u064e\u064f\u0650][لمسفشثهكت]\u0652[^قطبجد]*$/, n, { len: [3, 5], open: true });
    return [...yes.map(x => [x, 1]), ...no.map(x => [x, 0])].map(([x, y]) => ({ f: 'qalqala', s: 'tajweed', q: 'Reading on, is there a qalqalah in this word?', ar: x.w, o: y ? ['Yes', 'No'] : ['No', 'Yes'], pl: { au: Q.clip(x.y, x.i) } }));
  },
  sifa1() { // breath and strength
    const out = []; for (const l of letters) { if (l.c === 'ا') continue; const c = l.c, h = sifat.hams.includes(c), st = sifat.shiddah.includes(c) ? 0 : sifat.between.includes(c) ? 1 : 2;
      out.push({ f: 'hams', s: 'makhraj', q: `Does the breath flow freely in ${ar(c)}?`, o: h ? ['Yes, it is whispered', 'No, the voice carries it'] : ['No, the voice carries it', 'Yes, it is whispered'] });
      const n = ['The sound stops (strong)', 'In between', 'The sound runs on (soft)']; out.push({ f: 'shiddah', s: 'makhraj', q: `What happens if you try to hold ${ar(c)}?`, o: [n[st], ...n.filter((_, i) => i !== st)] }); }
    return out; },
  sifa2() { // weight and echo
    const out = []; for (const l of letters) { const c = l.c; if ('ارل'.includes(c)) continue; const h = sifat.istila.includes(c);
      out.push({ f: 'weight', s: 'makhraj', q: `Is ${ar(c)} heavy or light?`, o: h ? ['Heavy', 'Light'] : ['Light', 'Heavy'] }); }
    for (const c of 'قطبجد') out.push({ f: 'echo', s: 'tajweed', q: 'Which of these bounces (qalqalah) when it has no vowel?', o: [c, ...shuffle([...'سلمنفعحكتذ']).slice(0, 3)].map(ar), oa: 1 });
    for (const c of 'سلمنفكت') out.push({ f: 'echo', s: 'tajweed', q: `Does ${ar(c)} have qalqalah?`, o: ['No', 'Yes'] });
    return out; },
  stopSign(n) {
    const noGlyph = '\u065e'; // a mark the site's font does not have
    const name = { 'ۘ': 'You must stop', 'ۗ': 'Stopping is better', 'ۚ': 'Stop or continue, equally good', 'ۖ': 'Continuing is better' }, out = [];
    for (const g in name) { const c = []; for (const y of Q.ayahs) { if (y.raw.includes(noGlyph)) continue; const w = y.raw.split(/\s+/); w.forEach((x, i) => { if (x.includes(g) && i >= 1 && i < w.length - 2 && !/[ۖۗۘۚۛ]/.test(w[i - 1] + w[i + 1] + w[i + 2])) c.push(w.slice(i - 1, i + 3).join(' ')); }); }
      out.push(...shuffle(uniq(c)).slice(0, n).map(w => ({ f: 'stopsign', s: 'reading', q: 'What does the stop sign in this line tell you?', ar: w, o: [name[g], ...Object.values(name).filter(x => x !== name[g])] }))); }
    return out; },
  waqf(n) {
    const c = [], seen = new Set();
    for (const x of Q.words) { if (!x.last || x.y.s < 67 || x.sk.length > 6 || /^.\u0651/.test(x.w) || seen.has(x.sk)) continue;
      const ta = /ة[\u064b-\u0650]$/.test(x.w), full = Q.translit(ta ? x.w.replace('ة', 'ت') : x.w); if (!full) continue;
      let st = null; if (ta) st = full.replace(/t(un|in|an|a|u|i)$/, 'h'); else if (/\u064bا$/.test(x.w)) st = full.replace(/an$/, 'ā'); else if (/[\u064c\u064d]$/.test(x.w)) st = full.slice(0, -2); else if (/[\u064e\u064f\u0650]$/.test(x.w)) st = full.slice(0, -1); else continue;
      seen.add(x.sk); c.push([x, full, st, ta ? 'ta' : /ا$/.test(x.w) ? 'an' : 'v']); }
    return ['ta', 'an', 'v'].flatMap(t => shuffle(c.filter(z => z[3] === t)).slice(0, n).map(([x, full, st]) => ({ f: 'waqf', s: 'reading', q: 'You stop on this word. How do you read it?', ar: x.w, o: [st, ...uniq([full, t === 'ta' ? st.slice(0, -1) + 't' : t === 'an' ? st.slice(0, -1) : st + 'ā', t === 'an' ? st.slice(0, -1) + 'a' : st + 'i', st.slice(0, -1) + 'ū']).filter(z => z !== st).slice(0, 3)], pl: { au: Q.clip(x.y, x.i) } })));
  },
  follow(ranges, n) {
    const c = [];
    for (const [s, a, b] of ranges) for (let i = a; i <= b; i++) { const y = Q.at(s, i); if (y.w.length < 3) continue; const sk = y.w.map(Q.skel); y.w.forEach((_, k) => { if (k >= 1 && k < y.w.length - (y.w.length > 3 ? 1 : 0) && sk.filter(z => z === sk[k]).length === 1) c.push([y, k]); }); }
    const by = {}; for (const x of shuffle(c)) (by[x[0].g] ??= []).push(x);
    const out = []; for (let r = 0; out.length < n && r < 6; r++) for (const g of shuffle(Object.keys(by))) if (by[g][r] && out.length < n) out.push(by[g][r]);
    if (out.length < n) throw new Error(`follow ${out.length}/${n}`);
    return out.map(([y, k]) => ({ k: 'follow', f: 'follow', s: 'reading', q: 'Follow the recitation. Tap the last word you hear.', w: y.w, a: k, r: Q.ref(y), au: { g: y.g, f: 0, t: y.seg[k][1] } }));
  },
};
function lev(a, b) { const d = [...Array(a.length + 1)].map((_, i) => [i]); for (let j = 0; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] !== b[j - 1])); return d[a.length][b.length]; }
function mutate(t) {
  const tok = t.match(/th|dh|sh|kh|gh|./gu), sw = { a: ['ā', 'i', 'u'], i: ['ī', 'a'], u: ['ū', 'a'], ā: ['a'], ī: ['i', 'ā'], ū: ['u', 'ā'], ḥ: ['h', 'kh'], h: ['ḥ'], ṣ: ['s'], s: ['ṣ'], ḍ: ['d'], d: ['ḍ'], ṭ: ['t'], t: ['ṭ'], q: ['k'], k: ['q'], 'ʿ': ['ʾ'], 'ʾ': ['ʿ'], dh: ['z'], th: ['s'], kh: ['ḥ'], gh: ['q'] };
  const c = [];
  tok.forEach((x, i) => { for (const y of sw[x] ?? []) { if (tok[i - 1] === x || tok[i + 1] === x || tok[i+1] === '-' || tok[i-1] === '-') continue; const n = [...tok]; n[i] = y; c.push([/[aiuāīū]/.test(x) ? 0 : 1, n.join('')]); } if (i && tok[i - 1] === x) { const n = [...tok]; n.splice(i, 1); c.push([0, n.join('')]); } });
  const v = shuffle(c.filter(x => !x[0])), k = shuffle(c.filter(x => x[0])), out = [];
  for (const x of [v[0], v[1], k[0], ...v.slice(2), ...k.slice(1)]) if (x && x[1] !== t && !out.includes(x[1])) out.push(x[1]);
  if (out.length < 3) throw new Error('mutate ' + t);
  return out.slice(0, 3);
}

// ---- blocks ----
const passage = (s, a, b = a) => { const out = []; for (let i = a; i <= b; i++) { const y = Q.at(s, i); if (y.seg.some(x => !x)) throw new Error(`untimed word in ${s}:${i}`); out.push({ g: y.g, r: `${s}:${i}`, w: y.w, seg: y.seg }); } return out; };
function block(b) {
  if (b.t === 'hear') { const used = new Set(), items = []; for (const [re, n, o = {}] of b.specs) { const { stopOnly, ...rest } = o; let f; if (stopOnly) { const s = new Set(); f = Q.words.filter(x => x.last && re.test(x.w) && x.sk.length >= o.len[0] && x.sk.length <= o.len[1] && x.y.s >= 70 && !s.has(x.sk) && s.add(x.sk)).slice(-n * 3).filter((_, i) => i % 3 === 0).slice(0, n); } else f = Q.find(re, n, { len: [3, 6], ...rest, used }); f.forEach(x => used.add(x.sk)); items.push(...f.map(Q.wordItem)); } return { t: 'hear', title: b.title, x: items }; }
  if (b.t === 'pairs') return { t: 'hear', title: b.title, x: pick(b.rule, b.n).map(Q.pairItem) };
  if (b.t === 'ayah') return { t: 'ayah', name: Q.surahNames[b.s], x: b.info ? RD.passage(b.s, b.a, b.b) : passage(b.s, b.a, b.b) };
  if (b.t === 'irab') { const y = Q.at(b.x[0].s, b.x[0].a); return { t: 'irab', r: b.key, name: Q.surahNames[y.s], x: b.x.map(z => ({ w: RD.find(z).w, au: RD.find(z).au, i: z.i, g: z.g })) }; }
  if (b.t === 'source') { if (!sources[b.s]) throw new Error('No source ' + b.s); return { ...b, s: sources[b.s] }; }
  if (b.t === 'aloud') return typeof b.what === 'string' ? { t: 'aloud', letters: b.what, checks: b.checks } : { t: 'aloud', name: Q.surahNames[b.what[0]], x: passage(...b.what), checks: b.checks };
  if (b.t === 'stops') { const c = [...Q.ayahs].filter(y => y.raw.length < 130 && !y.raw.includes('\u065e')).sort((a, z) => a.raw.length - z.raw.length); return { t: 'stops', x: ['ۘ', 'ۗ', 'ۚ', 'ۖ', 'ۛ'].map(s => { const y = c.find(y => y.raw.includes(s) && y.raw.trim().slice(-2).indexOf(s) < 0) || Q.ayahs.find(y => y.raw.includes(s) && !y.raw.includes('\u065e')); return { s, w: y.raw, r: Q.ref(y), g: y.g }; }) }; }
  return b;
}

// ---- assemble ----
const M = makeGrammar({ shuffle, ar, uniq }); Object.assign(G, Object.fromEntries(['pos', 'def', 'gender', 'number', 'kase', 'pron', 'obj', 'perf', 'impf', 'tense', 'pass', 'root', 'idafa', 'negp'].map(k => [k, M[k]])));
Object.assign(G, makeSarf({ shuffle, ar, uniq, W, has, per }), makeNahw({ shuffle, ar, uniq, has, per }));
const BK = makeBooks({ shuffle, ar, uniq }), stageSkill = { 6: 'nahw', 7: 'nahw', 8: 'balagha', 9: 'vocabulary', 10: 'tafsir', 11: 'tafsir' };
const RD = makeReading({ shuffle, ar, uniq, segs, glossOf, G });
const cats = []; for (let n = 1; existsSync(new URL(`../content/cat${n}.mjs`, import.meta.url)); n++) cats.push((await import(`../content/cat${n}.mjs`)).default); let total = 0; const credits = {};
const meta = { id: 'quranic-arabic', language: 'Quranic Arabic', dir: 'rtl', pass: 80, skills, stages, categories: [] };
const FROM = +(process.env.FROM ?? 0); // FROM=39 checks only the newest categories and leaves the course list alone
for (const c of cats) {
  if (c.id < FROM) continue;
  const pool = {};
  const rows = []; c.lessons.forEach((l, i) => { if (!l.read) return; l.rows = l.read.rows.map(RD.find); rows.push(...l.rows); assign(c.id, i, RD.inside(l.read.ranges)); });
  const lessons = c.lessons.map((l, i) => {
    const id = `${c.id}-${i + 1}`, qs = [];
    for (const [q, ok, ...r0] of l.qs) { const r = [...r0], s = c.stage > 1 && !skills[r[r.length - 1]] ? c.stage === 3 ? 'sarf' : stageSkill[c.stage] ?? 'nahw' : r.pop(), why = r.pop(); qs.push({ f: 'concept', s, q, o: [ok, ...r], why, oa: [ok, ...r].every(x => /^\{[^}]*\}$/.test(x)) ? 1 : 0 }); }
    for (const [g, ...a] of l.gen) qs.push(...G[g](...a));
    if (l.book) qs.push(...BK(l.book, c.lessons.map(z => z.book), stageSkill[c.stage], RD.find), ...(l.book.drills.length ? RD.drills(l.book.drills) : []));
    const intro = [], outro = [];
    if (c.stage > 1) {
      qs.push(...M.vocab(c.id, i), ...(l.read ? [...RD.lines(l.rows, rows), ...RD.drills(l.read.ranges), ...RD.follow(l.read.ranges)] : M.phrase(c.id, i)));
      const vw = vocabFor(c.id, i); if (vw.length) intro.push({ t: 'vocab', x: vw.map(vocabItem) });
      if (l.read) { l.read.ranges.forEach(([s, a, b]) => intro.push({ t: 'ayah', name: Q.surahNames[s], x: RD.passage(s, a, b) })); intro.push({ t: 'phrases', x: l.rows }); }
      const ph = M.phraseBlock(c.id, i); if (ph.length) outro.push({ t: 'phrases', x: ph.map(({ w, g, au, r }) => ({ w, g, au, r })) });
    }
    const seen = new Set();
    pool[id] = qs.map(q => { const o = { i: md5(JSON.stringify([q.f, q.q, q.ar, q.au, q.o?.[0], q.a, q.w])).slice(0, 8), k: 'mc', ...q }; if (!o.oa) delete o.oa; return o; }).filter(q => !seen.has(q.i) && seen.add(q.i));
    for (const q of pool[id]) { if (q.k === 'mc') { if (new Set(q.o).size !== q.o.length || q.o.some(x => !x) || q.o.length < 2) throw new Error(`Bad options in ${id}: ${q.q} ${q.o}`); } if (!skills[q.s]) throw new Error(`Bad skill ${q.s} in ${id}`); }
    if (pool[id].length < 14) throw new Error(`${id} has only ${pool[id].length} questions`);
    total += pool[id].length;
    const plain = t => t.replace(/[{}]/g, '');
    return { id, title: plain(l.title), goal: plain(l.goal), body: [...intro, ...l.body.map(block), ...outro] };
  });
  if (lessons.length !== 20) throw new Error(`Category ${c.id} has ${lessons.length} lessons`);
  writeFileSync(new URL(`cat-${c.id}.json`, OUT), JSON.stringify({ id: c.id, lessons, pool }));
  meta.categories.push({ id: c.id, stage: c.stage, title: c.title, about: c.about, weeks: c.weeks, gate: !!c.gate, ready: true, lessons: lessons.map(({ id, title, goal }) => ({ id, title, goal })) });
  console.log(`Category ${c.id}: ${lessons.length} lessons, ${Object.values(pool).flat().length} questions`);
}
if (FROM) process.exit(0);
planned.slice(cats.length - 8).forEach((p, i) => meta.categories.push({ id: cats.length + 1 + i, ...p, ready: false }));
meta.core = { words: allWords.all, share: Math.floor(coverage() * 100) };
writeFileSync(new URL('course.json', OUT), JSON.stringify(meta));
writeFileSync(new URL('letters.json', OUT), JSON.stringify({ places, areas, letters: letters.map(l => ({ ...l, audio: commons(l.audio[0]), by: l.audio[1], lic: l.audio[2], page: 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(l.audio[0].replace(/ /g, '_')), heavy: sifat.istila.includes(l.c) })) }));
writeFileSync(new URL('../index.json', OUT), JSON.stringify([{ id: 'quranic-arabic', title: 'Quranic Arabic', native: 'العربية', about: 'Learn to read the Quran and understand it in Arabic, from the first letter to classical commentary.', categories: meta.categories.length, written: cats.length, lessons: cats.length * 20 }]));
if (LAST_WRITTEN !== cats.length) throw new Error(`Set LAST_WRITTEN to ${cats.length} in public/js/rules.js`);
console.log(`${total} questions in all; ${meta.categories.length} categories; ${allWords.all} words cover ${(coverage() * 100).toFixed(1)}% of the text`);
