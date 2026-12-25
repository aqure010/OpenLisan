// Reading lessons (Stage 5 on) are written as plain text in readNN.txt:
//   = title | goal | 114:1-6,113:1-5     a lesson and its passages
//   114:1 meaning                         meaning of a whole ayah
//   114:4 [من شر الوسواس] meaning          meaning of part of an ayah
//   > note        ? question | right | wrong | wrong | wrong | why | skill
import { readFileSync } from 'node:fs';
import { planned } from './plan.mjs';
export function reading(id) {
  const lessons = []; let L;
  for (const line of readFileSync(new URL(`read${id}.txt`, import.meta.url), 'utf8').split('\n')) {
    const t = line.trim(); if (!t) continue; let m;
    if (t[0] === '=') { const [title, goal, r] = t.slice(1).split('|').map(x => x.trim()); L = { title, goal, body: [], qs: [], gen: [], read: { rows: [], ranges: r.split(',').map(z => { const [s, a, b = a] = z.trim().split(/[:-]/).map(Number); return [s, a, b]; }) } }; lessons.push(L); }
    else if (t[0] === '>') L.body.push({ t: 'p', x: t.slice(1).trim() });
    else if (t[0] === '?') { const q = t.slice(1).split('|').map(x => x.trim()); if (q.length < 6) throw new Error('Short question: ' + t); L.qs.push(q.length > 6 ? q : [...q, 'comprehension']); }
    else if ((m = /^(\d+):(\d+)\s+(?:\[([^\]]+)\]\s*)?(.+)$/.exec(t))) L.read.rows.push({ s: +m[1], a: +m[2], part: m[3], g: m[4] });
    else throw new Error(`read${id}: ${t}`);
  }
  return { id, ...planned[id - 9], lessons };
}
