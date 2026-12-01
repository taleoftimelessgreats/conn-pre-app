/**
 * Dynamic verification codes, derived from the current minute in India Standard
 * Time (Asia/Kolkata). IST is UTC+05:30 all year with no daylight saving, so a
 * fixed offset is exact and needs no timezone database (works in Node and Edge).
 *
 *   login            HHmmDDMM   23:20 on 01-12-2026 → 23200112
 *   change / reset   DDMMHHmm   23:20 on 01-12-2026 → 01122320
 *
 * A code is valid only during its own minute; the next minute it is expired.
 */

const IST_OFFSET_MIN = 5 * 60 + 30;

const pad = (n: number) => String(n).padStart(2, '0');

export function istParts(now: number = Date.now()) {
  const d = new Date(now + IST_OFFSET_MIN * 60_000);
  return { HH: pad(d.getUTCHours()), mm: pad(d.getUTCMinutes()), DD: pad(d.getUTCDate()), MM: pad(d.getUTCMonth() + 1) };
}

/** Code for signing in: HHmmDDMM. */
export function loginCode(now?: number): string {
  const t = istParts(now);
  return t.HH + t.mm + t.DD + t.MM;
}

/** Code for changing or resetting the password: DDMMHHmm. */
export function passwordCode(now?: number): string {
  const t = istParts(now);
  return t.DD + t.MM + t.HH + t.mm;
}
