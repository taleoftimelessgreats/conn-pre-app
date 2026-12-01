import { motion } from 'framer-motion';
import { useEffect, useState, type FormEvent } from 'react';
import { IconClose } from './chromeIcons';

export interface SessionInfo {
  authenticated: boolean;
  idleSeconds: number;
}

let sessionRequest: Promise<SessionInfo | null> | null = null;

/**
 * Whether sign-in is on and this browser is signed in, plus the inactivity limit.
 * One request per page load, shared by every caller. Null in the offline
 * single-file copy (file://), which has no server.
 */
export function sessionInfo(): Promise<SessionInfo | null> {
  if (!location.protocol.startsWith('http')) return Promise.resolve(null);
  sessionRequest ??= fetch('/api/session', { credentials: 'same-origin' })
    .then((r) => (r.ok ? (r.json() as Promise<SessionInfo>) : null))
    .catch(() => null);
  return sessionRequest;
}

/** True when the account actions (change password, sign out) should be shown. */
export function useAccount(): boolean {
  const [available, setAvailable] = useState(false);
  useEffect(() => {
    let alive = true;
    sessionInfo().then((s) => alive && setAvailable(!!s?.authenticated));
    return () => {
      alive = false;
    };
  }, []);
  return available;
}

/** Other open tabs watch this key and follow a sign-out. */
export const SIGNED_OUT_KEY = 'connectoi-signed-out';

export type SignOutReason = 'idle' | 'expired';

/** Sign-in page URL; keeps the #/scene/beat so signing back in returns to the same slide. */
export const loginUrl = (reason?: SignOutReason) => `/login.html${reason ? `?reason=${reason}` : ''}${location.hash}`;

/** Ends the session on the server, tells other tabs, and goes to the sign-in page. */
export async function endSession(reason?: SignOutReason) {
  try {
    localStorage.setItem(SIGNED_OUT_KEY, `${Date.now()}:${reason ?? ''}`);
  } catch {
    /* storage blocked: other tabs find out on their next check-in */
  }
  try {
    await fetch('/api/logout', { method: 'POST', credentials: 'same-origin' });
  } finally {
    location.replace(loginUrl(reason));
  }
}

/** The "Sign out" button. */
export const signOut = () => endSession();

/** True when a keyboard event comes from a text field (so slide shortcuts stay out of the way). */
export const typingIn = (e: KeyboardEvent) => {
  const t = e.target as HTMLElement | null;
  return !!t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
};

export function ChangePasswordOverlay({ onClose }: { onClose: () => void }) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ text: string; ok?: boolean } | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      e.stopPropagation();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!current || !next || code.length !== 8) return setMsg({ text: 'Fill in every field.' });
    if (next !== confirm) return setMsg({ text: 'The two new passwords do not match.' });
    setBusy(true);
    setMsg(null);
    try {
      const r = await fetch('/api/change-password', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ currentPassword: current, newPassword: next, code }),
      });
      const j = (await r.json().catch(() => ({}))) as { message?: string };
      if (r.ok) {
        setMsg({ text: 'Password changed. Other devices are now signed out.', ok: true });
        setCurrent('');
        setNext('');
        setConfirm('');
        setCode('');
        window.setTimeout(onClose, 1800);
      } else {
        setCode('');
        setMsg({ text: j.message ?? 'Could not change the password. Try again.' });
      }
    } catch {
      setMsg({ text: 'Could not reach the server. Check the connection and try again.' });
    } finally {
      setBusy(false);
    }
  }

  const field = (label: string, value: string, set: (v: string) => void, props: Record<string, unknown> = {}) => (
    <label className="acct-field">
      <span>{label}</span>
      <input value={value} onChange={(e) => set(e.target.value)} {...props} />
    </label>
  );

  return (
    <motion.div className="overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <form className="card acct-card" onClick={(e) => e.stopPropagation()} onSubmit={submit} noValidate>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div className="label green" style={{ fontSize: 13 }}>
              Account
            </div>
            <h2 style={{ margin: '6px 0 0', fontSize: 30 }}>Change password</h2>
          </div>
          <button type="button" className="ctl" onClick={onClose} aria-label="Close">
            <IconClose />
          </button>
        </div>
        {field('Current password', current, setCurrent, { type: 'password', autoComplete: 'current-password', autoFocus: true })}
        {field('New password', next, setNext, { type: 'password', autoComplete: 'new-password', minLength: 10 })}
        {field('Confirm new password', confirm, setConfirm, { type: 'password', autoComplete: 'new-password', minLength: 10 })}
        {field('Verification code', code, (v) => setCode(v.replace(/\D/g, '').slice(0, 8)), {
          inputMode: 'numeric',
          autoComplete: 'one-time-code',
          placeholder: '8 digits',
          className: 'acct-code',
        })}
        <button type="submit" className="acct-submit" disabled={busy}>
          {busy ? 'Saving…' : 'Change password'}
        </button>
        {msg && (
          <div className={`acct-msg${msg.ok ? ' ok' : ''}`} role="alert">
            {msg.text}
          </div>
        )}
      </form>
    </motion.div>
  );
}
