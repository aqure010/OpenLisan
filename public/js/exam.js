import { $, $$, esc, rich, shuffle, playIcon, toast } from './ui.js';
import { play, stop, preload } from './audio.js';
import { SIZES, PASS, ALOUD_NEEDED, GATE_CATEGORY, LAST_WRITTEN, parseExam, placeFrom, mark } from './rules.js';
import { save, state } from './store.js';
import { aloudBlock, bindAloud } from './lesson.js';

const TIMED = 12;
// Pick n questions while rotating through question types, so no exam is all one kind.
function mix(pool, n, used = new Set()) {
  const g = {}; for (const q of shuffle(pool)) if (!used.has(q.i)) (g[q.f] ??= []).push(q);
  const keys = shuffle(Object.keys(g)), out = [];
  for (let r = 0; out.length < n && keys.some(k => g[k][r]); r++) for (const k of keys) if (g[k][r] && out.length < n && !used.has(g[k][r].i)) { out.push(g[k][r]); used.add(g[k][r].i); }
  return out;
}
const tag = (qs, l, extra) => qs.map(q => ({ ...q, l, ...extra }));
const ids = c => [...Array(20)].map((_, i) => `${c}-${i + 1}`);

export async function compose(id, getCat, opt = {}) {
  const e = parseExam(id), used = new Set();
  if (e.kind === 'lesson') { const l = `${e.cat}-${e.lesson}`, { pool } = await getCat(e.cat); return shuffle(tag(mix(pool[l], SIZES.lesson), l)); }
  if (e.kind === 'check') { const { pool } = await getCat(e.cat); return shuffle([0, 1, 2, 3, 4].flatMap(i => { const l = `${e.cat}-${(e.week - 1) * 5 + i + 1}`; return tag(mix(pool[l], 3, used), l); })); }
  if (e.kind === 'cat') { const { pool } = await getCat(e.cat), L = ids(e.cat), extra = new Set(shuffle(L).slice(0, SIZES.cat - 20)); return shuffle(L.flatMap(l => tag(mix(pool[l], extra.has(l) ? 2 : 1, used), l))); }
  if (e.kind === 'gate') {
    const three = (await getCat(3)).pool, two = (await getCat(2)).pool;
    const follow = shuffle(ids(3).flatMap(l => tag(three[l].filter(q => q.f === 'follow'), l))).slice(0, 8);
    const read = shuffle(ids(2).flatMap(l => tag(two[l].filter(q => q.f === 'read'), l, { sec: TIMED }))).slice(0, 6);
    follow.concat(read).forEach(q => used.add(q.i));
    const L = ids(3), more = new Set(shuffle(L).slice(0, 2));
    return [...shuffle(L.flatMap(l => tag(mix(three[l].filter(q => q.f !== 'follow'), more.has(l) ? 2 : 1, used), l))), ...read, ...follow];
  }
  if (e.kind === 'practice') {
    if (opt.lesson) { const { pool } = await getCat(+opt.lesson.split('-')[0]); return shuffle(tag(mix(pool[opt.lesson], SIZES.practice), opt.lesson)); }
    const out = [], A = state.analysis, weakLessons = Object.entries(A.byLesson).sort((a, b) => a[1].pct - b[1].pct).slice(0, 5).map(x => x[0]);
    for (const [q, l] of shuffle(A.missed).slice(0, 7)) { const x = (await getCat(+l.split('-')[0])).pool[l]?.find(z => z.i === q); if (x && !used.has(q)) { used.add(q); out.push({ ...x, l }); } }
    for (const l of weakLessons) if (out.length < SIZES.practice) out.push(...tag(mix((await getCat(+l.split('-')[0])).pool[l] ?? [], 2, used), l));
    return shuffle(out).slice(0, SIZES.practice);
  }
}
// Placement asks for skills, never for names of rules.
const PLACE = { 1: [['glyph', 3], ['hearletter', 3], ['firstletter', 3], ['whichplace', 3]], 2: [['read', 6], ['hearword', 2], ['inword', 2], ['wordaudio', 2]], 3: [['waqf', 3], ['nun', 3], ['follow', 3], ['mim', 1], ['ra', 1], ['allah', 1]] };
const LATER = [['mean', 3], ['incontext', 3], ['phrase', 2]], GRAMMAR = { 4: ['pos', 'def', 'gender', 'root'], 5: ['pron', 'idafa', 'kase', 'def'], 6: ['kase', 'number', 'idafa', 'gender'], 7: ['perf', 'obj', 'pass', 'tense'], 8: ['impf', 'negp', 'pass', 'tense'],
  9: ['wazn', 'who', 'time', 'voice'], 10: ['vform', 'vform', 'ptype', 'voice'], 11: ['vform', 'vform', 'ptype', 'wazn'], 12: ['rkind', 'wroot', 'who', 'voice'], 13: ['rkind', 'wroot', 'who', 'voice'], 14: ['ptype', 'ptype', 'wazn', 'wazn2'], 15: ['sing', 'sing', 'wazn', 'rkind'],
  16: ['sister', 'part', 'why', 'kase'], 17: ['mood', 'mood', 'sign', 'part'], 18: ['part', 'part', 'part', 'mood'], 19: ['mutlaq', 'mutlaq', 'zarf', 'why'], 20: ['why', 'sign', 'kase', 'part'], 21: ['why', 'why', 'part', 'concept'], 22: ['part', 'ptype', 'why', 'concept'], 23: ['sign', 'sign', 'part', 'concept'] };
for (let c = 24; c <= Math.min(31, LAST_WRITTEN); c++) GRAMMAR[c] = ['phrase2', 'pword', 'concept', 'concept']; // reading whole surahs
for (let c = GATE_CATEGORY + 1; c <= LAST_WRITTEN; c++) GRAMMAR[c] ??= Array(4).fill('concept'); // later stages are tested on what their lessons teach
for (let c = GATE_CATEGORY + 1; c <= LAST_WRITTEN; c++) PLACE[c] = [...(c <= 8 ? LATER : c <= 31 ? [['mean', 3], ['phrase', 1]] : [['line', 2], ['term', 2]]), ...[...new Set(GRAMMAR[c])].map(f => [f, GRAMMAR[c].filter(x => x === f).length])];
const LATER_MAX = Array.from({ length: LAST_WRITTEN - GATE_CATEGORY }, (_, i) => PLACE[GATE_CATEGORY + 1 + i]).flat().reduce((n, x) => n + x[1], 0);
async function placementPart(c, getCat, asked = []) { const { pool } = await getCat(c), all = Object.entries(pool).flatMap(([l, qs]) => tag(qs, l)); const seen = new Set(asked.map(q => q.i)); return PLACE[c].flatMap(([f, n]) => shuffle(all.filter(q => q.f === f)).filter(q => !seen.has(q.i) && seen.add(q.i)).slice(0, n)); }

export async function runExam(view, id, { getCat, title, course, opt = {}, onDone }) {
  const e = parseExam(id), instant = ['lesson', 'check', 'practice'].includes(e.kind);
  const later = e.kind === 'placement' && state.sum.gate, first = later ? GATE_CATEGORY + 1 : 1, lastPart = later ? LAST_WRITTEN : GATE_CATEGORY;
  let qs = e.kind === 'placement' ? await placementPart(first, getCat) : await compose(id, getCat, opt), part = first, extraTime = false;
  if (!qs.length) { view.innerHTML = `<div class="exam stack"><h1>Nothing to practice yet</h1><p>Take a lesson test first. Your missed questions will then appear here.</p><a class="btn" href="#/c/${course.id}/course">Go to the course</a></div>`; return; }
  const answers = [], items = []; let n = 0, clock = 0, alive = true;
  const leave = ev => { ev.preventDefault(); ev.returnValue = ''; };
  const quit = () => { alive = false; cancelAnimationFrame(clock); stop(); removeEventListener('beforeunload', leave); document.removeEventListener('keydown', keys); };
  const intro = { lesson: '10 questions. You see the answer after each one.', check: '15 questions from this week’s five lessons. You see the answer after each one.', cat: '30 questions from the whole category. Answers are shown at the end.', gate: `${qs.length} questions, then three passages to read aloud. Six questions are timed. Answers are shown at the end.`, placement: later ? `Up to ${LATER_MAX} questions on words, grammar and meaning, one category at a time. It stops when it finds your level, so most people answer far fewer.` : 'Up to 36 questions in three parts: letters, marked words, and fluent reading. It stops when it finds your level, so stopping early is normal.', practice: 'Questions you missed, and others from your weaker lessons. These do not change your grades.' }[e.kind];
  view.innerHTML = `<div class="exam stack"><h1>${esc(title)}</h1><p>${intro}</p>${e.kind === 'practice' || e.kind === 'placement' ? '' : `<p>You need <strong>${PASS}%</strong> to pass. You can retake it as often as you like, with different questions.</p>`}<p>Some questions play audio, so turn your sound on.</p>${e.kind === 'gate' ? '<label class="agree"><input type="checkbox" id="xt"><span>Give me double time on the timed questions</span></label>' : ''}${needKey() ? key() : ''}<div class="row"><button class="btn" id="go">Start</button><a class="btn alt" href="#/c/${course.id}/course">Not now</a></div></div>`;
  function needKey() { return e.kind === 'placement' || e.kind === 'gate' || e.cat === 2 || e.cat === 3; }
  $('#go').onclick = () => { extraTime = !!$('#xt')?.checked; addEventListener('beforeunload', leave); document.addEventListener('keydown', keys); show(); };
  let act = null; const keys = ev => { if (ev.target.closest?.('input,textarea') || ev.metaKey || ev.ctrlKey) return; act?.(ev); };

  function show() {
    if (!alive) return; const q = qs[n], order = q.k === 'follow' ? [] : shuffle(q.o.map((_, i) => i)), many = q.oa || q.oau;
    preload(q.au); qs[n + 1] && preload(qs[n + 1].au);
    view.innerHTML = `<div class="exam"><div class="qhead"><span>${esc(title)}${e.kind === 'placement' ? `, part ${part - first + 1} of ${lastPart - first + 1}` : ''}</span><span>${n + 1} of ${qs.length}</span></div><div class="bar"><i style="width:${(n / qs.length) * 100}%"></i></div>${q.sec ? '<div class="bar t" style="margin-top:8px" aria-label="Time left"><i style="width:100%"></i></div>' : ''}
<div class="q"><h2 tabindex="-1">${rich(q.q)}</h2>${q.ar ? `<div class="shown" lang="ar">${esc(q.ar)}</div>` : ''}${q.au ? `<div class="row" style="justify-content:center;margin:20px 0"><button class="btn" id="pl">${playIcon} Play</button><button class="btn alt small" id="noaudio">No sound? Swap this question</button></div>` : ''}</div>
${q.k === 'follow' ? `<div class="follow" lang="ar">${q.w.map((w, i) => `<button data-i="${i}">${esc(w)}</button>`).join(' ')}</div>` : q.oau ? `<div class="opts">${order.map((o, i) => `<div class="row"><button class="play" data-au="${o}" aria-label="Play recitation ${i + 1}">${playIcon}</button><button class="opt" style="flex:1" data-i="${o}"><kbd>${i + 1}</kbd> Recitation ${i + 1}</button></div>`).join('')}</div><p style="margin-top:12px"><button class="btn alt small" id="noaudio">No sound? Swap this question</button></p>` : `<div class="opts${many || q.o.every(o => o.length < 18) ? ' two' : ''}">${order.map((o, i) => `<button class="opt" data-i="${o}"><kbd>${i + 1}</kbd><span>${rich(q.o[o])}</span></button>`).join('')}</div>`}
<div id="fb" aria-live="polite"></div></div>`;
    $('.q h2').focus({ preventScroll: true }); scrollTo(0, 0);
    let done = false; const btns = $$('[data-i]', view);
    const pl = $('#pl'); if (pl) pl.onclick = () => play(q.au, { button: pl });
    $$('[data-au]').forEach(b => b.onclick = () => play(q.oau[+b.dataset.au], { button: b }));
    $('#noaudio')?.addEventListener('click', async () => { if (done) return; stop(); const usedIds = new Set(qs.map(x => x.i)), p = (await getCat(+q.l.split('-')[0])).pool, c = p[q.l].filter(x => !x.au && !x.oau && !usedIds.has(x.i)), any = c.length ? tag(c, q.l) : Object.entries(p).flatMap(([l, x]) => tag(x.filter(z => !z.au && !z.oau && !usedIds.has(z.i)), l)); if (!any.length) return toast('No other question is available.'); cancelAnimationFrame(clock); qs[n] = shuffle(any)[0]; show(); });
    const choose = i => {
      if (done) return; done = true; cancelAnimationFrame(clock); stop();
      const ok = q.k === 'follow' ? i === q.a : i === 0;
      answers.push({ q, i, ok }); items.push([q.i, q.s, q.l, ok ? 1 : 0]);
      btns.forEach(b => { b.disabled = true; const k = +b.dataset.i; if (instant) { if (k === (q.k === 'follow' ? q.a : 0)) b.classList.add('right'); else if (k === i) b.classList.add('wrong'); } else if (k === i) b.classList.add('sel'); });
      if (!instant) { act = null; return setTimeout(next, 220); }
      $('#fb').innerHTML = `<div class="fb ${ok ? 'ok' : 'no'}"><strong>${ok ? 'Correct' : 'Not quite'}</strong>${q.why ? `<p>${rich(q.why)}</p>` : ''}</div><div class="row" style="margin-top:16px"><button class="btn" id="nx">${n + 1 < qs.length ? 'Next' : 'See my result'}</button>${q.pl ? `<button class="btn alt" id="hear">${playIcon} Hear it recited</button>` : ''}</div>`;
      $('#nx').onclick = next; $('#hear')?.addEventListener('click', ev => play(q.pl.au, { button: ev.currentTarget })); $('#nx').focus({ preventScroll: true }); $('#fb').scrollIntoView({ block: 'nearest' }); act = null;
    };
    btns.forEach(b => b.onclick = () => choose(+b.dataset.i));
    act = ev => { const k = +ev.key; if (q.k !== 'follow' && k >= 1 && k <= order.length) { ev.preventDefault(); choose(order[k - 1]); } };
    if (q.sec) { const t0 = performance.now(), ms = q.sec * 1000 * (extraTime ? 2 : 1), bar = $('.bar.t i'); const tick = () => { const left = 1 - (performance.now() - t0) / ms; if (left <= 0) return choose(-1); bar.style.width = left * 100 + '%'; clock = requestAnimationFrame(tick); }; tick(); }
  }
  async function next() {
    if (!alive) return; n++;
    if (n < qs.length) return show();
    if (e.kind === 'placement' && placeFrom(items) > part && part < lastPart) { part++; qs = [...qs, ...await placementPart(part, getCat, qs)]; return show(); }
    if (e.kind === 'gate' && mark(id, items, { aloud: 3 }).passed) return readAloud();
    finish();
  }
  async function readAloud() {
    const { lessons } = await getCat(3), all = lessons.slice(15).flatMap(l => l.body.filter(b => b.t === 'aloud' && b.x)); const picks = shuffle(all).slice(0, ALOUD_NEEDED); let i = 0; act = null;
    const step = () => { const b = { ...picks[i], x: picks[i].x.slice(0, 5) }; view.innerHTML = `<div class="exam stack"><div class="qhead"><span>${esc(title)}: reading aloud</span><span>${i + 1} of ${ALOUD_NEEDED}</span></div><h1>You passed the questions. Now read aloud.</h1><p>Read the passage, listen to the reciter, and compare. Tick each line only when it is true. Be honest with yourself: this step is for you.</p>${aloudBlock(b, true)}<button class="btn" id="nx" disabled>${i + 1 < ALOUD_NEEDED ? 'Next passage' : 'Finish'}</button></div>`; bindAloud(view, ok => { $('#nx').disabled = !ok; }); $('#nx').onclick = () => { stop(); if (++i < ALOUD_NEEDED) step(); else finish({ aloud: ALOUD_NEEDED }); }; scrollTo(0, 0); };
    step();
  }
  async function finish(extra) {
    quit(); const r = await save(id, items, extra); if (!r.saved) toast(state.user ? 'Your result could not reach the server. It is kept on this device and you can upload it from your account page.' : 'This browser would not save your result.');
    onDone({ r, e, answers, items });
  }
  return quit;
}
export const key = () => '<details class="note"><summary>Key to the pronunciation letters</summary><p class="small" style="margin-top:10px">ʾ = {ء} &nbsp; ʿ = {ع} &nbsp; ḥ = {ح} &nbsp; kh = {خ} &nbsp; gh = {غ} &nbsp; q = {ق} &nbsp; sh = {ش} &nbsp; th = {ث} &nbsp; dh = {ذ} &nbsp; ṣ ḍ ṭ ẓ = {ص ض ط ظ}<br>ā ī ū = long vowels. Doubled letters are written twice.</p></details>'.replace(/\{([^}]*)\}/g, '<span class="ar" lang="ar">$1</span>');
export const answerText = q => q.k === 'follow' ? `{${q.w[q.a]}}` : q.oau ? 'The recitation of the word shown' : q.o[0];
