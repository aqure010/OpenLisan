import { verifyGoogle } from './auth.js';
import { mark, parseExam, TERMS_VERSION } from '../public/js/rules.js';

const SESSION_DAYS = 60, MAX_ITEMS = 600, MAX_DAILY = 300, COURSES = new Set(['quranic-arabic']);
const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, google_sub TEXT NOT NULL UNIQUE, name TEXT NOT NULL, created_at INTEGER NOT NULL, terms_version TEXT NOT NULL, terms_at INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL, expires_at INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id)`,
  `CREATE TABLE IF NOT EXISTS attempts (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, course TEXT NOT NULL, exam TEXT NOT NULL, score INTEGER NOT NULL, passed INTEGER NOT NULL, place INTEGER, items TEXT NOT NULL, extra TEXT NOT NULL, at INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS attempts_user ON attempts(user_id, course, at)`,
];
let ready;
const setup = db => (ready ??= db.batch(SCHEMA.map(s => db.prepare(s))).catch(e => { ready = undefined; throw e; }));

const reply = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...headers } });
const fail = (message, status = 400) => reply({ error: message }, status);
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const sha = async s => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
const random = () => hex(crypto.getRandomValues(new Uint8Array(32)));
const cookie = (req, n) => (req.headers.get('cookie') ?? '').split(/;\s*/).find(c => c.startsWith(n + '='))?.slice(n.length + 1);
const setCookie = (url, n, v, age) => `${n}=${v}; Path=/; Max-Age=${age}; HttpOnly; SameSite=Lax${url.protocol === 'https:' ? '; Secure' : ''}`;

async function body(req, max = 65536) {
  if (!(req.headers.get('content-type') ?? '').startsWith('application/json')) return null;
  const t = await req.text(); if (t.length > max) return null;
  try { const v = JSON.parse(t); return v && typeof v === 'object' ? v : null; } catch { return null; }
}
async function currentUser(req, env) {
  const t = cookie(req, 'ol_session'); if (!t) return null;
  return env.DB.prepare('SELECT u.id, u.name, u.created_at, u.terms_version, u.terms_at, s.token_hash FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ?').bind(await sha(t), Date.now()).first();
}
// Accepts one finished exam from the browser, checks its shape, and marks it again here.
export function cleanAttempt(a, now = Date.now()) {
  if (!a || typeof a !== 'object' || !COURSES.has(a.course) || typeof a.exam !== 'string' || !parseExam(a.exam) || typeof a.id !== 'string' || !/^[0-9a-f-]{36}$/.test(a.id)) return null;
  const cat = parseExam(a.exam).cat; if (cat > 64) return null;
  if (!Array.isArray(a.items) || !a.items.length || a.items.length > (a.exam === 'P' ? MAX_ITEMS : 60)) return null;
  const items = [], seen = new Set();
  for (const x of a.items) {
    if (!Array.isArray(x) || !/^[0-9a-f]{8}$/.test(x[0]) || !/^[a-z]{2,16}$/.test(x[1]) || !/^\d{1,2}-\d{1,2}$/.test(x[2]) || seen.has(x[0])) return null;
    seen.add(x[0]); items.push([x[0], x[1], x[2], x[3] ? 1 : 0]);
  }
  const extra = { aloud: Math.max(0, Math.min(3, a.extra?.aloud | 0)) };
  const at = Number.isFinite(a.at) && a.at > 1.7e12 && a.at <= now + 60000 ? Math.floor(a.at) : now;
  const m = mark(a.exam, items, extra);
  return { id: a.id, course: a.course, exam: a.exam, items, extra, at, score: m.score, passed: m.passed, place: m.place };
}
const insert = (env, uid, a) => env.DB.prepare('INSERT OR IGNORE INTO attempts (id, user_id, course, exam, score, passed, place, items, extra, at) VALUES (?,?,?,?,?,?,?,?,?,?)').bind(a.id, uid, a.course, a.exam, a.score, a.passed ? 1 : 0, a.place, JSON.stringify(a.items), JSON.stringify(a.extra), a.at);
const view = (r, items) => ({ id: r.id, course: r.course, exam: r.exam, score: r.score, passed: !!r.passed, place: r.place, at: r.at, ...(items ? { items: JSON.parse(r.items) } : {}) });

async function api(req, env, url) {
  const path = url.pathname, method = req.method;
  if (method !== 'GET' && req.headers.get('origin') !== url.origin) return fail('Request blocked', 403);
  if (path === '/api/config' && method === 'GET') return reply({ clientId: env.GOOGLE_CLIENT_ID || null, terms: TERMS_VERSION });
  await setup(env.DB);

  if (path === '/api/auth/nonce' && method === 'POST') { const n = random(); return reply({ nonce: n }, 200, { 'set-cookie': setCookie(url, 'ol_nonce', n, 3600) }); }
  if (path === '/api/auth/google' && method === 'POST') {
    const b = await body(req); if (!b) return fail('Bad request');
    let g; try { g = await verifyGoogle(b.credential, env.GOOGLE_CLIENT_ID, cookie(req, 'ol_nonce')); } catch (e) { console.warn('sign-in refused:', e.message); return fail('Google sign-in could not be confirmed. Please try again.', 401); }
    let u = await env.DB.prepare('SELECT id, terms_version FROM users WHERE google_sub = ?').bind(g.sub).first();
    const agreed = b.accept === true && b.terms === TERMS_VERSION && b.over13 === true;
    if ((!u || u.terms_version !== TERMS_VERSION) && !agreed) return reply({ needsTerms: true, isNew: !u });
    const now = Date.now();
    if (!u) {
      const name = String(g.given_name || g.name || 'Learner').slice(0, 60);
      await env.DB.prepare('INSERT OR IGNORE INTO users (id, google_sub, name, created_at, terms_version, terms_at) VALUES (?,?,?,?,?,?)').bind(crypto.randomUUID(), g.sub, name, now, TERMS_VERSION, now).run();
      u = await env.DB.prepare('SELECT id FROM users WHERE google_sub = ?').bind(g.sub).first();
    } else if (u.terms_version !== TERMS_VERSION) await env.DB.prepare('UPDATE users SET terms_version = ?, terms_at = ? WHERE id = ?').bind(TERMS_VERSION, now, u.id).run();
    const t = random();
    await env.DB.batch([env.DB.prepare('DELETE FROM sessions WHERE expires_at < ?').bind(now), env.DB.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?,?,?)').bind(await sha(t), u.id, now + SESSION_DAYS * 864e5)]);
    const r = reply({ ok: true }); r.headers.append('set-cookie', setCookie(url, 'ol_session', t, SESSION_DAYS * 86400)); r.headers.append('set-cookie', setCookie(url, 'ol_nonce', '', 0)); return r;
  }

  const user = await currentUser(req, env);
  if (path === '/api/me' && method === 'GET') return reply({ user: user ? { name: user.name, since: user.created_at } : null });
  if (!user) return fail('Please sign in', 401);
  if (path === '/api/auth/logout' && method === 'POST') { await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(user.token_hash).run(); return reply({ ok: true }, 200, { 'set-cookie': setCookie(url, 'ol_session', '', 0) }); }
  if (path === '/api/attempts' && method === 'GET') {
    const course = url.searchParams.get('course'); if (!COURSES.has(course)) return fail('Unknown course');
    const [recent, all, placed] = await env.DB.batch([
      env.DB.prepare('SELECT * FROM attempts WHERE user_id = ? AND course = ? ORDER BY at DESC LIMIT 80').bind(user.id, course),
      env.DB.prepare("SELECT exam, MAX(score) AS score, MAX(passed) AS passed, MAX(at) AS at, COUNT(*) AS tries FROM attempts WHERE user_id = ? AND course = ? AND exam NOT IN ('R', 'P') GROUP BY exam").bind(user.id, course),
      env.DB.prepare("SELECT * FROM attempts WHERE user_id = ? AND course = ? AND exam = 'P' ORDER BY at DESC LIMIT 1").bind(user.id, course),
    ]);
    return reply({ recent: recent.results.map(r => view(r, true)), best: [...all.results.map(r => ({ exam: r.exam, score: r.score, passed: !!r.passed, tries: r.tries, at: r.at })), ...placed.results.map(r => view(r))] });
  }
  if (path === '/api/attempts' && method === 'POST') {
    const b = await body(req, 262144); const list = Array.isArray(b?.attempts) ? b.attempts.slice(0, 100) : null; if (!list) return fail('Bad request');
    const clean = list.map(a => cleanAttempt(a)); if (clean.some(a => !a)) return fail('That result could not be read');
    const { n } = await env.DB.prepare('SELECT COUNT(*) AS n FROM attempts WHERE user_id = ? AND at > ?').bind(user.id, Date.now() - 864e5).first();
    if (n + clean.length > MAX_DAILY) return fail('Too many results in one day', 429);
    if (clean.length) await env.DB.batch(clean.map(a => insert(env, user.id, a)));
    return reply({ ok: true, results: clean.map(({ id, score, passed, place }) => ({ id, score, passed, place })) });
  }
  if (path === '/api/export' && method === 'GET') {
    const { results } = await env.DB.prepare('SELECT * FROM attempts WHERE user_id = ? ORDER BY at').bind(user.id).all();
    return reply({ name: user.name, joined: new Date(user.created_at).toISOString(), termsAccepted: { version: user.terms_version, at: new Date(user.terms_at).toISOString() }, results: results.map(r => view(r, true)) }, 200, { 'content-disposition': 'attachment; filename="openlisan-my-data.json"' });
  }
  if (path === '/api/account' && method === 'DELETE') {
    await env.DB.batch(['attempts', 'sessions'].map(t => env.DB.prepare(`DELETE FROM ${t} WHERE user_id = ?`).bind(user.id)).concat(env.DB.prepare('DELETE FROM users WHERE id = ?').bind(user.id)));
    return reply({ ok: true }, 200, { 'set-cookie': setCookie(url, 'ol_session', '', 0) });
  }
  return fail('Not found', 404);
}
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname.startsWith('/api/')) { try { return await api(req, env, url); } catch (e) { console.error(e); return fail('Something went wrong on our side. Please try again.', 500); } }
    return env.ASSETS.fetch(req);
  },
};
