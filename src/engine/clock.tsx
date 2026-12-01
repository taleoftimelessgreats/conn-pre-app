import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

/**
 * The beat clock. Every time the presenter lands on a beat (or replays), t0 resets.
 * Anything time-based (typing, counters, row inserts, status cycles) derives its
 * state from "seconds since this beat started". Two components that read the same
 * schedule stay in sync without talking to each other: the phone's form and the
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

/**
 * Text that appears whole at `start` seconds into the beat. There is deliberately
 * no typewriter effect anywhere: presenters asked for content to land instantly so
 * the explanation never waits on an animation.
 */
export function useReveal(text: string, start: number): { value: string; shown: boolean } {
  const shown = useAt(start);
  return { value: shown ? text : '', shown };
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

export interface FieldSlot {
  key: string;
  text: string;
  /** when the field fills in */
  at: number;
}

/**
 * Lays form fields out on a shared timeline (a quick stagger, no typing) so several
 * components can fill the same fields in sync, e.g. the phone and the payload card.
 */
export function scheduleFields(fields: { key: string; text: string }[], startAt: number, step = 0.3): FieldSlot[] {
  return fields.map((f, i) => ({ key: f.key, text: f.text, at: startAt + i * step }));
}
