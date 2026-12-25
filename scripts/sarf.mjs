// Word-science exercises for Stage 3. The forms, roots and persons come from the tagged data; the patterns are worked out from them.
import * as Q from './quran.mjs';
const WEAK = 'وي', HAMZA = 'أءإئؤ';
export function rootKind(r) {
  if (!r) return null; if (r.length === 4) return 'quad'; if (r.length !== 3) return null;
  const w = [...r].map(c => WEAK.includes(c)), h = [...r].some(c => HAMZA.includes(c)), n = w.filter(Boolean).length;
  if (n >= 2) return h ? null : 'lafif'; if (n && h) return null; // both weak and hamzated: never asked about
  if (n) return ['mithal', 'ajwaf', 'naqis'][w.indexOf(true)];
  if (r[1] === r[2]) return h ? null : 'doubled'; return h ? 'hamza' : 'sound';
}
const KIND = { sound: 'Sound', doubled: 'Doubled', hamza: 'Hamzated', mithal: 'First-weak', ajwaf: 'Middle-weak', naqis: 'Last-weak', lafif: 'Doubly weak', quad: 'Four-letter' };
const FNAME = { 1: 'Form I, {فَعَلَ}', 2: 'Form II, {فَعَّلَ}', 3: 'Form III, {فَاعَلَ}', 4: 'Form IV, {أَفْعَلَ}', 5: 'Form V, {تَفَعَّلَ}', 6: 'Form VI, {تَفَاعَلَ}', 7: 'Form VII, {ٱنْفَعَلَ}', 8: 'Form VIII, {ٱفْتَعَلَ}', 9: 'Form IX, {ٱفْعَلَّ}', 10: 'Form X, {ٱسْتَفْعَلَ}' };
export function pattern(f, root) { // null when a helper letter could be mistaken for a root letter
  if (!root || rootKind(root) !== 'sound' || 'متنسأ'.includes(root[0]) || root[1] === 'ت' || root[1] === root[0]) return null;
  let s = f.replace(/[\u06d6-\u06ed]/g, '').replace(/ٱ/g, 'ا').replace(/^(.)\u0651/, '$1').replace(/\u064e\u0670/g, '\u064eا').replace(/ـ/g, ''), out = '', k = 0;
  for (const c of s) if (k < 3 && c === root[k]) out += 'فعل'[k++]; else out += c;
  return k === 3 ? out.replace(/^ا/, 'ٱ') : null;
}
const bare = p => p.replace(/[\u064b-\u0650]ا?$/, '');
// Broken plurals whose singular in the data is certain.
const SING = new Set('قَلْب بَصَر سَفِيه شَيْطان شَهِيد نَهَر زَوْج اسْم نَبِيّ يَتِيم رَسُول عَبْد ظَهْر عَمَل وَجْه مال سَبَب بَطْن بَيْت باب رَأْس شَهْر أَمْر وَلَد قَدَم وَلِيّ ضَعِيف فَقِير غَنِيّ كِتاب ذَنب صَدْر نَبَأ قَلَم أَجْر رَبّ لِسان عَدُوّ دُبُر سُنَّة شَرِيك مَرِيض سَبِيل مَلِك أُمَّة مَثَل شِيعَة قَرْيَة نَجْم ثَقِيل قَصْر جَبَل لَوْح حُوت عُنُق إِمام سُورَة حِزْب قَرْن حَدِيث ظِلّ طَرَف لَوْن حَبْل جِذْع قَبْر لَحْم سُوق كَنز شاعِر غُرْفَة رِيح مِصْباح قَرِين كَوْكَب صُورَة شَيْخ أُفُق جَناح جُند رِجْل يَد يَتِيم وارِث سَقْف جِسْم خَلِيفَة فاحِشَة إِلٰه عَيْن مِيزان سُنبُلَة'.normalize('NFC').split(' '));

export function makeSarf({ shuffle, ar, uniq, W, has, per }) {
  const S = x => x.main[0], easy = x => x.sk.length >= 2 && x.sk.length <= 9, vf = x => +(S(x).A.find(t => /^VF:/.test(t))?.slice(3) ?? 0);
  const take = (list, n, key = x => S(x).root + vf(x)) => { const s = new Set(), c = list.filter(x => easy(x) && !s.has(key(x)) && s.add(key(x))); const o = [...shuffle(c.filter(x => x.y.s >= 40)), ...shuffle(c.filter(x => x.y.s < 40))].slice(0, n); if (!o.length) throw new Error(`Too few examples: ${o.length}/${n}`); return o; };
  const q = (x, f, text, o, extra = {}) => ({ f, s: 'sarf', q: text, ar: x.w, o, pl: { au: Q.clip(x.y, x.i) }, ...extra });
  const each = (ks, n) => ks.map(k => [k, Math.ceil(n / ks.length)]);
  const verb = x => S(x).p === 'V' && S(x).root, plain = x => !x.pre.length && x.suf.filter(s => s.A.includes('PRON')).length <= 1;
  const sp = r => ar([...r].join(' '));
  const ACTPAT = { 1: /^.\u0651?\u064e(ا|\u0670).\u0650/ };
  const doer = x => S(x).p === 'N' && has(x, 'ACT_PCPL') && (vf(x) === 1 ? ACTPAT[1].test(S(x).f) : /^م\u064f/.test(S(x).f) || /^\u0651?م/.test(S(x).f)), got = x => S(x).p === 'N' && has(x, 'PASS_PCPL') && (vf(x) === 1 ? /^م\u0651?\u064e.*و/.test(S(x).f) : /^م\u0651?\u064f/.test(S(x).f)), act = x => S(x).p === 'N' && has(x, 'VN') && !['ترق', 'أثر'].includes(S(x).root); // two tags in the data that name things, not acts
  return {
    // Which verb form is this?
    vform: (fs, n, kinds = ['sound']) => each(fs, n).flatMap(([k, m]) => take(W.filter(x => verb(x) && plain(x) && vf(x) === k && !has(x, 'PASS') && kinds.includes(rootKind(S(x).root)) && x.sk.length > 2), m).map(x => q(x, 'vform', 'Which form is this verb?', [k, ...shuffle([1, 2, 3, 4, 5, 6, 7, 8, 10].filter(z => z !== k)).sort((a, b) => fs.includes(b) - fs.includes(a)).slice(0, 3)].map(z => FNAME[z]), { why: `The root is ${sp(S(x).root)}. Everything else is added.` }))),
    // What kind of root is behind this verb?
    rkind: (ks, n) => each(ks, n).flatMap(([k, m]) => take(W.filter(x => verb(x) && plain(x) && x.sk.length > 1 && rootKind(S(x).root) === k), m).map(x => q(x, 'rkind', `This verb comes from the root ${sp(S(x).root)}. What kind of root is that?`, [KIND[k], ...shuffle(Object.keys(KIND).filter(z => z !== k && z !== 'quad')).slice(0, 3).map(z => KIND[z])]))),
    // Find a root that has lost or changed a letter. The wrong choices put the weak letter elsewhere.
    wroot: (ks, n, forms = [1]) => each(ks, n).flatMap(([k, m]) => take(W.filter(x => verb(x) && plain(x) && forms.includes(vf(x)) && rootKind(S(x).root) === k && x.sk.length > 1), m).map(x => { const r = S(x).root, L = [...r], w = L.find(c => WEAK.includes(c)) ?? 'و', [a, b] = k === 'doubled' ? [L[0], L[1]] : L.filter(c => !WEAK.includes(c)); const all = [w + a + b, a + w + b, a + b + w, a + b + b].filter(z => z !== r); return q(x, 'wroot', 'What is the root of this verb?', [r, ...all.slice(0, 3)].map(sp), { oa: 1, why: `The root is ${sp(r)}: ${KIND[k].toLowerCase()}.` }); })),
    // Pattern of a word
    wazn: (kind, n, forms = [1, 2, 3, 4, 5, 6, 7, 8, 10]) => {
      const F = { perf: x => verb(x) && has(x, 'PERF') && per(x) === '3MS' && !has(x, 'PASS'), impf: x => verb(x) && has(x, 'IMPF') && has(x, 'MOOD:IND') && per(x) === '3MS' && !has(x, 'PASS'), pass: x => verb(x) && has(x, 'PASS') && per(x) === '3MS' && !has(x, 'MOOD:JUS'), noun: x => S(x).p === 'N' && S(x).root && !has(x, 'PN') && !/(MD|FD)/.test(S(x).A.join()), part: x => doer(x) || got(x), vn: x => act(x), plural: x => S(x).p === 'N' && S(x).root && has(x, 'MP') }[kind];
      const c = W.filter(x => F(x) && !x.suf.length && (!vf(x) || kind === 'noun' || kind === 'plural' || forms.includes(vf(x)))).map(x => { let p = pattern(S(x).f, S(x).root); if (p && !/perf|impf|pass/.test(kind)) p = /(ُونَ|ِينَ|ات|َات.|\u0650[ىي]|\u064f?و|[ؤئ])$/.test(p) ? null : bare(p); return [x, p]; }).filter(([x, p]) => p && S(x).root !== 'فعل' && !/\u064e(يْن|ان)$/.test(p) && p.length < 15 && !/[ۥۦ]/.test(p));
      const cnt = {}; for (const [x, p] of c) (cnt[p] ??= new Set()).add(S(x).root); const common = Object.keys(cnt).filter(p => cnt[p].size >= (kind === 'pass' ? 2 : 3)), seen = new Set(), list = shuffle(c.filter(([x, p]) => common.includes(p) && easy(x) && !seen.has(S(x).root + p) && seen.add(S(x).root + p)));
      const by = {}; for (const z of list) (by[z[1]] ??= []).push(z); const pick = []; for (let r = 0; pick.length < n && r < 9; r++) for (const p of shuffle(common)) if (by[p]?.[r] && pick.length < n) pick.push(by[p][r]);
      if (pick.length < Math.min(4, n) || common.length < 3) throw new Error(`wazn ${kind}: ${pick.length} words, ${common.length} patterns`);
      return pick.map(([x, p], i) => { const w = shuffle(common.filter(z => bare(z) !== bare(p) && !(/فِعَال|فَعَال|فُعَال/.test(p) && /فِعَال|فَعَال|فُعَال/.test(z)))).slice(0, 3); return i % 2 ? { ...q(x, 'wazn', 'What is the pattern (wazn) of this word, without its additions?', [p, ...w].map(ar), { oa: 1, why: `The root is ${sp(S(x).root)}.` }) } : { f: 'wazn2', s: 'sarf', q: `Which word is built on the pattern ${ar(p)}?`, o: [x, ...w.map(z => shuffle(by[z] ?? c.filter(t => t[1] === z))[0][0])].map(z => ar(z.w)), oa: 1, why: `Its root is ${sp(S(x).root)}.`, pl: { au: Q.clip(x.y, x.i) } }; }).filter(z => new Set(z.o).size === z.o.length);
    },
    // Doer, receiver or the act itself
    ptype: (n, forms = [1], ks = ['A', 'P', 'N']) => { const T = { A: ['The doer (active participle)', doer], P: ['The one it is done to (passive participle)', got], N: ['The act itself (verbal noun)', act] }; return each(ks, n).flatMap(([k, m]) => take(W.filter(x => T[k][1](x) && (k === 'N' || forms.includes(vf(x)))), m).map(x => q(x, 'ptype', 'What does this word name?', [T[k][0], ...['A', 'P', 'N'].filter(z => z !== k).map(z => T[z][0])], S(x).root ? { why: `The root is ${sp(S(x).root)}.` } : {}))); },
    // Who? limited to certain forms or roots
    who: (tense, n, { forms, kinds } = {}) => { const SUB = { '3MS': 'he', '3FS': 'she (or it)', '3MP': 'they', '2MS': 'you (one man)', '2MP': 'you (a group)', '1P': 'we', '1S': 'I' }, ks = tense === 'IMPV' ? null : ['3MS', '3MP', '2MP', '1P', '1S', '3FS', '2MS'].filter(k => !(tense === 'IMPF' && (k === '3FS' || k === '2MS')));
      const ok = x => verb(x) && has(x, tense) && !has(x, 'PASS') && !x.pre.length && !x.suf.some(s => s.A.includes('PRON') && s.A.includes('ACC')) && (!forms || forms.includes(vf(x))) && (!kinds || kinds.includes(rootKind(S(x).root))) && (tense !== 'IMPF' || has(x, 'MOOD:IND'));
      const out = ks.flatMap(k => shuffle(uniq(W.filter(x => ok(x) && per(x) === k && easy(x) && !x.suf.some(s => s.A.includes('PRON') && !s.A.includes(k)))).slice(0, 60)).filter((x, i, a) => a.findIndex(z => z.sk === x.sk) === i).slice(0, 3).map(x => q(x, 'who', tense === 'PERF' ? 'Who did it?' : 'Who does it?', [SUB[k], ...shuffle(ks.filter(z => z !== k)).slice(0, 3).map(z => SUB[z])]))); if (out.length < 4) throw new Error('who: too few'); return shuffle(out).slice(0, n); },
    time: (n, { forms, kinds } = {}) => { const nm = { PERF: 'Past', IMPF: 'Present', IMPV: 'Command' }; return each(Object.keys(nm), n).flatMap(([k, m]) => { try { return take(W.filter(x => verb(x) && plain(x) && has(x, k) && !has(x, 'PASS') && (!forms || forms.includes(vf(x))) && (!kinds || kinds.includes(rootKind(S(x).root))) && !(k === 'IMPF' && /^2/.test(per(x)) && has(x, 'MOOD:JUS'))), m).map(x => q(x, 'time', 'Past, present or command?', [nm[k], ...Object.values(nm).filter(z => z !== nm[k])])); } catch { return []; } }); },
    voice: (n, { forms, kinds } = {}) => each([1, 0], n).flatMap(([k, m]) => take(W.filter(x => verb(x) && plain(x) && has(x, 'PASS') === !!k && !has(x, 'IMPV') && (!forms || forms.includes(vf(x))) && (!kinds || kinds.includes(rootKind(S(x).root)))), m).map(x => q(x, 'voice', 'Active or passive?', k ? ['Passive', 'Active'] : ['Active', 'Passive']))),
    // Broken plural to singular
    sing: n => { const seen = new Set(), c = W.filter(x => S(x).p === 'N' && (has(x, 'MP') || has(x, 'FP') || has(x, 'P')) && SING.has(S(x).lem) && !/(ُونَ|ِينَ|ُوا۟|ُو|ات.?|َٰت.?|ِىّ|ِيِّۦن)$/.test(S(x).f) && !x.suf.length && easy(x) && Q.skel(S(x).f) !== Q.skel(S(x).lem)), L = uniq(c.map(x => S(x).lem)); return shuffle(c).filter(x => !seen.has(S(x).lem) && seen.add(S(x).lem)).slice(0, n).map(x => { const l = S(x).lem, near = shuffle(L.filter(z => z !== l)).sort((a, b) => [...b].filter(ch => S(x).root.includes(ch)).length - [...a].filter(ch => S(x).root.includes(ch)).length).slice(0, 6); return q(x, 'sing', 'This is a plural. What is its singular?', [l, ...shuffle(near).slice(0, 3)].map(ar), { oa: 1 }); }); },
  };
}
