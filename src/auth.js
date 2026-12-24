// Checks a Google sign-in token. No password and no secret is ever stored here.
const b64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const json = s => JSON.parse(new TextDecoder().decode(b64(s)));
let cache = { until: 0, keys: [] };
async function googleKeys(fetcher) {
  if (Date.now() < cache.until) return cache.keys;
  const r = await fetcher('https://www.googleapis.com/oauth2/v3/certs');
  if (!r.ok) throw new Error('Could not reach Google');
  const age = +(/max-age=(\d+)/.exec(r.headers.get('cache-control') ?? '')?.[1] ?? 3600);
  cache = { until: Date.now() + Math.min(age, 86400) * 1000, keys: (await r.json()).keys };
  return cache.keys;
}
export async function verifyGoogle(token, clientId, nonce, fetcher = fetch) {
  const [h, p, s, extra] = String(token).split('.');
  if (!s || extra !== undefined) throw new Error('Malformed token');
  const head = json(h), body = json(p);
  if (head.alg !== 'RS256') throw new Error('Unexpected algorithm');
  let key = (await googleKeys(fetcher)).find(k => k.kid === head.kid);
  if (!key) { cache.until = 0; key = (await googleKeys(fetcher)).find(k => k.kid === head.kid); }
  if (!key) throw new Error('Unknown key');
  const k = await crypto.subtle.importKey('jwk', key, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  if (!(await crypto.subtle.verify('RSASSA-PKCS1-v1_5', k, b64(s), new TextEncoder().encode(`${h}.${p}`)))) throw new Error('Bad signature');
  const now = Date.now() / 1000;
  if (!['https://accounts.google.com', 'accounts.google.com'].includes(body.iss)) throw new Error('Wrong issuer');
  if (!clientId || body.aud !== clientId) throw new Error('Wrong audience');
  if (!(body.exp > now - 60)) throw new Error('Expired');
  if (!nonce || body.nonce !== nonce) throw new Error('Wrong nonce');
  if (!body.sub) throw new Error('No subject');
  return body;
}
export const resetKeyCache = () => { cache = { until: 0, keys: [] }; };
