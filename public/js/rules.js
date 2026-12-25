// Exam and unlocking rules. Used by both the browser and the server, so they always agree.
export const PASS = 80;
export const TERMS_VERSION = '2026-12-24';
export const LAST_WRITTEN = 51;        // the newest category with lessons
export const GATE_CATEGORY = 3;       // nothing after this opens until its exam is passed
export const ALOUD_NEEDED = 3;        // read-aloud passages in the fluency gate
export const SIZES = { lesson: 10, check: 15, cat: 30, gate: 36, placement: 60, practice: 10 };

// Exam ids: L:1-4 (lesson), K:1-2 (category 1, week 2), C:1 (category), P (placement), R (practice)
export function parseExam(id) {
  let m;
  if ((m = /^L:(\d{1,2})-(\d{1,2})$/.exec(id))) return +m[2] >= 1 && +m[2] <= 20 ? { kind: 'lesson', cat: +m[1], lesson: +m[2] } : null;
  if ((m = /^K:(\d{1,2})-([1-4])$/.exec(id))) return { kind: 'check', cat: +m[1], week: +m[2] };
  if ((m = /^C:(\d{1,2})$/.exec(id))) return { kind: +m[1] === GATE_CATEGORY ? 'gate' : 'cat', cat: +m[1] };
  if (id === 'P') return { kind: 'placement', cat: 0 };
  if (id === 'R') return { kind: 'practice', cat: 0 };
  return null;
}
export const minItems = kind => ({ lesson: 8, check: 12, cat: 24, gate: 28, placement: 8, practice: 1 })[kind];

// items: [questionId, skill, lessonId, 1|0]
export function mark(examId, items, extra = {}) {
  const e = parseExam(examId);
  if (!e) return null;
  const total = items.length, right = items.filter(x => x[3]).length;
  const score = total ? Math.round((right / total) * 100) : 0;
  let passed = e.kind !== 'practice' && e.kind !== 'placement' && total >= minItems(e.kind) && score >= PASS;
  if (e.kind === 'gate' && (extra.aloud | 0) < ALOUD_NEEDED) passed = false;
  const place = e.kind === 'placement' ? placeFrom(items) : null;
  return { score, passed, right, total, place };
}
// The placement exam goes category by category and stops at the first one not mastered.
export function placeFrom(items) {
  const later = items.length && items.every(i => parseInt(i[2]) > GATE_CATEGORY), end = later ? LAST_WRITTEN : GATE_CATEGORY;
  for (let c = later ? GATE_CATEGORY + 1 : 1; c < end; c++) {
    const x = items.filter(i => i[2].startsWith(c + '-'));
    if (!x.length || x.filter(i => i[3]).length / x.length < PASS / 100) return c;
  }
  return end;
}

export function summarise(attempts) {
  const best = {}; let place = null, placeAt = -1;
  for (const a of attempts) {
    if (a.exam === 'R') continue;
    const b = best[a.exam];
    best[a.exam] = { score: Math.max(a.score, b?.score ?? 0), passed: !!(a.passed || b?.passed), tries: (b?.tries ?? 0) + (a.tries ?? 1), last: Math.max(a.at, b?.last ?? 0) };
    if (a.exam === 'P' && a.at > placeAt) { place = a.place; placeAt = a.at; }
  }
  const passed = id => !!best[id]?.passed;
  const catPassed = c => passed(`C:${c}`);
  const gate = catPassed(GATE_CATEGORY);
  const catOpen = c => c > GATE_CATEGORY ? gate && (c === GATE_CATEGORY + 1 || (place ?? 1) >= c || catPassed(c - 1) || catPassed(c)) : c === 1 || catPassed(c - 1) || catPassed(c) || (place ?? 1) >= c || [...Array(20)].some((_, i) => passed(`L:${c}-${i + 1}`)) || [1, 2, 3, 4].some(w => passed(`K:${c}-${w}`));
  const lessonDone = (c, l) => passed(`L:${c}-${l}`) || passed(`K:${c}-${Math.ceil(l / 5)}`) || catPassed(c);
  const lessonOpen = (c, l) => {
    if (c > GATE_CATEGORY && !gate) return false;
    if (lessonDone(c, l) || (gate && c <= GATE_CATEGORY) || (place ?? 1) > c) return true; // earlier material stays open for review
    return l === 1 ? c === 1 || catPassed(c - 1) || (place ?? 1) >= c : lessonDone(c, l - 1);
  };
  return { best, place, gate, catPassed, catOpen, lessonDone, lessonOpen };
}

// Strengths and weaknesses from the most recent answers.
export function analyse(attempts, recent = 40) {
  const bySkill = {}, byLesson = {}, missed = new Map();
  for (const a of [...attempts].sort((x, y) => y.at - x.at)) for (const [q, s, l, ok] of a.items ?? []) {
    const k = (bySkill[s] ??= { n: 0, ok: 0 }); if (k.n < recent) { k.n++; k.ok += ok ? 1 : 0; }
    const t = (byLesson[l] ??= { n: 0, ok: 0 }); if (t.n < 20) { t.n++; t.ok += ok ? 1 : 0; }
    if (!missed.has(q)) missed.set(q, { ok: !!ok, lesson: l });
  }
  const level = x => x.n < 8 ? 'early' : x.ok / x.n >= 0.9 ? 'strong' : x.ok / x.n >= PASS / 100 ? 'steady' : 'weak';
  for (const x of [...Object.values(bySkill), ...Object.values(byLesson)]) { x.pct = Math.round((x.ok / x.n) * 100); x.level = level(x); }
  return { bySkill, byLesson, missed: [...missed].filter(([, v]) => !v.ok).map(([q, v]) => [q, v.lesson]) };
}

// Category grade: lessons 30%, checkpoints 20%, category exam 50%, over the parts taken so far.
export function categoryGrade(best, c) {
  const avg = x => x.length ? x.reduce((a, b) => a + b, 0) / x.length : null;
  const L = avg([...Array(20)].map((_, i) => best[`L:${c}-${i + 1}`]?.score).filter(x => x != null));
  const K = avg([1, 2, 3, 4].map(w => best[`K:${c}-${w}`]?.score).filter(x => x != null));
  const E = best[`C:${c}`]?.score ?? null;
  const parts = [[L, 30], [K, 20], [E, 50]].filter(p => p[0] != null);
  return parts.length ? Math.round(parts.reduce((s, [v, w]) => s + v * w, 0) / parts.reduce((s, [, w]) => s + w, 0)) : null;
}
