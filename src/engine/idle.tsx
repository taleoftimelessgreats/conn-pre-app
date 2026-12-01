import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { endSession, loginUrl, sessionInfo, SIGNED_OUT_KEY, type SignOutReason } from './account';

/**
 * Automatic sign-out after a period of inactivity (15 minutes by default, set on
 * the server with IDLE_MINUTES).
 *
 *  - Activity = keys (including clicker PgDn/PgUp), clicks, touch, wheel, mouse movement.
 *  - While the presenter is active, the app checks in with the server at most once a
 *    minute (POST /api/heartbeat), which keeps the session alive there. The server
 *    refuses a session that has gone quiet, so an abandoned tab cannot be reused.
 *  - One minute before the limit, a notice offers "Stay signed in".
 *  - Open tabs share their last activity, so a forgotten second tab does not sign
 *    out the one being presented from, and a sign-out in one tab closes the others.
 *  - Only runs when the app is served with sign-in on (not in the offline file).
 */

const ACTIVITY_KEY = 'connectoi-last-activity';
const CHECK_IN_EVERY_MS = 60_000;
const EVENTS = ['keydown', 'pointerdown', 'wheel', 'touchstart', 'mousemove'] as const;

const readShared = () => {
  try {
    return Number(localStorage.getItem(ACTIVITY_KEY)) || 0;
  } catch {
    return 0;
  }
};
const writeShared = (t: number) => {
  try {
    localStorage.setItem(ACTIVITY_KEY, String(t));
  } catch {
    /* storage blocked: this tab still tracks its own activity */
  }
};

export function IdleGuard() {
  const [idleMs, setIdleMs] = useState<number | null>(null); // null = sign-in not active here
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const markActive = useRef<() => void>(() => {});

  // is sign-in on, and what is the limit?
  useEffect(() => {
    sessionInfo().then((s) => {
      if (s?.authenticated) setIdleMs((s.idleSeconds || 900) * 1000);
    });
  }, []);

  useEffect(() => {
    if (!idleMs) return;
    let last = Date.now();
    let lastShared = 0;
    let lastCheckIn = 0;
    let warning = false;
    let ended = false;
    const warnMs = Math.min(60_000, idleMs / 4);

    const finish = (reason: SignOutReason) => {
      if (ended) return;
      ended = true;
      void endSession(reason);
    };

    const checkIn = () => {
      lastCheckIn = Date.now();
      fetch('/api/heartbeat', { method: 'POST', credentials: 'same-origin' })
        .then((r) => {
          if (r.status === 401) finish('expired');
        })
        .catch(() => {
          /* offline for a moment: the next check-in will retry */
        });
    };

    const onActivity = () => {
      const now = Date.now();
      last = now;
      if (now - lastShared > 5_000) {
        lastShared = now;
        writeShared(now);
      }
      if (now - lastCheckIn > CHECK_IN_EVERY_MS) checkIn();
      if (warning) {
        warning = false;
        setSecondsLeft(null);
      }
    };
    markActive.current = onActivity;

    const tick = () => {
      const idle = Date.now() - Math.max(last, readShared());
      const left = idleMs - idle;
      if (left <= 0) return finish('idle');
      if (left <= warnMs) {
        warning = true;
        setSecondsLeft(Math.ceil(left / 1000));
      } else if (warning) {
        warning = false; // another tab was active
        setSecondsLeft(null);
      }
    };

    // another tab signed out: follow it
    const onStorage = (e: StorageEvent) => {
      if (e.key !== SIGNED_OUT_KEY || !e.newValue || ended) return;
      ended = true;
      const reason = e.newValue.split(':')[1] as SignOutReason | '';
      location.replace(loginUrl(reason || undefined));
    };

    onActivity(); // opening the app counts as activity
    for (const ev of EVENTS) window.addEventListener(ev, onActivity, { capture: true, passive: true });
    window.addEventListener('storage', onStorage);
    const id = window.setInterval(tick, 1000);
    return () => {
      for (const ev of EVENTS) window.removeEventListener(ev, onActivity, { capture: true });
      window.removeEventListener('storage', onStorage);
      window.clearInterval(id);
    };
  }, [idleMs]);

  const mins = Math.floor((secondsLeft ?? 0) / 60);
  const secs = String((secondsLeft ?? 0) % 60).padStart(2, '0');

  return (
    <AnimatePresence>
      {secondsLeft !== null && (
        <div key="idle" style={{ position: 'fixed', left: 0, right: 0, bottom: 28, display: 'flex', justifyContent: 'center', zIndex: 90, pointerEvents: 'none' }}>
          <motion.div
            className="idle-card"
            role="alertdialog"
            aria-live="assertive"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.3 }}
          >
            <span>
              Still there? Signing out in{' '}
              <b className="tnum">
                {mins}:{secs}
              </b>{' '}
              for inactivity.
            </span>
            <button className="idle-stay" onClick={() => markActive.current()} onMouseDown={(e) => e.preventDefault()}>
              Stay signed in
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
