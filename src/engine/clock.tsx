import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

/**
 * The beat clock. Every time the presenter lands on a beat (or replays), t0 resets.
 * Anything time-based (typing, counters, row inserts, status cycles) derives its
 * state from "seconds since this beat started". Two components that read the same
 * schedule stay in sync without talking to each other: the phone's typing and the
 * live payload card in Scene 9, the status pipeline and the table cell in Scene 13.
 */
interface Clock {
  t0: number;
  key: string;
}

const ClockContext = createContext<Clock>({ t0: 0, key: 'init' });

export function ClockProvider({ clockKey, children }: { clockKey: string; children: ReactNode }) {
  // t0 is captured once per key, during render, so every child sees the same origin.
  const value = useMemo<Clock>(() => ({ t0: performance.now(), key: clockKey }), [clockKey]);
  return <ClockContext.Provider value={value}>{children}</ClockContext.Provider>;
}

export function useClock(): Clock {
  return useContext(ClockContext);
}

const now = (t0: number) => (performance.now() - t0) / 1000;

/** Seconds since the beat started, re-rendering at `fps` until `stopAfter` seconds. */
export function useBeatTime(fps = 30, stopAfter = 60): number {
  const { t0 } = useClock();
  const [t, setT] = useState(() => now(t0));
  useEffect(() => {
    let raf = 0;
    let last = -1;
    setT(now(t0));
    const loop = () => {
      const s = now(t0);
      const q = Math.floor(s * fps);
      if (q !== last) {
        last = q;
        setT(s);
      }
      if (s < stopAfter) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [t0, fps, stopAfter]);
  return t;
}

/** True once `sec` seconds have passed in the current beat. */
export function useAt(sec: number | undefined): boolean {
  const { t0 } = useClock();
  const [hit, setHit] = useState(() => sec !== undefined && now(t0) >= sec);
  useEffect(() => {
    if (sec === undefined) {
      setHit(false);
      return;
    }
    const remaining = sec - now(t0);
    if (remaining <= 0) {
      setHit(true);
      return;
    }
    setHit(false);
    const id = window.setTimeout(() => setHit(true), remaining * 1000);
    return () => window.clearTimeout(id);
  }, [t0, sec]);
  return hit;
}

/** Index of the last cue whose time has passed (-1 before the first). */
export function useCue(times: number[]): number {
  const { t0 } = useClock();
  const key = times.join(',');
  const compute = () => {
    const s = now(t0);
    let idx = -1;
    times.forEach((t, i) => {
      if (s >= t) idx = i;
    });
    return idx;
  };
  const [idx, setIdx] = useState(compute);
  useEffect(() => {
    setIdx(compute());
    const ids = times.map((t, i) =>
      window.setTimeout(() => setIdx((cur) => Math.max(cur, i)), Math.max(0, (t - now(t0)) * 1000)),
    );
    return () => ids.forEach((id) => window.clearTimeout(id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t0, key]);
  return idx;
}

/** Typewriter: the visible prefix of `text`, starting at `start` seconds, `cps` chars/sec. */
export function useTyped(text: string, start: number, cps = 16): { value: string; done: boolean; active: boolean } {
  const { t0 } = useClock();
  const calc = () => {
    const s = now(t0) - start;
    const n = s <= 0 ? 0 : Math.min(text.length, Math.floor(s * cps));
    return n;
  };
  const [n, setN] = useState(calc);
  const ref = useRef(n);
  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const v = calc();
      if (v !== ref.current) {
        ref.current = v;
        setN(v);
      }
      if (v < text.length) raf = requestAnimationFrame(loop);
    };
    ref.current = calc();
    setN(ref.current);
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t0, text, start, cps]);
  const s = now(t0) - start;
  return { value: text.slice(0, n), done: n >= text.length, active: s > 0 && n < text.length };
}

const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);

/** Counts from `from` to `to` over `duration` seconds, starting at `start`. */
export function useCountUp(to: number, start = 0, duration = 2, from = 0): number {
  const { t0 } = useClock();
  const calc = () => {
    const p = Math.min(1, Math.max(0, (now(t0) - start) / duration));
    return from + (to - from) * easeOutCubic(p);
  };
  const [v, setV] = useState(calc);
  useEffect(() => {
    let raf = 0;
    const loop = () => {
      setV(calc());
      if (now(t0) < start + duration) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t0, to, start, duration, from]);
  return v;
}

export interface TypingField {
  key: string;
  text: string;
  /** extra pause after this field finishes */
  pause?: number;
  /** instant fields (select chips) take this long instead of typing */
  tapDuration?: number;
}

export interface TypingSlot {
  key: string;
  text: string;
  start: number;
  end: number;
  instant: boolean;
}

/** Lays fields out on a shared timeline so several components can type them in sync. */
export function scheduleTyping(fields: TypingField[], startAt: number, cps: number, gap = 0.35): TypingSlot[] {
  let t = startAt;
  return fields.map((f) => {
    const instant = f.tapDuration !== undefined;
    const dur = instant ? f.tapDuration! : f.text.length / cps;
    const slot = { key: f.key, text: f.text, start: t, end: t + dur, instant };
    t += dur + gap + (f.pause ?? 0);
    return slot;
  });
}
