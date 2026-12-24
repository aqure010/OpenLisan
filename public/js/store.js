// Progress: on the server for signed-in learners, on this device for everyone else.
import { mark, summarise, analyse } from './rules.js';
const KEY = 'openlisan:v1';
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) ?? []; } catch { return []; } };
const write = a => { try { localStorage.setItem(KEY, JSON.stringify(a)); return true; } catch { return false; } };
export const state = { user: null, clientId: null, attempts: [], best: null, sum: null, analysis: null, offline: false };
export async function api(path, method = 'GET', data) {
  const r = await fetch(path, { method, credentials: 'same-origin', headers: data ? { 'content-type': 'application/json' } : {}, body: data ? JSON.stringify(data) : undefined });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(j.error || 'Something went wrong'), { status: r.status }); return j;
}
const refresh = () => { state.sum = summarise(state.best ?? state.attempts); state.analysis = analyse(state.attempts); };
export const localCount = () => read().length;
export async function load() {
  try { state.clientId = (await api('/api/config')).clientId; state.user = (await api('/api/me')).user; state.offline = false; } catch { state.offline = true; }
  if (state.user) { const d = await api('/api/attempts?course=quranic-arabic'); state.attempts = d.recent; state.best = d.best; } else { state.attempts = read(); state.best = null; }
  refresh();
}
export async function save(exam, items, extra = {}) {
  const a = { id: crypto.randomUUID(), course: 'quranic-arabic', exam, items, extra, at: Date.now() }, m = mark(exam, items, extra), row = { ...a, ...m };
  let saved = true;
  if (state.user) { try { await api('/api/attempts', 'POST', { attempts: [a] }); } catch (e) { saved = false; write([...read(), row]); } state.attempts = [row, ...state.attempts]; state.best = [...state.best, { exam, score: m.score, passed: m.passed, place: m.place, at: a.at }]; }
  else { state.attempts = [...state.attempts, row]; saved = write(trim(state.attempts)); }
  refresh(); return { ...m, saved };
}
// Keep every score, but only the detailed answers of the latest 80 exams.
const trim = l => l.map((a, i) => i < l.length - 80 && a.items ? { ...a, items: undefined } : a);
export async function uploadLocal() { const l = read().filter(a => a.items); for (let i = 0; i < l.length; i += 50) await api('/api/attempts', 'POST', { attempts: l.slice(i, i + 50).map(({ id, course, exam, items, extra, at }) => ({ id, course, exam, items, extra, at })) }); write([]); await load(); return l.length; }
export const clearLocal = () => { write([]); };
export const exportLocal = () => JSON.stringify(read(), null, 1);
