// Turns a reading lesson into passages with tappable words, meanings, and exercises on the words of that passage.
import * as Q from './quran.mjs';
const PRE = { 'و/CONJ': 'and', 'و/REM': 'and', 'و/CIRC': 'while', 'و/P': 'by (an oath)', 'و/COM': 'with', 'و/SUP': 'and', 'ف/CONJ': 'then', 'ف/REM': 'so', 'ف/RSLT': 'then', 'ف/CAUS': 'so that', 'ف/SUP': 'so', 'ب/P': 'with, by, in', 'ل/P': 'for, to', 'ل/PRP': 'so that', 'ل/IMPV': 'let', 'ل/EMPH': 'surely', 'ك/P': 'like', 'س/FUT': 'will', 'أ/INTG': 'is it that …?', 'أ/EQ': 'whether', 'ت/P': 'by (an oath)', 'يا/VOC': 'O', 'ها/ATT': 'see', 'ال/DET': 'the' };
const SUB = { '3MS': 'he, it', '3FS': 'she, it', '3MP': 'they', '3FP': 'they (women)', '2MS': 'you (one)', '2FS': 'you (one woman)', '2MP': 'you all', '2FP': 'you (women)', '1P': 'we', '1S': 'I', '3D': 'they two', '3MD': 'they two', '3FD': 'they two', '2D': 'you two', '2MD': 'you two', '2FD': 'you two' };
const OBJ = { '3MS': ['him, it', 'his, its'], '3FS': ['her, it, them', 'her, its, their'], '3MP': ['them', 'their'], '3FP': ['them (women)', 'their (women)'], '2MS': ['you', 'your'], '2FS': ['you (a woman)', 'your (a woman)'], '2MP': ['you all', 'your'], '2FP': ['you (women)', 'your (women)'], '1P': ['us', 'our'], '1S': ['me', 'my'], '3D': ['them both', 'their (two)'], '3MD': ['them both', 'their (two)'], '3FD': ['them both', 'their (two)'], '2D': ['you both', 'your (two)'], '2MD': ['you both', 'your (two)'], '2FD': ['you both', 'your (two)'] };
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'], CASE = { NOM: 'rafʿ', ACC: 'naṣb', GEN: 'jarr' }, MOOD = { 'MOOD:IND': 'rafʿ', 'MOOD:SUBJ': 'naṣb', 'MOOD:JUS': 'jazm' };
const bare = s => Q.skel(s).replace(/و(?=ة)/g, '').replace(/[أإآٱاءىيوؤئ]/g, c => 'ىيئ'.includes(c) ? 'ي' : 'وؤ'.includes(c) ? 'و' : '');
const lev = (a, b) => { let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = c; } return p[b.length]; };
export function makeReading({ shuffle, ar, uniq, segs, glossOf, G }) {
  const perOf = s => s.A.find(t => SUB[t]);
  function info(y, i) { // [meaning, details]
    const sg = segs(y, i); if (!sg) return null; const g = [], d = []; let main = null, subj = null, root = '';
    for (const s of sg) {
      if (s.A.includes('INL')) return ['Separate letters', 'Their meaning is known to Allah'];
      if (s.A.includes('PREF') && !(s.lem === 'ال')) { const t = s.A.find(t => PRE[`${s.lem}/${t}`]); if (t) g.push(PRE[`${s.lem}/${t}`]); continue; }
      if (s.A.includes('SUFF') && s.A.includes('PRON')) { const k = perOf(s); if (main?.p === 'V' && subj === null && k === perOf(main) && !(/^(3MS|3FS)$/.test(k)) && !(main.A.includes('IMPF') && /^(1S|1P|2MS)$/.test(k))) { subj = k; continue; } g.push(`+ “${OBJ[k]?.[main?.p === 'N' ? 1 : 0] ?? ''}”`); continue; }
      if (s.A.includes('SUFF') || s.lem === 'ال') continue;
      if (s.A.includes('PRON')) { g.push((sg.some(z => z !== s && z.A.includes('P') && z.p === 'P') ? OBJ[perOf(s)]?.[0] : SUB[perOf(s)]) ?? ''); d.push('pronoun'); continue; }
      const m = s.lem === 'أَيّ' && sg.some(z => z.A.includes('VOC')) ? '(calling)' : glossOf(s); if (m) g.push(m); main = s; if (s.root) root = s.root;
      const f = +(s.A.find(t => t.startsWith('VF:'))?.slice(3) ?? 0);
      if (s.p === 'V') d.push([f > 1 ? `verb, Form ${ROMAN[f]}` : 'verb', s.A.includes('PERF') ? 'past' : s.A.includes('IMPV') ? 'command' : 'present', s.A.includes('PASS') ? 'passive' : '', perOf(s) ? `“${SUB[perOf(s)]}”` : '', MOOD[s.A.find(t => MOOD[t])] && !sg.some(z => z.lem === 'ن' && z.A.includes('EMPH')) && !/FP$/.test(perOf(s) ?? '') ? `in ${MOOD[s.A.find(t => MOOD[t])]}` : ''].filter(Boolean).join(', '));
      else if (s.p === 'N') { const c = s.A.find(t => CASE[t]), n = s.A.some(t => /^[MF]D$/.test(t)) ? 'dual' : s.A.some(t => /^[MF]?P$/.test(t)) ? 'plural' : ''; d.push([s.A.includes('PN') ? 'name' : s.A.includes('ADJ') ? 'adjective' : s.A.includes('ACT_PCPL') ? 'active participle' : s.A.includes('PASS_PCPL') ? 'passive participle' : s.A.includes('VN') ? 'verbal noun' : 'noun', n, c ? `in ${CASE[c]}` : ''].filter(Boolean).join(', ')); }
      else d.push('particle');
    }
    return [g.join(' '), uniq(d).join('; ') + (root ? `. Root ${[...root].join(' ')}` : '')];
  }
  const passage = (s, a, b) => { const o = []; for (let i = a; i <= b; i++) { const y = Q.at(s, i); o.push({ g: y.g, r: `${s}:${i}`, w: y.w, seg: y.seg, m: y.w.map((_, k) => info(y, k)) }); } return o; };
  function find(r) { // the real words behind a row written in plain letters
    const y = Q.at(r.s, r.a); if (!y) throw new Error(`No ayah ${r.s}:${r.a}`); let i = 0, j = y.w.length - 1;
    if (r.part) { const t = bare(r.part.replace(/ /g, '')), n = r.part.split(' ').length; let best = [99]; for (let a = 0; a < y.w.length; a++) for (let k = Math.max(1, n - 3); k <= n + 2 && a + k <= y.w.length; k++) { const d = lev(t, bare(y.w.slice(a, a + k).join(''))); if (d < best[0] || (d === best[0] && Math.abs(k - n) < Math.abs(best[2] - best[1] + 1 - n))) best = [d, a, a + k - 1]; } if (best[0] > Math.max(t.length > 5 ? 1 : 0, Math.floor(t.length / 9))) { const say = `Not in ${r.s}:${r.a}: ${r.part} (${best[0]}; ${y.w.slice(best[1], best[2] + 1).join(' ')})`; if (!process.env.LAX) throw new Error(say); console.log('Error: ' + say); } [, i, j] = best; }
const whole = (i === 0 && j === y.w.length - 1) || !y.seg[i] || !y.seg[j]; // where a word has no timing, the whole ayah plays
    return { w: y.w.slice(i, j + 1).join(' '), g: r.g, au: whole ? { g: y.g } : Q.clip(y, i, j), r: Q.ref(y) };
  }
  const inside = R => x => R.some(([s, a, b]) => x.y.s === s && x.y.a >= a && x.y.a <= b);
  // Exercises on the words of the passage only.
  function drills(R) {
    const seen = new Set(), W = Q.words.filter(x => x.main?.length === 1 && inside(R)(x) && x.sk.length > 1 && !seen.has(x.sk) && seen.add(x.sk)), S = x => x.main[0], has = (x, t) => S(x).A.includes(t), out = [];
    const mk = (x, f, s, q, o, e = {}) => out.push({ f, s, q, ar: x.w, o, pl: { au: Q.clip(x.y, x.i) }, ...e });
    const G1 = W.filter(x => glossOf(S(x)) && S(x).p !== 'P' && !has(x, 'PN')), same = (a, b) => { const w = z => glossOf(S(z)).toLowerCase().split(/[^a-z]+/).filter(t => t.length > 2); return w(a).some(t => w(b).includes(t)) || S(a).root === S(b).root; };
    for (const x of shuffle(G1).slice(0, 6)) { const w = []; for (const z of shuffle(G1.filter(z => S(z).p === S(x).p)).concat(shuffle(G1))) if (w.length < 3 && z !== x && !same(z, x) && !w.some(t => same(t, z))) w.push(z); if (w.length === 3) mk(x, 'pword', 'vocabulary', 'This word is from the passage. What is its basic meaning?', [x, ...w].map(z => glossOf(S(z)))); }
    const who = { '3MS': 'he (or it)', '3MP': 'they', '2MP': 'you (a group)', '1P': 'we', '1S': 'I' };
    for (const x of shuffle(W.filter(x => S(x).p === 'V' && !has(x, 'PASS') && !has(x, 'IMPV') && who[perOf(S(x))] && x.suf.filter(s => s.A.includes('PRON')).length <= 1 && !x.suf.some(s => s.A.includes('PRON') && s.A.includes('3MP') && perOf(S(x)) === '3MS'))).slice(0, 3)) mk(x, 'pverb', 'sarf', has(x, 'PERF') ? 'Who did it?' : 'Who does it?', [who[perOf(S(x))], ...shuffle(Object.keys(who).filter(k => k !== perOf(S(x)))).slice(0, 3).map(k => who[k])]);
    const C = { NOM: 'Rafʿ', ACC: 'Naṣb', GEN: 'Jarr' }, E = { NOM: /[\u064f\u064c]$|\u064fونَ$/, ACC: /[\u064e\u064b]ا?$/, GEN: /[\u0650\u064d]$/ };
    for (const x of shuffle(W.filter(x => { const c = ['NOM', 'ACC', 'GEN'].find(c => has(x, c)); return c && S(x).p === 'N' && !x.suf.length && !x.last && E[c].test(x.w.replace(/[\u06d6-\u06ed]/g, '')) && !/(ِينَ|َيْنِ|انِ|\u0670تِ|\u0670تٍ|َاتِ)$/.test(x.w); })).slice(0, 3)) { const c = ['NOM', 'ACC', 'GEN'].find(c => has(x, c)); mk(x, 'pcase', 'nahw', 'Which state is this noun in?', [C[c], ...Object.keys(C).filter(k => k !== c).map(k => C[k])]); }
    const sp = r => ar([...r].join(' ')), roots = uniq(W.map(x => S(x).root).filter(r => r?.length === 3));
    if (roots.length > 3) for (const x of shuffle(W.filter(x => S(x).root?.length === 3 && !/[ويءأ]/.test(S(x).root) && x.sk.length > 3)).slice(0, 2)) mk(x, 'proot', 'sarf', 'Which root does this word come from?', [S(x).root, ...shuffle(roots.filter(r => r !== S(x).root)).slice(0, 3)].map(sp), { oa: 1 });
    return out;
  }
  function lines(rows, all) { // questions on the meanings
    const out = []; rows.forEach((p, k) => { const others = uniq(all.filter(z => z.g !== p.g && bare(z.w) !== bare(p.w)).map(z => z.g)), near = (l, n) => shuffle(l.sort((a, b) => Math.abs(a.length - n) - Math.abs(b.length - n)).slice(0, 9)).slice(0, 3);
      out.push({ f: 'phrase', s: 'comprehension', q: 'What does this mean?', ar: p.w, o: [p.g, ...near(others, p.g.length)], pl: { au: p.au } });
      if (k % 2 === 0 && p.w.length < 90) { const c = uniq(all.filter(z => z.g !== p.g && bare(z.w) !== bare(p.w) && z.w.length < 100).map(z => z.w)); out.push({ f: 'phrase2', s: 'comprehension', q: `Which line says “${p.g}”?`, o: [p.w, ...near(c, p.w.length)].map(ar), oa: 1, pl: { au: p.au } }); } });
    return out;
  }
  const canFollow = R => R.reduce((n, [s, a, b]) => { for (let i = a; i <= b; i++) if (Q.at(s, i).w.length > 2 && Q.at(s, i).seg.every(Boolean)) n++; return n; }, 0);
  return { passage, find, drills, lines, inside, follow: R => { const n = Math.min(3, canFollow(R)); return n ? G.follow(R.flatMap(([s, a, b]) => { const o = []; for (let i = a; i <= b; i++) if (Q.at(s, i).seg.every(Boolean)) o.push([s, i, i]); return o; }), n) : []; } };
}
