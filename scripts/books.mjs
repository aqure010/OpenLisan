// Questions on the quoted lines and technical terms of a book lesson.
import * as Q from './quran.mjs';
export function makeBooks({ shuffle, ar, uniq }) {
  const near = (l, n) => shuffle(l.sort((a, b) => Math.abs(a.length - n) - Math.abs(b.length - n)).slice(0, 8)).slice(0, 3);
  const flat = s => s.replace(/[\u064b-\u0652]/g, '');
  return (b, all, skill, find) => {
    const out = [], I = all.flatMap(z => z.irab), L = all.flatMap(z => z.lines), T = all.flatMap(z => z.terms);
    b.lines.forEach((p, k) => { const o = uniq(L.filter(z => z.g !== p.g && flat(z.w) !== flat(p.w)).map(z => z.g)); out.push({ f: 'line', s: 'comprehension', q: 'What does this line say?', ar: p.w, o: [p.g, ...near(o, p.g.length)] });
      if (p.w.length < 110) { const w = uniq(L.filter(z => z.g !== p.g && flat(z.w) !== flat(p.w) && z.w.length < 130).map(z => z.w)); out.push({ f: 'line2', s: 'comprehension', q: `Which line says “${p.g}”?`, o: [p.w, ...near(w, p.w.length)].map(ar), oa: 1 }); } });
    b.terms.forEach(p => { const o = T.filter(z => z.g !== p.g && flat(z.w) !== flat(p.w)); out.push({ f: 'term', s: skill, q: 'What does this term mean?', ar: p.w, o: [p.g, ...near(uniq(o.map(z => z.g)), p.g.length)] }, { f: 'term2', s: skill, q: `Which term means “${p.g}”?`, o: [p.w, ...near(uniq(o.map(z => z.w)), p.w.length)].map(ar), oa: 1 }); });
    b.irab.forEach((p, k) => { const w = find(p), show = clip(p, w), o = uniq(I.filter(z => z.g !== p.g && z.i !== p.i).map(z => z.g)), oi = uniq(I.filter(z => z.g !== p.g && z.i !== p.i).map(z => z.i));
      if (k % 2) out.push({ f: 'irab2', s: 'nahw', q: `Which is the iʿrāb of ${ar(w.w)} here?`, ar: show, o: [p.i, ...near(oi, p.i.length)].map(ar), oa: 1, why: p.g, pl: { au: w.au } });
      else out.push({ f: 'irab', s: 'nahw', q: `What is ${ar(w.w)} here?`, ar: show, o: [p.g, ...near(o, p.g.length)], pl: { au: w.au } }); });
    return out;
  };
  function clip(p, w) { const W = Q.at(p.s, p.a).w, n = w.w.split(' ').length; let i = 0; for (let k = 0; k + n <= W.length; k++) if (W.slice(k, k + n).join(' ') === w.w) { i = k; break; } if (W.length <= 9) return W.join(' '); return (i > 3 ? '… ' : '') + W.slice(Math.max(0, i - 3), i + n + 4).join(' ') + (i + n + 4 < W.length ? ' …' : ''); }
}
