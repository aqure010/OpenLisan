// Questions on the quoted lines and technical terms of a book lesson.
export function makeBooks({ shuffle, ar, uniq }) {
  const near = (l, n) => shuffle(l.sort((a, b) => Math.abs(a.length - n) - Math.abs(b.length - n)).slice(0, 8)).slice(0, 3);
  const flat = s => s.replace(/[\u064b-\u0652]/g, '');
  return (b, all, skill) => {
    const out = [], L = all.flatMap(z => z.lines), T = all.flatMap(z => z.terms);
    b.lines.forEach((p, k) => { const o = uniq(L.filter(z => z.g !== p.g && flat(z.w) !== flat(p.w)).map(z => z.g)); out.push({ f: 'line', s: 'comprehension', q: 'What does this line say?', ar: p.w, o: [p.g, ...near(o, p.g.length)] });
      if (p.w.length < 110) { const w = uniq(L.filter(z => z.g !== p.g && flat(z.w) !== flat(p.w) && z.w.length < 130).map(z => z.w)); out.push({ f: 'line2', s: 'comprehension', q: `Which line says “${p.g}”?`, o: [p.w, ...near(w, p.w.length)].map(ar), oa: 1 }); } });
    b.terms.forEach(p => { const o = T.filter(z => z.g !== p.g && flat(z.w) !== flat(p.w)); out.push({ f: 'term', s: skill, q: 'What does this term mean?', ar: p.w, o: [p.g, ...near(uniq(o.map(z => z.g)), p.g.length)] }, { f: 'term2', s: skill, q: `Which term means “${p.g}”?`, o: [p.w, ...near(uniq(o.map(z => z.w)), p.w.length)].map(ar), oa: 1 }); });
    return out;
  };
}
