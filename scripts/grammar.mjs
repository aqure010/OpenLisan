// Exercises for Stage 2 on. Every answer comes from the tagged grammar data, not from hand-typed keys.
import { readFileSync, existsSync } from 'node:fs';
import * as Q from './quran.mjs';
const rd = f => readFileSync(new URL(f, import.meta.url), 'utf8');
const morph = JSON.parse(rd('../data/morphology.json')).ayahs;
const flat = s => Q.skel(s).replace(/[أإآٱا]/g, 'ا').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ء/g, '');
const nfc = s => s.normalize('NFC');
for (const x of Q.words) {
  const m = morph[x.y.g - 1]?.[x.i]; if (!m) continue;
  x.sg = m.split('~').map(s => { const [f, p, ...a] = s.split('/'), A = a.join('/').split('|'); return { f, p, A, lem: nfc(A.find(z => z.startsWith('LEM:'))?.slice(4) ?? ''), root: A.find(z => z.startsWith('ROOT:'))?.slice(5) }; });
  x.main = x.sg.filter(s => !s.A.includes('PREF') && !s.A.includes('SUFF'));
  x.pre = x.sg.filter(s => s.A.includes('PREF')); x.suf = x.sg.filter(s => s.A.includes('SUFF'));
}
export const W = Q.words.filter(x => x.sg && x.main.length === 1);
export const has = (x, t) => x.main[0].A.includes(t);
export const per = x => x.main[0].A.find(t => /^[123][MF]?[SDP]$/.test(t));

// ---- vocabulary ----
export const gloss = rd('../content/glossary.txt').trim().split('\n').map(l => { return entry(l.split('|')); });
const extra = ['glossary3.txt', 'glossary4.txt'].map(f => rd('../content/' + f).trim()).join('\n').split('\n').map(l => { const [c, ...r] = l.split('|'); return { ...entry(r), c: +c }; });
// Words met first in the reading lessons: 'r' may be taught, 'n' is a name. All of them explain a tapped word.
const met = ['glossary5.txt', 'glossary6.txt'].filter(f => existsSync(new URL('../content/' + f, import.meta.url))).map(f => rd('../content/' + f).trim()).join('\n').split('\n').map(l => { const [c, ...r] = l.split('|'); return { ...entry(r), name: c === 'n' }; });
function entry([k, d, g]) { const [lem, p] = nfc(k).split('/'); return { id: nfc(k), lem, p, d: d || lem, g, n: 0, ex: [] }; }
const all = [...gloss, ...extra, ...met], byId = Object.fromEntries(all.map(g => [g.id, g]));
let total = 0;
for (const a of morph) for (const w of a ?? []) for (const s of w.split('~')) { const [, p, ...t] = s.split('/'), A = t.join('/').split('|'); if (A.includes('PREF') || A.includes('SUFF')) continue; total++; const g = byId[`${nfc(A.find(z => z.startsWith('LEM:'))?.slice(4) ?? '')}/${p}`]; if (g) g.n++; }
for (const x of Q.words) for (const s of x.main ?? []) { const g = byId[`${s.lem}/${s.p}`]; if (g) { if (x.main.length === 1 && !x.last && x.pre.length <= 1 && !x.suf.length) g.ex.push(x); } }
for (const g of all) { if (!g.n) throw new Error('No occurrences: ' + g.id); if (g.name !== undefined && g.ex.length > 1) continue; if (g.ex.length < 2) for (const x of W) if (x.main[0].lem === g.lem && x.main[0].p === g.p) g.ex.push(x); const base = g.d.split(' / ').map(flat), forms = g.d.split(' / ').map(nfc), exact = x => (forms.length > 1 && forms.includes(nfc(x.w)) ? -1 : base.includes(flat(x.w)) ? 0 : base.some(b => flat(x.w).replace(/^ال/, '') === b) ? 1 : 2) + (x.main[0].A.includes('PASS') ? 3 : 0); g.ex.sort((a, b) => exact(a) - exact(b) || (a.y.s < 50) - (b.y.s < 50) || a.sk.length - b.sk.length || a.y.g - b.y.g); }
gloss.sort((a, b) => b.n - a.n);
// Two glosses that share a main word are never offered against each other.
const sense = g => g.g.toLowerCase().split(/[^a-z]+/).filter(w => w.length > 2 && !['the', 'one', 'who', 'and', 'all', 'most', 'ever', 'very', 'past', 'verb', 'before', 'future', 'with'].includes(w));
const twins = [['indeed', 'certainly'], ['mercy', 'compassionate'], ['merciful', 'mercy'], ['forgive', 'forgiving'], ['people', 'nation'], ['which', 'whoever'], ['that', 'which'], ['last', 'lasting']];
const close = (a, b) => { const A = sense(a), B = sense(b); return A.some(w => B.includes(w)) || twins.some(([x, y]) => (A.includes(x) && B.includes(y)) || (A.includes(y) && B.includes(x))); };
const taught = {}, used = new Set(); // reading lessons: "cat-lesson" -> words
export const coverage = () => [...gloss, ...extra, ...used].reduce((s, g) => s + g.n, 0) / total;
export const glossOf = s => s.lem === 'عاد' && s.A.includes('PN') ? 'ʿĀd, a people' : byId[`${s.lem}/${s.p}`]?.g;
export const segs = (y, i) => { const m = morph[y.g - 1]?.[i]; return m && m.split('~').map(s => { const [f, p, ...a] = s.split('/'), A = a.join('/').split('|'); return { f, p, A, lem: nfc(A.find(z => z.startsWith('LEM:'))?.slice(4) ?? ''), root: A.find(z => z.startsWith('ROOT:'))?.slice(5) }; }); };
// Gives a reading lesson up to n new words from its own passage, the most frequent in the Quran first.
export function assign(cat, i, inside, n = 4) { const here = new Map(); for (const x of Q.words) if (x.main?.length === 1 && inside(x)) { const g = byId[`${x.main[0].lem}/${x.main[0].p}`]; if (g && !g.name && met.includes(g) && !used.has(g) && !here.has(g)) here.set(g, x); }
  taught[`${cat}-${i}`] = [...here].sort((a, b) => b[0].n - a[0].n).slice(0, n).map(([g, x]) => { used.add(g); g.ex = [x, ...g.ex.filter(z => z !== x)]; if (g.p === 'V') g.d = x.w; return g; }); }
const nouns = gloss.filter(g => g.p !== 'V'), verbs = gloss.filter(g => g.p === 'V');
export const vocabFor = (cat, i) => { if (taught[`${cat}-${i}`]) return taught[`${cat}-${i}`]; if (cat > 8) { const p = extra.filter(g => g.c === cat); return p.slice(Math.round(i * p.length / 20), Math.round((i + 1) * p.length / 20)); } const [pool, first] = cat <= 6 ? [nouns, 4] : [verbs, 7], slots = cat <= 6 ? 60 : 40, k = (cat - first) * 20 + i; return pool.slice(Math.round(k * pool.length / slots), Math.round((k + 1) * pool.length / slots)); };
export const known = (cat, i) => { const out = []; for (let c = 4; c <= cat; c++) for (let l = 0; l < 20; l++) if (c < cat || l <= i) out.push(...vocabFor(c, l)); return out; };
export const vocabItem = g => ({ d: g.d, g: g.g, n: g.n, ex: g.ex[0].w, au: Q.clip(g.ex[0].y, g.ex[0].i), r: Q.ref(g.ex[0].y) });

// ---- phrases ----
const T = Q.ayahs.map(y => y.aligned ? y.w.map(flat) : []);
export const phrases = rd('../content/phrases.txt').trim().split('\n').map(l => {
  const [c, a, g] = l.split('|'), k = a.split(' ').map(flat);
  for (let n = Q.ayahs.length - 1; n >= 0; n--) { const w = T[n]; for (let i = 0; i + k.length <= w.length; i++) if (k.every((z, j) => w[i + j] === z) && Q.ayahs[n].seg[i] && Q.ayahs[n].seg[i + k.length - 1]) { const y = Q.ayahs[n]; return { c: +c, w: y.w.slice(i, i + k.length).join(' '), g, au: Q.clip(y, i, i + k.length - 1), r: Q.ref(y) }; } }
  throw new Error('Phrase not found: ' + a);
});

const like = (a, b) => (a.d.includes(' / ') === b.d.includes(' / ') ? 1 : 0) + (a.p === b.p ? 2 : 0);
export function makeGrammar({ shuffle, ar, uniq, addMeaning }) {
  const easy = x => x.sk.length >= 2 && x.sk.length <= 8;
  const take = (list, n0, key = x => x.sk) => { const n = Math.ceil(n0); const s = new Set(), c = list.filter(x => easy(x) && !s.has(key(x)) && s.add(key(x))); const a = shuffle(c.filter(x => x.y.s >= 50)), b = shuffle(c.filter(x => x.y.s < 50)); const o = [...a, ...b].slice(0, n); if (o.length < Math.min(n, 4)) throw new Error('Too few examples: ' + o.length + '/' + n); return o; };
  const q = (x, f, s, text, right, wrong, why) => ({ f, s, q: text, ar: x.w, o: [right, ...wrong], ...(why ? { why } : {}), pl: { au: Q.clip(x.y, x.i) } });
  const spread = (keys, n, fn) => keys.flatMap(k => fn(k, Math.ceil(n / keys.length)));
  const noun = x => x.main[0].p === 'N' && !['PRON', 'DEM', 'REL', 'INTG', 'COND', 'T', 'LOC', 'PN'].some(t => has(x, t));
  const PRN = { '3MS': ['his', 'him'], '3FS': ['her, its', 'her, it'], '3MP': ['their', 'them'], '2MS': ['your (one man)', 'you (one man)'], '2MP': ['your (a group)', 'you (a group)'], '1P': ['our', 'us'], '1S': ['my', 'me'] };
  const SUB = { '3MS': 'he', '3FS': 'she (or it)', '3MP': 'they', '2MS': 'you (one man)', '2MP': 'you (a group)', '1P': 'we', '1S': 'I' };
  const suffixPron = x => x.suf.filter(s => s.A.includes('PRON')).map(s => s.A.find(t => PRN[t]));
  const ENDING = { NOM: /[\u064f\u064c]$/, ACC: /[\u064e\u064b]ا?$/, GEN: /[\u0650\u064d]$/ };
  const CN = { NOM: 'Rafʿ (-u)', ACC: 'Naṣb (-a)', GEN: 'Jarr (-i)' };
  const strict = w => w.replace(/[\u06e2\u06ed\u06e5\u06e6]/g, '');
  const adjacent = f => Q.pairs.filter(p => { const a = p.y.w && idx.get(p.y.g * 1000 + p.i), b = idx.get(p.y.g * 1000 + p.i + 1); return a?.main?.length === 1 && b?.main?.length === 1 && f(a, b); });
  const idx = new Map(Q.words.map(x => [x.y.g * 1000 + x.i, x]));
  const pairQ = (p, f, s, text, right, wrong, why) => ({ f, s, q: text, ar: p.a + ' ' + p.b, o: [right, ...wrong], why, pl: { au: Q.pairItem(p).au } });
  const takeP = (l, n) => { const s = new Set(); const c = l.filter(p => { const k = Q.skel(p.a) + Q.skel(p.b); return k.length <= 14 && !s.has(k) && s.add(k); }); return shuffle(c).slice(0, n); };
  return {
    pos: n => spread(['N', 'V', 'P'], n, (k, m) => take(W.filter(x => x.main[0].p === k && (k !== 'P' ? x.sk.length > 2 && !has(x, 'PRON') : byId[`${x.main[0].lem}/P`] && !x.suf.length && !x.pre.length)), m).map(x => q(x, 'pos', 'nahw', 'What kind of word is this?', { N: 'Noun', V: 'Verb', P: 'Particle' }[k], ['Noun', 'Verb', 'Particle'].filter(z => z !== { N: 'Noun', V: 'Verb', P: 'Particle' }[k])))),
    def: n => [...take(W.filter(x => noun(x) && x.pre.some(s => s.A.includes('DET')) && !x.suf.length), n / 2).map(x => q(x, 'def', 'nahw', 'Is this noun definite or indefinite?', 'Definite', ['Indefinite'], 'It has alif-lām.')), ...take(W.filter(x => noun(x) && has(x, 'INDEF') && /[\u064b-\u064d][\u06e2\u06ed]?ا?$/.test(x.w) && !x.suf.length), n / 2).map(x => q(x, 'def', 'nahw', 'Is this noun definite or indefinite?', 'Indefinite', ['Definite'], 'It has tanwīn.'))],
    gender: n => [...take(W.filter(x => noun(x) && /ة/.test(x.w) && ['F', 'FS', 'FP'].some(t => has(x, t))), n / 2).map(x => q(x, 'gender', 'nahw', 'Is this noun masculine or feminine?', 'Feminine', ['Masculine'], 'It ends in tāʾ marbūṭah.')), ...take(W.filter(x => noun(x) && ['M', 'MS'].some(t => has(x, t)) && !/[ةىت]/.test(x.w) && byId[`${x.main[0].lem}/N`]), n / 2).map(x => q(x, 'gender', 'nahw', 'Is this noun masculine or feminine?', 'Masculine', ['Feminine'], 'It is masculine, with no feminine sign.'))],
    number: n => { const nm = { S: 'One', D: 'Two', P: 'Many' }, f = { S: x => (has(x, 'MS') || has(x, 'FS')) && /[\u064b-\u0650]ا?$/.test(x.w), D: x => (has(x, 'MD') || has(x, 'FD')) && /(انِ|َيْنِ)$/.test(x.w), P: x => (has(x, 'MP') && /(ُونَ|ِينَ)$/.test(x.w)) || (has(x, 'FP') && /(َٰت|ات)[\u064b-\u0650]$/.test(x.w)) }; return spread(['S', 'D', 'P'], n, (k, m) => take(W.filter(x => noun(x) && !x.suf.length && f[k](x)), m).map(x => q(x, 'number', 'nahw', 'Is this one, two or many?', nm[k], Object.values(nm).filter(z => z !== nm[k])))); },
    kase: (ks, n) => spread(ks, n, (k, m) => take(W.filter(x => noun(x) && has(x, k) && !x.suf.length && !x.last && ENDING[k].test(strict(x.w)) && !/(\u0670|ا)ت.$/.test(x.w) && !/(ِينَ|ُونَ|َيْنِ|انِ)$/.test(x.w) && !(k === 'GEN' && /\u0650$/.test(x.w) && has(x, 'ACC'))), m).map(x => q(x, 'kase', 'nahw', 'Which case does the ending show?', CN[k], Object.values(CN).filter(z => z !== CN[k])))),
    pron: (kind, n) => { const j = kind === 'noun' ? 0 : 1, ks = ['3MS', '3FS', '3MP', '2MS', '2MP', '1P', '1S']; return spread(ks, n, (k, m) => take(W.filter(x => { const s = suffixPron(x); return s.length === 1 && s[0] === k && (kind === 'noun' ? noun(x) && !has(x, 'ACT_PCPL') : has(x, 'P') && x.main[0].p === 'P'); }), m).map(x => q(x, 'pron', 'nahw', kind === 'noun' ? 'What does the ending of this noun mean?' : 'Which pronoun is attached here?', PRN[k][j], shuffle(ks.filter(z => z !== k)).slice(0, 3).map(z => PRN[z][j])))).slice(0, n + 2); },
    obj: n => { const ks = ['3MS', '3MP', '2MP', '1P', '2MS']; return spread(ks, n, (k, m) => take(W.filter(x => { const s = suffixPron(x); return x.main[0].p === 'V' && has(x, 'PERF') && !has(x, 'PASS') && s.length === 1 && s[0] === k && per(x) === '3MS' && !x.pre.length; }), m).map(x => q(x, 'obj', 'nahw', '“He …” whom? Which object is attached to this verb?', PRN[k][1], shuffle(ks.filter(z => z !== k)).slice(0, 3).map(z => PRN[z][1])))); },
    perf: (ks, n) => spread(ks, n, (k, m) => take(W.filter(x => x.main[0].p === 'V' && has(x, 'PERF') && !has(x, 'PASS') && per(x) === k && !suffixPron(x).some(s => s !== k) && suffixPron(x).length <= 1 && !x.pre.length), m).map(x => q(x, 'perf', 'sarf', 'Who did it?', SUB[k], shuffle(uniq([...ks, '3MS', '3MP', '1P', '2MP']).filter(z => z !== k)).slice(0, 3).map(z => SUB[z])))),
    impf: (ks, n) => spread(ks, n, (k, m) => take(W.filter(x => x.main[0].p === 'V' && has(x, 'IMPF') && !has(x, 'PASS') && has(x, 'MOOD:IND') && per(x) === k && !suffixPron(x).some(s => s !== k) && !x.pre.length), m).map(x => q(x, 'impf', 'sarf', 'Who does it?', SUB[k], shuffle(uniq([...ks, '3MP', '1S', '1P', '2MP']).filter(z => z !== k)).slice(0, 3).map(z => SUB[z])))),
    tense: n => { const nm = { PERF: 'Past', IMPF: 'Present', IMPV: 'Command' }; return spread(Object.keys(nm), n, (k, m) => take(W.filter(x => x.main[0].p === 'V' && has(x, k) && (k !== 'IMPF' || has(x, 'MOOD:IND')) && !x.pre.length && suffixPron(x).length <= 1 && x.sk.length > 2), m).map(x => q(x, 'tense', 'sarf', 'Which form is this verb?', nm[k], Object.values(nm).filter(z => z !== nm[k])))); },
    pass: n => spread([1, 0], n, (k, m) => take(W.filter(x => x.main[0].p === 'V' && has(x, 'PASS') === !!k && !has(x, 'IMPV') && has(x, 'VF:1') && !x.pre.length && !x.suf.some(s => s.A.includes('PRON') && s.A.includes('3MS')) && x.sk.length > 2), m).map(x => q(x, 'pass', 'sarf', 'Is this verb active or passive?', k ? 'Passive: it is or was done' : 'Active: someone does or did it', [k ? 'Active: someone does or did it' : 'Passive: it is or was done']))),
    root: n => { const ok = /^[بتثجحخدذرزسشصضطظعغفقكلمنه]{3}$/, sp = r => ar([...r].join(' ')), roots = uniq(W.map(x => x.main[0].root).filter(r => r && ok.test(r) && r[1] !== r[2])); return take(W.filter(x => roots.includes(x.main[0].root) && [...x.main[0].root].every(c => x.sk.includes(c)) && x.sk.length >= 4), n, x => x.main[0].root).map(x => { const r = x.main[0].root, near = shuffle(roots.filter(z => z !== r && [...z].filter(c => r.includes(c)).length === 2)).slice(0, 3); return { ...q(x, 'root', 'sarf', 'Which three letters are the root?', sp(r), near.map(sp)), oa: 1 }; }).filter(z => z.o.length === 4); },
    idafa: n => { const A = 'X of Y (iḍāfah)', B = 'Noun and adjective', D = (x) => x.pre.some(s => s.A.includes('DET')), clean = x => x.pre.every(s => s.A.includes('DET')) && !x.suf.length;
      const i = adjacent((a, b) => noun(a) && !has(a, 'ADJ') && !D(a) && !has(a, 'INDEF') && !a.suf.length && !/[\u064b-\u064d]/.test(a.w) && ENDING[has(a, 'NOM') ? 'NOM' : has(a, 'ACC') ? 'ACC' : 'GEN'].test(a.w) && b.main[0].p === 'N' && !['PRON', 'REL', 'DEM', 'ADJ'].some(t => has(b, t)) && has(b, 'GEN') && b.pre.every(s => s.A.includes('DET')) && !b.suf.length && (D(b) || has(b, 'INDEF') || has(b, 'PN')));
      const j = adjacent((a, b) => noun(a) && !has(a, 'ADJ') && clean(b) && has(b, 'ADJ') && b.main[0].p === 'N' && !a.suf.length && D(a) === D(b) && has(a, 'INDEF') === has(b, 'INDEF') && (D(a) || has(a, 'INDEF')) && ['NOM', 'ACC', 'GEN'].some(c => has(a, c) && has(b, c)));
      return [...takeP(i, n / 2).map(p => pairQ(p, 'idafa', 'nahw', 'What joins these two words?', A, [B], 'The first noun has neither alif-lām nor tanwīn, and the second is in jarr.')), ...takeP(j, n / 2).map(p => pairQ(p, 'idafa', 'nahw', 'What joins these two words?', B, [A], 'The two match in definiteness and case.'))]; },
    negp: n => { const T = { lam: ['did not (past)', p => p.a === 'لَمْ' || /^(أَ|وَ|فَ|أَوَ|أَفَ)لَمْ$/.test(p.a)], lan: ['will never (future)', p => /^(وَ|فَ|بَل )?لَن$/.test(p.a) || /^(وَ|فَ)?لَنْ$/.test(p.a)], la: ['does not (present)', null], nahy: ['do not! (prohibition)', null], ma: ['did not (past)', null], sawfa: ['will (future)', null] };
      const V = (b, t) => b.main[0].p === 'V' && !b.pre.length && has(b, t);
      const L = { lam: adjacent((a, b) => a.main[0].lem === 'لَم' && !a.pre.some(s => s.f === 'أَ') && V(b, 'IMPF')), lan: adjacent((a, b) => a.main[0].lem === 'لَن' && V(b, 'IMPF')), la: adjacent((a, b) => a.main[0].lem === 'لا' && has(a, 'NEG') && a.w.length < 6 && V(b, 'IMPF') && has(b, 'MOOD:IND')), nahy: adjacent((a, b) => has(a, 'PRO') && a.main[0].lem === 'لا' && V(b, 'IMPF') && /^2/.test(per(b) ?? '')), ma: adjacent((a, b) => a.main[0].p === 'P' && a.main[0].lem === 'ما' && has(a, 'NEG') && V(b, 'PERF')), sawfa: adjacent((a, b) => a.main[0].lem === nfc('سَوْف') && V(b, 'IMPF')) };
      const all = uniq(Object.values(T).map(t => t[0])); return Object.keys(T).flatMap(k => takeP(L[k], Math.max(2, Math.ceil(n / 5))).map(p => pairQ(p, 'negp', 'nahw', 'What does the first word do to the verb here?', T[k][0], shuffle(all.filter(z => z !== T[k][0])).slice(0, 3), undefined))).map(z => (delete z.why, z)); },
    vocab(cat, i) {
      const now = vocabFor(cat, i), old = shuffle(known(cat, i).filter(g => !now.includes(g))).slice(0, 5), pool = known(cat, i).length > 12 ? known(cat, i) : gloss.slice(0, 40), out = [];
      const wrong = g => { const s = new Set([g.g]); return shuffle(pool.filter(z => (z.p === 'V') === (g.p === 'V') && z !== g)).concat(shuffle(pool.filter(z => z !== g)), shuffle(gloss.filter(z => (z.p === 'V') === (g.p === 'V')))).filter(z => z.d !== g.d && !close(z, g) && !s.has(z.g) && s.add(z.g)).slice(0, 40).sort((a, b) => like(b, g) - like(a, g)).slice(0, 3); };
      for (const g of now) {
        const x = g.ex[Math.min(1, g.ex.length - 1)];
        out.push({ f: 'mean', s: 'vocabulary', q: 'What does this word mean?', ar: g.d, o: [g.g, ...wrong(g).map(z => z.g)] });
        out.push({ f: 'word', s: 'vocabulary', q: `Which word means “${g.g}”?`, o: [g, ...wrong(g)].map(z => ar(z.d)), oa: 1 });
        out.push({ f: 'hearmean', s: 'vocabulary', q: 'Listen. Which core word do you hear, in some form?', au: Q.clip(x.y, x.i), o: [g.g, ...wrong(g).map(z => z.g)], pl: { au: Q.clip(x.y, x.i) } });
      }
      for (const g of old) { const x = g.ex[Math.floor(g.ex.length / 2)]; out.push({ f: 'incontext', s: 'vocabulary', q: 'Which core meaning do you recognize in this word?', ar: x.w, o: [g.g, ...wrong(g).map(z => z.g)], pl: { au: Q.clip(x.y, x.i) } }); }
      return out;
    },
    phrase(cat, i) {
      const mine = phrases.filter(p => p.c === cat), upto = mine.filter((_, k) => Math.floor(k * 20 / mine.length) <= i), set = shuffle(upto).slice(0, 4), before = shuffle(phrases.filter(p => p.c < cat)).slice(0, 2);
      return [...set, ...before].map(p => ({ f: 'phrase', s: 'comprehension', q: 'What does this mean?', ar: p.w, o: [p.g, ...shuffle(phrases.filter(z => z.g !== p.g && z.c <= Math.max(8, cat) && Math.abs(z.g.length - p.g.length) < 45)).slice(0, 3).map(z => z.g)], pl: { au: p.au } }));
    },
    phraseBlock: (cat, i) => { const mine = phrases.filter(p => p.c === cat); return mine.filter((_, k) => Math.floor(k * 20 / mine.length) === i); },
  };
}

export const words = { core: gloss.length, get all() { return gloss.length + extra.length + used.size; } };
