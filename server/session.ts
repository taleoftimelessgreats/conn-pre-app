import { authConfig, KEYS } from './config.js';
import { b64url, fromB64url, hmac, timingSafeEqual } from './crypto.js';
import { getStore } from './store.js';

/**
 * Session = signed cookie: base64url(JSON payload) + "." + HMAC-SHA256 signature.
 * The payload carries the password version it was issued under, so changing or
 * resetting the password signs everyone else out.
 */

export const COOKIE = 'cx_session';

interface Payload {
  pv: number;
  exp: number;
}

export async function passwordVersion(): Promise<number> {
  return Number((await getStore().get(KEYS.version)) ?? 0);
}

export async function createSession(pv: number): Promise<{ token: string; maxAge: number }> {
  const { sessionSecret, sessionHours } = authConfig();
  const maxAge = Math.round(sessionHours * 3600);
  const payload: Payload = { pv, exp: Math.floor(Date.now() / 1000) + maxAge };
  const body = b64url(new TextEncoder().encode(JSON.stringify(payload)));
  return { token: `${body}.${await hmac(sessionSecret, body)}`, maxAge };
}

function readCookie(header: string | null, name: string): string | null {
  if (!header) return null;
  for (const part of header.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return v.join('=');
  }
  return null;
}

/** True when the request carries a valid, unexpired session for the current password. */
export async function hasValidSession(req: Request): Promise<boolean> {
  const { sessionSecret } = authConfig();
  if (sessionSecret.length < 32) return false;
  const token = readCookie(req.headers.get('cookie'), COOKIE);
  if (!token) return false;
  const [body, sig] = token.split('.');
  if (!body || !sig || !timingSafeEqual(sig, await hmac(sessionSecret, body))) return false;
  try {
    const p = JSON.parse(new TextDecoder().decode(fromB64url(body))) as Payload;
    if (!(p.exp > Date.now() / 1000)) return false;
    return p.pv === (await passwordVersion());
  } catch {
    return false;
  }
}

const secure = (req: Request) => new URL(req.url).protocol === 'https:';

export function sessionCookie(req: Request, token: string, maxAge: number): string {
  return `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure(req) ? '; Secure' : ''}`;
}

export function clearSessionCookie(req: Request): string {
  return `${COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${secure(req) ? '; Secure' : ''}`;
}
