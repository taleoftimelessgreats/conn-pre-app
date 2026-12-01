import { authConfig, KEYS } from './config.js';
import { hashPassword, secretEquals, timingSafeEqual, verifyPassword } from './crypto.js';
import { loginCode, passwordCode } from './ist.js';
import { clearSessionCookie, createSession, hasValidSession, passwordVersion, readSession, sessionCookie } from './session.js';
import { getStore } from './store.js';

/**
 * The authentication endpoints, written against the Web Request/Response API so
 * they run unchanged as Vercel functions (api/*.ts) and inside the Vite dev server.
 *
 *   POST /api/login            { password, code }                     code = HHmmDDMM (IST)
 *   POST /api/change-password  { currentPassword, newPassword, code } code = DDMMHHmm, needs a session
 *   POST /api/reset-password   { recoveryKey, newPassword, code }     code = DDMMHHmm (forgot password)
 *   POST /api/logout
 *   POST /api/heartbeat        presenter is active: refreshes the session's activity time
 *   GET  /api/session          → { authenticated, idleSeconds }
 *
 * After IDLE_MINUTES (default 15) with no heartbeat the session is refused, so an
 * inactive presenter is signed out on the server, not just in the browser.
 *
 * Codes are checked on the server against the current IST minute only, so a code
 * expires the moment the minute changes. Every endpoint is rate limited per IP.
 */

const MIN_PASSWORD = 10;
const MAX_FIELD = 200;

/** Rate limits: [max, window seconds]. Failed attempts count; `burst` counts every attempt. */
const LIMIT = {
  burst: [10, 60],
  login: [5, 15 * 60],
  loginAll: [50, 15 * 60],
  change: [5, 15 * 60],
  reset: [3, 15 * 60],
  resetAll: [10, 60 * 60],
} as const;

type Limit = keyof typeof LIMIT;

function json(status: number, body: Record<string, unknown>, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
  });
}

const invalid = (message: string) => json(401, { error: 'invalid', message });

function rateLimited(retryAfter: number) {
  const minutes = Math.max(1, Math.ceil(retryAfter / 60));
  return json(
    429,
    { error: 'rate_limited', retryAfter, message: `Too many attempts. Try again in ${minutes} minute${minutes === 1 ? '' : 's'}.` },
    { 'retry-after': String(retryAfter) },
  );
}

/** Vercel's proxy sets x-real-ip to the caller's address (clients cannot override it). */
function clientIp(req: Request): string {
  const real = req.headers.get('x-real-ip');
  if (real) return real.trim();
  const fwd = req.headers.get('x-forwarded-for');
  return (fwd ? fwd.split(',')[0] : 'unknown').trim();
}

/** Browsers always send Origin on POST; reject requests coming from another site. */
function crossSite(req: Request): boolean {
  const origin = req.headers.get('origin');
  return !!origin && origin !== new URL(req.url).origin;
}

async function readJson(req: Request): Promise<Record<string, string> | null> {
  if (!(req.headers.get('content-type') ?? '').includes('application/json')) return null;
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(body)) {
      if (typeof v !== 'string' || v.length > MAX_FIELD) return null;
      out[k] = v;
    }
    return out;
  } catch {
    return null;
  }
}

const rlKey = (name: Limit, ip?: string) => `rl:${name}${ip ? `:${ip}` : ''}`;

/** Seconds to wait if any of the given limits is already exhausted, else 0. */
async function blockedFor(checks: [Limit, string?][]): Promise<number> {
  const store = getStore();
  for (const [name, ip] of checks) {
    const key = rlKey(name, ip);
    if (Number((await store.get(key)) ?? 0) >= LIMIT[name][0]) return Math.max(1, await store.ttl(key));
  }
  return 0;
}

async function countFailure(checks: [Limit, string?][]) {
  const store = getStore();
  await Promise.all(checks.map(([name, ip]) => store.incr(rlKey(name, ip), LIMIT[name][1])));
}

/** Counts every attempt from an IP; returns seconds to wait if it is flooding. */
async function burst(ip: string): Promise<number> {
  const store = getStore();
  const key = rlKey('burst', ip);
  const n = await store.incr(key, LIMIT.burst[1]);
  return n > LIMIT.burst[0] ? Math.max(1, await store.ttl(key)) : 0;
}

/** Checks the password against the stored hash, or the initial APP_PASSWORD before any change. */
async function passwordMatches(password: string): Promise<boolean> {
  const stored = await getStore().get(KEYS.hash);
  if (stored) return verifyPassword(password, stored);
  const initial = authConfig().password;
  return initial.length > 0 && (await secretEquals(password, initial));
}

async function savePassword(password: string): Promise<number> {
  const store = getStore();
  await store.set(KEYS.hash, await hashPassword(password));
  const pv = (await passwordVersion()) + 1;
  await store.set(KEYS.version, String(pv));
  return pv;
}

function newPasswordProblem(pw: string): string | null {
  if (pw.length < MIN_PASSWORD) return `Use at least ${MIN_PASSWORD} characters for the new password.`;
  if (pw.length > 128) return 'That password is too long.';
  return null;
}

function notConfigured(what: string) {
  return json(503, { error: 'not_configured', message: `${what} is not set up on this server yet.` });
}

const storeRequired = () =>
  json(503, {
    error: 'no_store',
    message: 'Password changes need the Redis store (UPSTASH_REDIS_REST_URL / TOKEN) configured on the server.',
  });

/* ------------------------------------------------------------------ */

export async function login(req: Request): Promise<Response> {
  if (req.method !== 'POST') return json(405, { error: 'method' });
  if (crossSite(req)) return json(403, { error: 'forbidden' });
  const cfg = authConfig();
  if (cfg.sessionSecret.length < 32) return notConfigured('Sign-in');

  const ip = clientIp(req);
  const wait = (await burst(ip)) || (await blockedFor([['login', ip], ['loginAll']]));
  if (wait) return rateLimited(wait);

  const body = await readJson(req);
  if (!body) return json(400, { error: 'bad_request', message: 'Enter your password and verification code.' });

  // check both, every time, and never say which one was wrong
  const codeOk = timingSafeEqual(body.code ?? '', loginCode());
  const passwordOk = await passwordMatches(body.password ?? '');
  if (!codeOk || !passwordOk) {
    await countFailure([['login', ip], ['loginAll']]);
    return invalid('Incorrect password or verification code. Codes change every minute.');
  }

  await getStore().del(rlKey('login', ip));
  const { token, maxAge } = await createSession(await passwordVersion());
  return json(200, { ok: true }, { 'set-cookie': sessionCookie(req, token, maxAge) });
}

export async function changePassword(req: Request): Promise<Response> {
  if (req.method !== 'POST') return json(405, { error: 'method' });
  if (crossSite(req)) return json(403, { error: 'forbidden' });
  if (!(await hasValidSession(req))) return json(401, { error: 'signed_out', message: 'Your session has ended. Sign in again.' });
  if (authConfig().deployed && !getStore().persistent) return storeRequired();

  const ip = clientIp(req);
  const wait = (await burst(ip)) || (await blockedFor([['change', ip]]));
  if (wait) return rateLimited(wait);

  const body = await readJson(req);
  if (!body) return json(400, { error: 'bad_request', message: 'Fill in every field.' });
  const problem = newPasswordProblem(body.newPassword ?? '');
  if (problem) return json(400, { error: 'weak_password', message: problem });

  const codeOk = timingSafeEqual(body.code ?? '', passwordCode());
  const passwordOk = await passwordMatches(body.currentPassword ?? '');
  if (!codeOk || !passwordOk) {
    await countFailure([['change', ip]]);
    return invalid('Incorrect current password or verification code. Codes change every minute.');
  }
  if (await passwordMatches(body.newPassword)) return json(400, { error: 'same_password', message: 'Choose a password different from the current one.' });

  const pv = await savePassword(body.newPassword);
  await getStore().del(rlKey('change', ip));
  // keep this presenter signed in; every other session is now invalid
  const { token, maxAge } = await createSession(pv);
  return json(200, { ok: true }, { 'set-cookie': sessionCookie(req, token, maxAge) });
}

export async function resetPassword(req: Request): Promise<Response> {
  if (req.method !== 'POST') return json(405, { error: 'method' });
  if (crossSite(req)) return json(403, { error: 'forbidden' });
  const cfg = authConfig();
  if (!cfg.recoveryKey) return notConfigured('Password reset');
  if (cfg.deployed && !getStore().persistent) return storeRequired();

  const ip = clientIp(req);
  const wait = (await burst(ip)) || (await blockedFor([['reset', ip], ['resetAll']]));
  if (wait) return rateLimited(wait);

  const body = await readJson(req);
  if (!body) return json(400, { error: 'bad_request', message: 'Fill in every field.' });
  const problem = newPasswordProblem(body.newPassword ?? '');
  if (problem) return json(400, { error: 'weak_password', message: problem });

  const codeOk = timingSafeEqual(body.code ?? '', passwordCode());
  const keyOk = await secretEquals(body.recoveryKey ?? '', cfg.recoveryKey);
  if (!codeOk || !keyOk) {
    await countFailure([['reset', ip], ['resetAll']]);
    return invalid('Incorrect recovery key or verification code. Codes change every minute.');
  }

  await savePassword(body.newPassword);
  await getStore().del(rlKey('reset', ip));
  return json(200, { ok: true }, { 'set-cookie': clearSessionCookie(req) });
}

export async function logout(req: Request): Promise<Response> {
  if (req.method !== 'POST') return json(405, { error: 'method' });
  if (crossSite(req)) return json(403, { error: 'forbidden' });
  return json(200, { ok: true }, { 'set-cookie': clearSessionCookie(req) });
}

export async function session(req: Request): Promise<Response> {
  return json(200, { authenticated: await hasValidSession(req), idleSeconds: authConfig().idleMinutes * 60 });
}

/** Called by the app while the presenter is active (at most once a minute). */
export async function heartbeat(req: Request): Promise<Response> {
  if (req.method !== 'POST') return json(405, { error: 'method' });
  if (crossSite(req)) return json(403, { error: 'forbidden' });
  const s = await readSession(req);
  if (!s) return json(401, { error: 'signed_out' }, { 'set-cookie': clearSessionCookie(req) });
  // same session, same hard expiry; only the activity time moves forward
  const { token, maxAge } = await createSession(s.pv, s.exp);
  return json(200, { ok: true }, { 'set-cookie': sessionCookie(req, token, maxAge) });
}
