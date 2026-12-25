// Book lessons (Stage 6 on) are written as plain text in bookNN.txt:
//   = title | goal                 a lesson
//   @key arabic | meaning          a line quoted from a classical work (keys are listed in content/sources.mjs)
//   * term | meaning               a technical term
//   # a | b      - c | d           table header, table row
//   ex 114:1-3                     a Quran passage with tappable words
//   % 1:2 word | iʿrāb in Arabic | in English     one parsed word or phrase of an ayah
//   ! sign Ḍammah;Fatḥah 8         exercises made from tagged Quran words     ! drills 90:1-10
//   > note        ? question | right | wrong | wrong | wrong | why | skill
import { readFileSync } from 'node:fs';
import { planned } from './plan.mjs';
export function book(id, skill) {
  const lessons = []; let L, T;
  const tie = () => { if (T) { L.body.push(T); T = null; } };
  for (const line of readFileSync(new URL(`book${id}.txt`, import.meta.url), 'utf8').split('\n')) {
    const t = line.trim(), cut = s => s.split('|').map(x => x.trim()); if (!t || t.startsWith('//')) continue; let m;
    if (t[0] === '=') { if (L) tie(); const [title, goal] = cut(t.slice(1)); L = { title, goal, body: [], qs: [], gen: [], book: { lines: [], terms: [], drills: [], irab: [] } }; lessons.push(L); }
    else if ((m = /^@(\w+)\s+(.+)$/.exec(t))) { const [w0, g] = cut(m[2]), w = w0.replace(/\{/g, '«').replace(/\}/g, '»'); if (!g) throw new Error(`book${id}: ${t}`); const x = { w, g, s: m[1] }; L.book.lines.push(x); if (T?.t !== 'source' || T.s !== m[1]) { tie(); T = { t: 'source', s: m[1], x: [] }; } T.x.push({ w, g }); }
    else if (t[0] === '*') { const [w, g] = cut(t.slice(1)); if (!g) throw new Error(`book${id}: ${t}`); L.book.terms.push({ w, g }); if (T?.t !== 'terms') { tie(); T = { t: 'terms', x: [] }; } T.x.push({ w, g }); }
    else if ((m = /^%\s*(\d+):(\d+)\s+(.+)$/.exec(t))) { const [w, i, g] = cut(m[3]); if (!g) throw new Error(`book${id}: ${t}`); const x = { s: +m[1], a: +m[2], part: w, i, g }; L.book.irab.push(x); if (T?.t !== 'irab' || T.key !== m[1] + ':' + m[2]) { tie(); T = { t: 'irab', key: m[1] + ':' + m[2], x: [] }; } T.x.push(x); }
    else if (t[0] === '#') { tie(); T = { t: 'table', head: cut(t.slice(1)), rows: [] }; }
    else if (t[0] === '-') { if (T?.t !== 'table') throw new Error(`book${id}: row without a table: ${t}`); const r = cut(t.slice(1)); if (r.length !== T.head.length) throw new Error(`book${id}: ${t}`); T.rows.push(r); }
    else if (t[0] === '>') { tie(); L.body.push({ t: 'p', x: t.slice(1).trim() }); }
    else if ((m = /^ex (\d+):(\d+)(?:-(\d+))?$/.exec(t))) { tie(); L.body.push({ t: 'ayah', s: +m[1], a: +m[2], b: +(m[3] ?? m[2]), info: true }); }
    else if (t[0] === '!') { const [g, ...a] = t.slice(1).trim().split(/\s+(?=\S+$)|(?<=^\S+)\s+/), n = +a.at(-1);
      if (g === 'drills') L.book.drills.push(...a.join(' ').split(',').map(z => { const [s, x, y = x] = z.trim().split(/[:-]/).map(Number); return [s, x, y]; }));
      else L.gen.push(a.length === 1 ? [g, n] : [g, ['who', 'wazn', 'pron'].includes(g) ? a[0] : a[0].split(';').map(x => /^\d+$/.test(x.trim()) ? +x : x.trim()), n]); }
    else if (t[0] === '?') { const q = cut(t.slice(1)); if (q.length < 6) throw new Error('Short question: ' + t); L.qs.push(q.length > 6 ? q : [...q, skill]); }
    else throw new Error(`book${id}: ${t}`);
  }
  tie();
  return { id, ...planned[id - 9], lessons };
}
