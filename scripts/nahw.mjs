// Sentence-grammar exercises for Stage 4 on. Functions, cases and moods come from the tagged data.
import * as Q from './quran.mjs';
import { rootKind } from './sarf.mjs';
export function makeNahw({ shuffle, ar, uniq, has, per }) {
  const idx = new Map(Q.words.map(x => [x.y.g * 1000 + x.i, x])), at = (x, d) => idx.get(x.y.g * 1000 + x.i + d);
  const S = x => x.main?.[0], ok = x => x?.main?.length === 1, clip = (a, b) => Q.clip(a.y, a.i, b.i);
  const show = (a, b) => { const o = []; for (let i = a.i; i <= b.i; i++) o.push(a.y.w[i]); return o.join(' '); };
  const pick = (l, n, key) => { const s = new Set(); return [...shuffle(l.filter(z => z[0].y.s >= 40)), ...shuffle(l.filter(z => z[0].y.s < 40))].filter(z => { const k = key(z); return !s.has(k) && s.add(k); }).slice(0, n); };
  const mk = (f, a, b, q, o, why) => ({ f, s: 'nahw', q, ar: show(a, b), o, ...(why ? { why } : {}), pl: { au: clip(a, b) } });
  const each = (ks, n) => ks.map(k => [k, Math.ceil(n / ks.length)]);
  const plainTag = s => s.A.filter(t => t !== 'PREF' && t !== 'SUFF' && !/^(LEM|ROOT)/.test(t)).join('|');
  // [lemma, tag, class] -> meaning
  const PART = {
    'لا': { NEG: 'It denies: does not', PRO: 'It forbids: do not!', 'NEG|FAM:إِنّ': 'It denies a whole kind: there is no' },
    'ما': { NEG: 'It denies: not', SUB: 'It turns the verb into a noun (maṣdariyyah)', PREV: 'It stops the word before it from governing (kāffah)', REL: 'It means “that which”', INTG: 'It asks: what?' },
    'ل': { P: 'A preposition: for, belonging to', PRP: 'Purpose: so that', IMPV: 'A command: let him', EMPH: 'Emphasis: surely' },
    'ف': { RSLT: 'It joins the answer to a condition or call', CAUS: 'Cause: so that, lest (with naṣb)', CONJ: 'It joins: and then' },
    'و': { P: 'An oath: by', CIRC: 'A state: while, when', CONJ: 'It joins: and' },
    'إِن': { COND: 'A condition: if', NEG: 'It denies: not' },
    'أَن': { SUB: 'It makes a verbal noun: that, to', INT: 'It explains words just mentioned: namely' },
    'لَوْلا': { COND: 'If it were not for', EXH: 'Why not? (urging or blame)' },
    'حَتَّى': { P: 'It governs what follows: until, up to', INC: 'It opens a new sentence: until, when' },
  };
  const parts = []; for (const x of Q.words) for (const s of x.sg ?? []) { const p = PART[s.lem]; if (!p) continue; const t = s.p === 'P' ? plainTag(s) : s.A.includes('REL') ? 'REL' : s.A.includes('INTG') ? 'INTG' : null; if (t && p[t]) parts.push([x, s.lem, t, s]); }
  const nx = x => at(x, 1), nv = (x, t) => { const m = x.main?.[0]?.p === 'V' ? x : ok(nx(x)) ? nx(x) : null; return m && S(m).p === 'V' && (!t || has(m, t)); };
  // Leaves out every place where grammarians or the short context allow a second answer.
  const SURE = { 'لا/NEG': x => nv(x, 'MOOD:IND'), 'ما/PREV': x => /(إن|أن|كأن)ما$/.test(x.sk), 'ما/SUB': x => nv(x), 'ف/CAUS': x => S(x)?.p === 'V' && has(x, 'MOOD:SUBJ'), 'ف/CONJ': x => S(x)?.p === 'V' && has(x, 'PERF'), 'و/CIRC': x => /^وَ(هُوَ|هِىَ|هُمْ|أَنتُمْ|أَنتَ|أَنَا|نَحْنُ|قَدْ)/.test(x.w), 'و/CONJ': x => S(x)?.p === 'N' && DETx(x) && x.i > 0, 'أَن/INT': x => nv(x, 'IMPV'), 'أَن/SUB': x => nv(x, 'MOOD:SUBJ'), 'حَتَّى/P': x => nv(x, 'MOOD:SUBJ') || (ok(nx(x)) && S(nx(x)).p === 'N' && has(nx(x), 'GEN')), 'حَتَّى/INC': x => /^إِذَا/.test(nx(x)?.w ?? '') };
  const DETx = x => x.pre.some(s => s.A.includes('DET'));
  const MOOD = { 'MOOD:IND': 'Rafʿ (marfūʿ)', 'MOOD:SUBJ': 'Naṣb (manṣūb)', 'MOOD:JUS': 'Jazm (majzūm)' }, moodOf = x => Object.keys(MOOD).find(t => has(x, t));
  const verb = x => ok(x) && S(x).p === 'V' && has(x, 'IMPF') && !/F[P]$/.test(per(x) ?? '') && !x.sg.some(s => s.lem === 'ن'), five = x => /^(2MP|3MP|2FS|2D|3MD|3FD|2MD|2FD)$/.test(per(x) ?? '');
  const noun = x => ok(x) && S(x).p === 'N' && !['PRON', 'DEM', 'REL', 'INTG', 'COND', 'T', 'LOC'].some(t => has(x, t)), kase = x => ['NOM', 'ACC', 'GEN'].find(c => has(x, c)), DET = x => x.pre.some(s => s.A.includes('DET')), noP = x => x.pre.every(s => s.A.includes('DET'));
  const bare = f => f.replace(/[\u06d6-\u06ed]/g, '');
  const GOV = { 'لَم': 'lam', 'لَن': 'lan', 'أَن': 'an', 'لا': 'lā', 'إِن': 'in', 'مَن': 'man', 'حَتَّى': 'ḥattā', 'كَي': 'kay' };
  // sign of the case or mood; null when it is not certain
  function sign(x) {
    if (verb(x)) { const m = moodOf(x), f = bare(S(x).f), k = rootKind(S(x).root); if (five(x)) return m === 'MOOD:IND' ? 'The nūn stays' : 'The nūn has fallen'; if (x.suf.length) return null;
      if (m === 'MOOD:JUS') return k === 'naqis' ? 'The weak last letter has fallen' : /\u0652$/.test(f) && k === 'sound' ? 'Sukūn' : null; if (k !== 'sound') return k === 'naqis' && /ىٰ?$/.test(f) && m === 'MOOD:IND' ? 'An estimated vowel' : null; return m === 'MOOD:IND' && /\u064f$/.test(f) ? 'Ḍammah' : m === 'MOOD:SUBJ' && /\u064e$/.test(f) ? 'Fatḥah' : null; }
    if (!noun(x) || x.suf.length) return null; const c = kase(x), f = bare(S(x).f); if (!c) return null;
    if (/\u064fونَ$|\u064fوا۟?$/.test(f) && c === 'NOM' && has(x, 'MP')) return 'Wāw'; if (/\u0650ينَ$/.test(f) && has(x, 'MP') && c !== 'NOM') return 'Yāʾ';
    if (/(MD|FD)/.test(S(x).A.join())) return /انِ$/.test(f) && c === 'NOM' ? 'Alif' : /\u064eيْنِ$/.test(f) && c !== 'NOM' ? 'Yāʾ' : null;
    if (/^(أ\u064eب|أ\u064eخ|ذ)[\u064e\u064f\u0650]?(و|ا|ى|ي)$/.test(f) && /^(أَب|أَخ|ذُو)/.test(S(x).lem)) return { NOM: 'Wāw', ACC: 'Alif', GEN: 'Yāʾ' }[c];
    if (has(x, 'FP') && /(\u0670|ا)ت[\u0650\u064d]$/.test(f)) return c === 'ACC' ? 'Kasrah instead of fatḥah' : 'Kasrah'; if (c === 'GEN' && /\u064e$/.test(f) && !DET(x) && !has(x, 'INDEF') ) return 'Fatḥah instead of kasrah';
    if (/ىٰ?$|\u064bى$/.test(f) && !/\u0650ى$/.test(f)) return 'An estimated vowel';
    if (has(x, 'MP') || has(x, 'FP')) { if (/(ن|ت).$/.test(f)) return null; } return c === 'NOM' && /[\u064f\u064c]$/.test(f) ? 'Ḍammah' : c === 'ACC' && /[\u064e\u064b]ا?$/.test(f) ? 'Fatḥah' : c === 'GEN' && /[\u0650\u064d]$/.test(f) ? 'Kasrah' : null;
  }
  const signs = Q.words.map(x => [x, sign(x)]).filter(z => z[1] && z[0].sk.length <= 10);
  const NS = ['Ḍammah', 'Fatḥah', 'Kasrah', 'Wāw', 'Alif', 'Yāʾ', 'Kasrah instead of fatḥah', 'Fatḥah instead of kasrah', 'An estimated vowel'], VS = ['Ḍammah', 'Fatḥah', 'Sukūn', 'The nūn stays', 'The nūn has fallen', 'The weak last letter has fallen', 'An estimated vowel'];
  const WHY = { prep: 'A preposition governs it', idafa: 'It is the second part of an iḍāfah', adj: 'It is an adjective copying the noun before it', inna: 'It is the noun of {إِنَّ} or a sister' };
  const pairs = []; for (const b of Q.words) { const a = at(b, -1); if (!a || !ok(a) || !ok(b) || !noun(b)) continue; const c = kase(b);
    if (c === 'GEN' && noP(b) && S(a).p === 'P' && S(a).A.includes('P') && !a.suf.length) pairs.push([a, b, 'prep']);
    else if (S(a).p === 'P' && has(a, 'FAM:إِنّ') && !has(a, 'NEG') && c === 'ACC' && noP(b) && !a.suf.length && !/ما$/.test(a.sk)) pairs.push([a, b, 'inna']);
    else if (noun(a) && !a.suf.length && has(b, 'ADJ') && kase(a) === c && DET(a) === DET(b) && noP(b) && (DET(a) || (has(a, 'INDEF') && has(b, 'INDEF')))) pairs.push([a, b, 'adj']);
    else if (noun(a) && !a.suf.length && !DET(a) && !has(a, 'INDEF') && !has(b, 'ADJ') && c === 'GEN' && noP(b) && !/[\u064b-\u064d]/.test(a.w)) pairs.push([a, b, 'idafa']); }
  const SIS = { 'إِنّ': 'Emphasis: indeed', 'أَنّ': 'It makes a clause into a noun: that', 'لٰكِنّ': 'Correction: but', 'لَعَلّ': 'Hope or purpose: perhaps, so that', 'كَأَنّ': 'Likeness: as if', 'لَيْت': 'A wish: if only' };
  return {
    part: (specs, n) => each(specs, n).flatMap(([k, m]) => { const [l, t] = k.split('/'), P = PART[l]; const c = parts.filter(z => z[1] === l && z[2] === t && (!SURE[k] || SURE[k](z[0]))); return pick(c.map(z => [z[0], at(z[0], 2) ?? at(z[0], 1), z[3]]).filter(z => z[1] && z[1].i - z[0].i <= 2 && show(z[0], z[1]).length < 60), m, z => show(z[0], at(z[0], 1) ?? z[0])).map(z => mk('part', z[0], z[1], `What does ${ar(l === 'ل' || l === 'ف' || l === 'و' ? l + 'ـ' : l)} do at the start of this phrase?`, [P[t], ...shuffle(Object.keys(P).filter(u => u !== t && !(l === 'ما' && /REL|SUB/.test(u) && /REL|SUB/.test(t)))).map(u => P[u])].slice(0, 4))); }).filter(q => q.o.length > 1),
    mood: n => each(Object.keys(MOOD), n).flatMap(([k, m]) => pick(Q.words.filter(x => verb(x) && moodOf(x) === k && (k === 'MOOD:IND' ? noP(x) : 1) && x.sk.length < 11).map(x => [at(x, -1) ?? x, x]).filter(z => k === 'MOOD:IND' || z[0] !== z[1] || z[1].pre.length), m, z => z[1].sk).map(z => mk('mood', z[0], z[1], `What is the state of the verb at the end of this phrase?`, [MOOD[k], ...Object.values(MOOD).filter(v => v !== MOOD[k])], S(z[0]).p === 'P' && GOV[S(z[0]).lem] && k !== 'MOOD:IND' ? `It is governed by ${ar(S(z[0]).lem)}.` : undefined))),
    sign: (ks, n) => each(ks, n).flatMap(([k0, m]) => { const v = k0.startsWith('v:'), k = v ? k0.slice(2) : k0, all = v ? VS : NS; return pick(signs.filter(z => z[1] === k && (S(z[0]).p === 'V') === v).map(z => [z[0], z[0]]), m, z => z[0].sk).map(z => { const x = z[0], st = v ? { 'MOOD:IND': 'rafʿ', 'MOOD:SUBJ': 'naṣb', 'MOOD:JUS': 'jazm' }[moodOf(x)] : { NOM: 'rafʿ', ACC: 'naṣb', GEN: 'jarr' }[kase(x)]; return mk('sign', x, x, `This word is in ${st}. What is the sign?`, [k, ...shuffle(all.filter(u => u !== k && !(k === 'Kasrah' && /^Kasrah/.test(u)) && !(k === 'Fatḥah' && /^Fatḥah/.test(u)))).slice(0, 3)]); }); }),
    why: (ks, n) => each(ks, n).flatMap(([k, m]) => pick(pairs.filter(p => p[2] === k && show(p[0], p[1]).length < 34), m, z => S(z[0]).lem + S(z[1]).lem).map(z => mk('why', z[0], z[1], 'Why does the second word have its ending?', [WHY[k], ...Object.keys(WHY).filter(u => u !== k).map(u => WHY[u])]))),
    sister: n => each(Object.keys(SIS), n).flatMap(([k, m]) => pick(Q.words.filter(x => x.main?.some(s => s.lem === k && s.A.includes('FAM:إِنّ')) && at(x, 1)).map(x => [x, at(x, 1)]), m, z => show(z[0], z[1])).map(z => mk('sister', z[0], z[1], 'What does the first word add to its sentence?', [SIS[k], ...shuffle(Object.keys(SIS).filter(u => u !== k)).slice(0, 3).map(u => SIS[u])]))),
    mutlaq: n => { const V = Q.words.filter(x => ok(x) && S(x).p === 'V'), l = []; for (const x of V) for (const d of [1, 2]) { const b = at(x, d); if (b && noun(b) && S(b).root === S(x).root && has(b, 'ACC') && has(b, 'INDEF') && !DET(b) && has(b, 'VN')) l.push([x, b]); } const no = V.map(x => [x, at(x, 1)]).filter(z => z[1] && noun(z[1]) && has(z[1], 'ACC') && S(z[1]).root !== S(z[0]).root && has(z[1], 'PN') === false && DET(z[1]) && !has(z[0], 'PASS') && /[\u064e]$/.test(z[1].w)); return [...pick(l, Math.ceil(n * .6), z => S(z[0]).root).map(z => mk('mutlaq', ...z, 'What kind of object is the last word?', ['Absolute object, from the verb’s own root', 'Direct object, someone or something else'])), ...pick(no, Math.floor(n * .4), z => S(z[1]).lem).map(z => mk('mutlaq', ...z, 'What kind of object is the last word?', ['Direct object, someone or something else', 'Absolute object, from the verb’s own root']))]; },
    zarf: n => each(['T', 'LOC'], n).flatMap(([k, m]) => pick(Q.words.filter(x => ok(x) && S(x).p === 'N' && has(x, k) && x.sk.length > 2).map(x => [x, at(x, 1) ?? x]), m, z => S(z[0]).lem + z[0].suf.length).map(z => mk('zarf', z[0], z[1], 'Does the first word give a time or a place?', k === 'T' ? ['Time', 'Place'] : ['Place', 'Time']))),
  };
}
