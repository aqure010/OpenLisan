import { $, $$, esc, rich, auto, playIcon, toast } from './ui.js';
import { play, stop, record } from './audio.js';
import { mouthSvg, bindMouth } from './mouth.js';
let D = { letters: [], places: {} }; const by = {};
export const setData = d => { D = d; d.letters.forEach(l => { by[l.c] = l; }); };
const J = o => esc(JSON.stringify(o)), Z = '\u200d', V = { a: '\u064e', i: '\u0650', u: '\u064f' };
const wordBtn = w => `<button class="word" lang="ar" data-play="${J(w.au)}" title="Surah and ayah ${w.r}">${esc(w.w)}</button>`;
export const ayahRow = y => `<div class="ayah" data-g="${y.g}"><button class="play" data-ayah="${J({ g: y.g, seg: y.seg })}" aria-label="Play ayah ${y.r}">${playIcon}</button><div class="txt" lang="ar">${y.w.map((w, i) => `<button data-w="${i}"${y.seg[i] ? ` data-play="${J({ g: y.g, f: y.seg[i][0], t: y.seg[i][1] })}"` : ''}${y.m?.[i] ? ` data-m="${J(y.m[i])}"` : ''}>${esc(w)}</button>`).join(' ')}</div><span class="dim small">${y.r}</span></div>`;
export const letterCard = c => { const l = by[c]; return `<div class="card letter"><button class="g" lang="ar" data-play="${J({ L: c })}" aria-label="Play ${esc(l.name)}">${c}</button><div><h3>${esc(l.name)} <span class="dim" style="font-weight:400">${esc(l.tl)}</span></h3><p class="small dim">${esc(D.places[l.place].short)}${l.heavy ? ', always heavy' : ''}</p><p style="margin-top:8px">${rich(l.how)}</p><p><strong>Watch out:</strong> ${rich(l.slip[0].toLowerCase() + l.slip.slice(1))}</p></div></div>`; };
export function aloudBlock(b, exam) {
  const target = b.letters ? `<div class="words">${[...b.letters].map(c => `<button class="word" lang="ar" data-play="${J({ L: c })}">${c}</button>`).join('')}</div>` : b.x.map(ayahRow).join('');
  return `<section class="card aloud"><h2>${exam ? esc(b.name) : 'Read aloud'}</h2><p class="small dim">Listen, record yourself, then play both back. Your recording stays on this device and disappears when you leave the page.</p><div style="margin:12px 0">${target}</div><div class="row"><button class="btn small rec">Record</button><button class="btn alt small mine" hidden>Play my recording</button></div><ul class="checks">${b.checks.map(c => `<li><label><input type="checkbox"><span>${rich(c)}</span></label></li>`).join('')}</ul></section>`;
}
export function bindAloud(root, onChange) {
  for (const s of $$('.aloud', root)) {
    let r = null, url = null; const rec = $('.rec', s), mine = $('.mine', s), boxes = $$('input', s);
    boxes.forEach(b => b.onchange = () => onChange?.(boxes.every(x => x.checked)));
    rec.onclick = async () => { try { if (r) { const x = r; r = null; rec.classList.remove('on'); if (url) URL.revokeObjectURL(url); url = await x.stop(); mine.hidden = false; rec.textContent = 'Record again'; } else { stop(); r = await record(); rec.classList.add('on'); rec.textContent = 'Stop recording'; } } catch (e) { r = null; toast(e.name === 'NotAllowedError' ? 'The microphone is blocked. You can still read aloud and compare by ear.' : 'Recording is not available here. You can still read aloud and compare by ear.'); } };
    mine.onclick = () => play({ url }, { button: mine });
    addEventListener('hashchange', () => { r?.stop(); r = null; if (url) URL.revokeObjectURL(url); }, { once: true });
  }
}
const R = {
  p: b => `<p>${rich(b.x)}</p>`, h: b => `<h2>${rich(b.x)}</h2>`, note: b => `<div class="note"><p>${rich(b.x)}</p></div>`,
  steps: b => `<ol class="steps">${b.x.map(x => `<li>${rich(x)}</li>`).join('')}</ol>`, list: b => `<ul class="list">${b.x.map(x => `<li>${rich(x)}</li>`).join('')}</ul>`,
  table: b => `<div class="scroll"><table><thead><tr>${b.head.map(x => `<th scope="col">${rich(x)}</th>`).join('')}</tr></thead><tbody>${b.rows.map(r => `<tr>${r.map(x => `<td>${rich(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`,
  cards: b => `<div class="lettercards">${b.x.map(letterCard).join('')}</div>`, mouth: b => mouthSvg(D.places, D.letters, b.x),
  contrast: b => `<div class="pairs">${b.x.map(p => `<div class="pair">${[...p].map(c => `<button lang="ar" data-play="${J({ L: c })}" aria-label="Play ${esc(by[c].name)}">${c}</button>`).join('')}</div>`).join('')}</div>`,
  big: b => `<div class="bigs">${b.x.map(([a, c]) => `<figure><span class="ar" lang="ar">${esc(a)}</span><figcaption>${rich(c)}</figcaption></figure>`).join('')}</div>`,
  forms: b => `<div class="scroll"><table class="forms"><thead><tr><th scope="col">Letter</th><th scope="col">Alone</th><th scope="col">Start</th><th scope="col">Middle</th><th scope="col">End</th></tr></thead><tbody>${b.x.map(c => { const n = 'ادذرزو'.includes(c); return `<tr><th scope="row">${esc(by[c].name)}</th>${[c, n ? c : c + Z, n ? Z + c : Z + c + Z, Z + c].map(f => `<td><span class="ar" lang="ar">${f}</span></td>`).join('')}</tr>`; }).join('')}</tbody></table></div>`,
  syl: b => `<p class="small dim">Read each one aloud, then tap it to check.</p><div class="syls" style="grid-template-columns:repeat(${b.vowels.length === 1 ? 'auto-fit,minmax(74px,1fr)' : '3,1fr'})">${b.letters.flatMap(c => b.vowels.map(v => `<button aria-pressed="false" data-flip><b lang="ar">${c}${V[v]}</b><bdi>${esc(by[c].tl)}${v}</bdi></button>`)).join('')}</div>`,
  hear: b => `<section><h3 style="margin-bottom:10px">${rich(b.title)}</h3><div class="words">${b.x.map(wordBtn).join('')}</div></section>`,
  ayah: b => `<section class="card"><h3>${esc(b.name)}</h3>${b.x[0].m ? '<p class="small dim">Tap a word to hear it and see its meaning. Try to understand the line first.</p>' : ''}${b.x.map(ayahRow).join('')}</section>`,
  stops: b => `<section class="card"><h3>See them in place</h3>${b.x.map(y => `<div class="ayah"><button class="play" data-play="${J({ g: y.g })}" aria-label="Play ayah ${y.r}">${playIcon}</button><div class="txt" lang="ar">${esc(y.w)}</div><span class="dim small">${y.r}</span></div>`).join('')}</section>`,
  source: b => `<section class="card source"><h3>${esc(b.s[0])}</h3><p class="small dim">${esc(b.s[1])}. Read each line, say what it means, then check.</p>${b.x.map(y => `<div class="src"><p class="txt" lang="ar" dir="rtl">${esc(y.w)}</p><details><summary class="small">Show the meaning</summary><p style="margin-top:6px">${rich(y.g)}</p></details></div>`).join('')}</section>`,
  irab: b => `<section class="card source"><h3>${esc(b.name)} ${b.r}</h3><p class="small dim">Parse each word yourself first. Tap it to hear it.</p>${b.x.map(y => `<div class="src irab"><button class="word" lang="ar" data-play="${J(y.au)}">${esc(y.w)}</button><details><summary class="small">Show the iʿrāb</summary><p class="txt" lang="ar" dir="rtl">${esc(y.i)}</p><p>${rich(y.g)}</p></details></div>`).join('')}</section>`,
  terms: b => `<dl class="terms">${b.x.map(y => `<div><dt class="ar" lang="ar">${esc(y.w)}</dt><dd>${rich(y.g)}</dd></div>`).join('')}</dl>`,
  aloud: b => aloudBlock(b),
  vocab: b => `<section><h2 style="margin:0 0 12px">New words</h2><div class="vocab">${b.x.map(v => `<button class="card v" data-play="${J(v.au)}"><span class="ar" lang="ar">${esc(v.d)}</span><strong>${esc(v.g)}</strong><span class="small dim">${v.n.toLocaleString()} times. Hear it: <span class="ar" lang="ar">${esc(v.ex)}</span></span></button>`).join('')}</div></section>`,
  phrases: b => `<section class="card"><h2 style="margin:0 0 6px">Read and understand</h2><p class="small dim">Read the line, say what it means, then check.</p>${b.x.map(y => `<div class="ayah"><button class="play" data-play="${J(y.au)}" aria-label="Play ${y.r}">${playIcon}</button><div style="flex:1"><div class="txt" lang="ar">${esc(y.w)}</div><details><summary class="small">Show the meaning</summary><p style="margin-top:6px">${esc(y.g)}</p></details></div><span class="dim small">${y.r}</span></div>`).join('')}</section>`,
};
export const renderBlocks = body => body.map(b => R[b.t](b)).join('');
export function bindMedia(root) {
  bindMouth(root, D.places, D.letters); bindAloud(root);
  root.addEventListener('click', e => {
    const f = e.target.closest('[data-flip]'); if (f) return f.setAttribute('aria-pressed', f.getAttribute('aria-pressed') !== 'true');
    const m = e.target.closest('[data-m]'); if (m) { const [g, d] = JSON.parse(m.dataset.m), row = m.closest('.ayah'); $$('.wordinfo', root).forEach(x => x.remove()); $$('.picked', root).forEach(x => x.classList.remove('picked')); m.classList.add('picked'); row.insertAdjacentHTML('afterend', `<p class="wordinfo" role="status"><span class="ar" lang="ar">${esc(m.textContent)}</span> <strong>${esc(g)}</strong><span class="small dim">${auto(d)}</span></p>`); }
    const p = e.target.closest('[data-play]'); if (p) return void play(JSON.parse(p.dataset.play), { button: p });
    const a = e.target.closest('[data-ayah]'); if (a) { const d = JSON.parse(a.dataset.ayah), w = $$('[data-w]', a.parentElement); let cur = -1; const set = i => { if (i === cur) return; w[cur]?.classList.remove('playing'); cur = i; w[cur]?.classList.add('playing'); }; play({ g: d.g }, { button: a, onTime: t => set(d.seg.findIndex(s => s && t >= s[0] && t <= s[1] + 10)) }).then(() => set(-1)); }
  });
}
