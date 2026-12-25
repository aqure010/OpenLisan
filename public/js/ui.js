export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
// Inline text: **bold** and {arabic}
export const rich = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\{([^}]*)\}/g, (_, a) => `<span class="ar${a.length > 24 ? ' long' : ''}" lang="ar">${a}</span>`);
// Wraps bare Arabic letters in plain text so they use the Quran font.
export const auto = s => esc(s).replace(/[\u0600-\u06ff]+(?:[ ][\u0600-\u06ff]+)*/g, m => `<span class="ar" lang="ar">${m}</span>`);
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
let timer;
export function toast(msg) { $('.toast')?.remove(); const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = msg; document.body.append(d); clearTimeout(timer); timer = setTimeout(() => d.remove(), 4500); }
export const playIcon = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M4 2l12 7-12 7z" fill="currentColor"/></svg>';
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
