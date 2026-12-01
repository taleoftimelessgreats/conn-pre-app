import { motion } from 'framer-motion';
import { useEffect, useState, type FormEvent } from 'react';
import { IconClose } from './chromeIcons';

/**
 * Account actions for the signed-in presenter (change password, sign out). They
 * only appear when the app is served by the Connectoi server with sign-in on; the
 * offline single-file copy (file://) has no server, so nothing is shown there.
 */
export function useAccount(): boolean {
  const [available, setAvailable] = useState(false);
  useEffect(() => {
    if (!location.protocol.startsWith('http')) return;
    let alive = true;
    fetch('/api/session', { credentials: 'same-origin' })
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { authenticated?: boolean } | null) => alive && setAvailable(!!j?.authenticated))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  return available;
}

export async function signOut() {
  try {
    await fetch('/api/logout', { method: 'POST', credentials: 'same-origin' });
  } finally {
    location.replace('/login.html');
  }
}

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
