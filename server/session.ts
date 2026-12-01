import { authConfig, IDLE_GRACE_SEC, KEYS } from './config.js';
import { b64url, fromB64url, hmac, timingSafeEqual } from './crypto.js';
import { getStore } from './store.js';

/**
 * Session = signed cookie: base64url(JSON payload) + "." + HMAC-SHA256 signature.
 *
 *   pv   password version it was issued under: changing or resetting the password
 *        signs everyone else out
 *   exp  hard expiry (SESSION_HOURS after sign-in), never extended
 *   act  last activity: refreshed by /api/heartbeat while the presenter is active;
 *        after IDLE_MINUTES without it, the session is refused (auto sign-out)
 */

export const COOKIE = 'cx_session';

export interface Session {
  pv: number;
  exp: number;
  act: number;
}

const nowSec = () => Math.floor(Date.now() / 1000);

export async function passwordVersion(): Promise<number> {
  return Number((await getStore().get(KEYS.version)) ?? 0);
}

/** New session (or, with `exp`, the same session with its activity time refreshed). */
export async function createSession(pv: number, exp?: number): Promise<{ token: string; maxAge: number }> {
  const { sessionSecret, sessionHours } = authConfig();
  const now = nowSec();
  const payload: Session = { pv, exp: exp ?? now + Math.round(sessionHours * 3600), act: now };
  const body = b64url(new TextEncoder().encode(JSON.stringify(payload)));
  return { token: `${body}.${await hmac(sessionSecret, body)}`, maxAge: Math.max(0, payload.exp - now) };
}

function readCookie(header: string | null, name: string): string | null {
  if (!header) return null;
  for (const part of header.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return v.join('=');
  }
  return null;
}

/** The session on this request if it is signed, unexpired, recently active and for the current password. */
export async function readSession(req: Request): Promise<Session | null> {
  const { sessionSecret, idleMinutes } = authConfig();
  if (sessionSecret.length < 32) return null;
  const token = readCookie(req.headers.get('cookie'), COOKIE);
  if (!token) return null;
  const [body, sig] = token.split('.');
  if (!body || !sig || !timingSafeEqual(sig, await hmac(sessionSecret, body))) return null;
  try {
    const s = JSON.parse(new TextDecoder().decode(fromB64url(body))) as Session;
    const now = nowSec();
    if (!(s.exp > now)) return null;
    if (!(now - s.act <= idleMinutes * 60 + IDLE_GRACE_SEC)) return null;
    return s.pv === (await passwordVersion()) ? s : null;
  } catch {
    return null;
  }
}

export async function hasValidSession(req: Request): Promise<boolean> {
  return (await readSession(req)) !== null;
}

const secure = (req: Request) => new URL(req.url).protocol === 'https:';

export function sessionCookie(req: Request, token: string, maxAge: number): string {
  return `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure(req) ? '; Secure' : ''}`;
}

export function clearSessionCookie(req: Request): string {
  return `${COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${secure(req) ? '; Secure' : ''}`;
}
