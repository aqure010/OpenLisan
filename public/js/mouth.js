import { esc, $$ } from './ui.js';
// marker position, then the exact spot it points to
const P = {
  khayshum: [212, 96, 212, 140], jawf: [262, 208, 246, 204], ra: [186, 152, 142, 214], nun: [156, 146, 128, 216], lam: [126, 140, 120, 214], ta: [96, 146, 111, 218],
  lips: [22, 206, 64, 238], fa: [22, 238, 88, 240], dha: [22, 270, 108, 238], sad: [22, 302, 114, 252],
  wasat: [208, 246, 200, 208], dad: [168, 266, 162, 226], kaf: [246, 262, 246, 216], qaf: [272, 288, 276, 232],
  halq3: [372, 262, 310, 276], halq2: [372, 322, 312, 332], halq1: [372, 382, 314, 388],
};
export function mouthSvg(places, letters, on) {
  const pts = Object.entries(P).map(([k, [x, y, tx, ty]]) => { const p = places[k], ls = letters.filter(l => l.place === k).map(l => l.c).join(' ');
    return `<g class="pt${on.includes(k) ? ' on' : ''}" data-pt="${k}" tabindex="0" role="button" aria-label="${esc(p.short)}${ls ? ': ' + ls : ''}"><line x1="${x}" y1="${y}" x2="${tx}" y2="${ty}"/><circle class="t" cx="${tx}" cy="${ty}" r="3"/><circle class="m" cx="${x}" cy="${y}" r="12"/><text x="${x}" y="${y + 4}">${p.n}</text></g>`; }).join('');
  return `<figure class="mouth"><svg viewBox="0 0 400 440" role="group" aria-label="Side view of the mouth and throat with the starting points of the letters">
<path class="flesh" d="M158 -4C130 34 116 74 108 112L62 166C54 177 64 188 84 187C87 197 82 206 70 214C56 223 60 235 86 236L104 236L108 206C122 182 162 168 210 170C252 172 280 188 290 218C296 236 288 244 282 240C274 222 262 208 244 201C268 196 286 188 298 172C316 146 324 104 326 -4Z"/>
<path class="line" d="M98 180C116 128 190 104 250 120C278 128 292 146 298 172"/>
<path class="flesh" d="M86 246C60 247 56 262 72 272C84 280 78 292 74 306C70 332 98 348 134 350C186 354 224 376 232 432L296 432L296 356C290 330 296 312 288 296L130 296L104 276L104 250Z"/>
<path class="tongue" d="M120 246C128 224 168 206 212 211C262 217 292 246 292 298C292 336 268 348 232 340C190 331 146 322 128 292C116 272 114 260 120 246Z"/>
<path class="line" d="M340 -4C348 140 332 220 330 300C328 350 332 400 334 432"/><path class="line" d="M300 396C306 392 310 392 314 396M314 396C318 392 324 392 330 396"/>
<path class="tooth" d="M100 212L112 212C113 226 110 238 105 243C101 236 99 224 100 212Z"/><path class="tooth" d="M103 276L113 276C113 264 111 256 107 251C103 257 102 266 103 276Z"/>${pts}</svg><figcaption aria-live="polite">${on.length === 1 ? caption(places, letters, on[0]) : 'Tap a number to see what comes from there.'}</figcaption></figure>`;
}
export function caption(places, letters, k) { const p = places[k], ls = letters.filter(l => l.place === k).map(l => l.c).join(' '); return `<strong>${esc(p.short)}</strong>${ls ? ` <span class="ar" lang="ar">${ls}</span>` : ' the hum called ghunnah'}${p.name.toLowerCase().replace(/^the /, '') === p.short.toLowerCase() ? '' : `<br><span class="dim small">${esc(p.name[0].toUpperCase() + p.name.slice(1))}</span>`}`; }
export function bindMouth(root, places, letters) {
  for (const f of $$('.mouth', root)) for (const g of $$('.pt', f)) { const go = () => { $$('.pt', f).forEach(x => x.classList.toggle('sel', x === g)); f.querySelector('figcaption').innerHTML = caption(places, letters, g.dataset.pt); }; g.addEventListener('click', go); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }); }
}
