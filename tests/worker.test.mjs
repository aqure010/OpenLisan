import test from 'node:test'; import assert from 'node:assert/strict'; import { DatabaseSync } from 'node:sqlite';
import worker, { cleanAttempt } from '../src/worker.js'; import { TERMS_VERSION } from '../public/js/rules.js';
const db = new DatabaseSync(':memory:');
const stmt = (sql, a = []) => ({ bind: (...x) => stmt(sql, x), run: async () => db.prepare(sql).run(...a), first: async () => db.prepare(sql).get(...a) ?? null, all: async () => ({ results: db.prepare(sql).all(...a) }), _go: () => /^\s*select/i.test(sql) ? { results: db.prepare(sql).all(...a) } : db.prepare(sql).run(...a) });
const env = { GOOGLE_CLIENT_ID: 'client', DB: { prepare: s => stmt(s), batch: async l => l.map(x => x._go()) }, ASSETS: { fetch: () => new Response('page') } };
const O = 'https://site.test', keys = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const jwk = { ...(await crypto.subtle.exportKey('jwk', keys.publicKey)), kid: 'k1' }; globalThis.fetch = async () => new Response(JSON.stringify({ keys: [jwk] }), { headers: { 'cache-control': 'max-age=100' } });
const e64 = x => Buffer.from(x).toString('base64url');
const token = async (c = {}) => { const h = e64(JSON.stringify({ alg: 'RS256', kid: 'k1' })), p = e64(JSON.stringify({ iss: 'https://accounts.google.com', aud: 'client', sub: '42', given_name: 'Test', exp: Date.now() / 1000 + 600, ...c })); return `${h}.${p}.${e64(new Uint8Array(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', keys.privateKey, new TextEncoder().encode(`${h}.${p}`))))}`; };
const call = (path, method = 'GET', data, cookie = '', origin = O) => worker.fetch(new Request(O + path, { method, headers: { cookie, ...(origin ? { origin } : {}), ...(data ? { 'content-type': 'application/json' } : {}) }, body: data && JSON.stringify(data) }), env);
const jar = r => r.headers.getSetCookie().map(c => c.split(';')[0]).join('; ');
const agree = { accept: true, over13: true, terms: TERMS_VERSION };
const attempt = (o = {}) => ({ id: crypto.randomUUID(), course: 'quranic-arabic', exam: 'L:1-1', at: Date.now(), items: [...Array(10)].map((_, i) => ['0000000' + i, 'letters', '1-1', i < 9 ? 1 : 0]), ...o });
async function signIn(sub = '42') { const n = await call('/api/auth/nonce', 'POST', {}), { nonce } = await n.json(); return jar(await call('/api/auth/google', 'POST', { credential: await token({ nonce, sub }), ...agree }, jar(n))); }

test('a new learner must accept the terms before an account exists', async () => {
  const n = await call('/api/auth/nonce', 'POST', {}), { nonce } = await n.json(), credential = await token({ nonce });
  const r = await call('/api/auth/google', 'POST', { credential }, jar(n)); assert.deepEqual(await r.json(), { needsTerms: true, isNew: true }); assert.equal(db.prepare('select count(*) n from users').get().n, 0);
  assert.equal((await (await call('/api/auth/google', 'POST', { credential, ...agree, over13: false }, jar(n))).json()).needsTerms, true);
  const s = await call('/api/auth/google', 'POST', { credential, ...agree }, jar(n)); assert.equal((await (await call('/api/me', 'GET', null, jar(s))).json()).user.name, 'Test');
});
test('forged, expired, misaddressed and replayed tokens are refused', async () => {
  const n = await call('/api/auth/nonce', 'POST', {}), { nonce } = await n.json();
  for (const c of [{ nonce, aud: 'other' }, { nonce, exp: 1 }, { nonce, iss: 'https://evil.test' }, { nonce: 'old' }]) assert.equal((await call('/api/auth/google', 'POST', { credential: await token(c), ...agree }, jar(n))).status, 401);
  const t = (await token({ nonce })).split('.'); t[1] = e64(JSON.stringify({ iss: 'https://accounts.google.com', aud: 'client', sub: '1', nonce, exp: 9e9 })); assert.equal((await call('/api/auth/google', 'POST', { credential: t.join('.'), ...agree }, jar(n))).status, 401);
});
test('scores are marked again on the server', async () => {
  const c = await signIn(), r = await (await call('/api/attempts', 'POST', { attempts: [{ ...attempt(), score: 100, passed: true, items: attempt().items.map(x => [x[0], x[1], x[2], 0]) }] }, c)).json(); assert.equal(r.results[0].score, 0); assert.equal(r.results[0].passed, false);
  await call('/api/attempts', 'POST', { attempts: [attempt()] }, c); const g = await (await call('/api/attempts?course=quranic-arabic', 'GET', null, c)).json(); assert.equal(g.best[0].score, 90); assert.equal(g.best[0].tries, 2);
});
test('learners only see their own results', async () => { const c = await signIn('other'); assert.equal((await (await call('/api/attempts?course=quranic-arabic', 'GET', null, c)).json()).recent.length, 0); });
test('requests from other sites and signed-out requests are refused', async () => { const c = await signIn(); assert.equal((await call('/api/account', 'DELETE', null, c, 'https://evil.test')).status, 403); assert.equal((await call('/api/account', 'DELETE', null, c, null)).status, 403); assert.equal((await call('/api/attempts?course=quranic-arabic')).status, 401); });
test('a long placement exam is accepted, but other exams stay short', () => { const i = [...Array(116)].map((_, n) => [String(n).padStart(8, '0'), 'sarf', '9-1', 1]); assert.ok(cleanAttempt(attempt({ exam: 'P', items: i }))); assert.equal(cleanAttempt(attempt({ exam: 'L:1-1', items: i })), null); });
test('malformed results are refused', () => { for (const o of [{ exam: 'Z' }, { items: [] }, { items: [['x', 'letters', '1-1', 1]] }, { course: 'x' }, { id: '1' }, { items: Array(99).fill(['00000001', 'letters', '1-1', 1]) }]) assert.equal(cleanAttempt(attempt(o)), null); });
test('signing out and deleting the account really end access', async () => {
  const c = await signIn(); await call('/api/auth/logout', 'POST', {}, c); assert.equal((await (await call('/api/me', 'GET', null, c)).json()).user, null);
  const d = await signIn(); assert.equal((await (await call('/api/export', 'GET', null, d)).json()).results.length, 2); await call('/api/account', 'DELETE', null, d); assert.equal((await (await call('/api/me', 'GET', null, d)).json()).user, null); assert.equal(db.prepare("select count(*) n from users where google_sub='42'").get().n, 0);
});
