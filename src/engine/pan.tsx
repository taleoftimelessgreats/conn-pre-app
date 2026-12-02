import { AnimatePresence, motion, type Variants } from 'framer-motion';
import { createContext, useContext, useState, type CSSProperties, type ReactNode } from 'react';
import { CAMERA_DUR, CAMERA_EASE, lastShot, type Shot } from './Camera';

/**
 * Scene-to-scene continuity. When the story moves on, screen-space content travels
 * as if it were painted on the same canvas the camera is panning across: outgoing
 * content slides off one side while incoming content slides in from the other,
 * in the direction the camera moves. Beat changes and replays crossfade instead.
 */

/** Direction the camera moved: x = +1 means it panned right (content leaves to the left). */
export interface PanDir {
  x: number;
  y: number;
  /** seconds the camera move takes, so overlays travel in step with it (default PAN_T) */
  dur?: number;
  /** seconds before the camera starts moving */
  delay?: number;
}

export const NO_PAN: PanDir = { x: 0, y: 0 };
export const PAN_T = { duration: 1.2, ease: CAMERA_EASE as unknown as [number, number, number, number] };

const moving = (d: PanDir) => d.x !== 0 || d.y !== 0;
const panT = (d: PanDir) => ({ ...PAN_T, duration: d.dur ?? PAN_T.duration, delay: d.delay ?? 0 });

/** Full-frame pan for whole layers (outgoing and incoming stay edge to edge). */
export const panVariants: Variants = {
  enter: (d: PanDir) => (moving(d) ? { x: d.x * 1920, y: d.y * 1080, opacity: 1 } : { x: 0, y: 0, opacity: 0 }),
  center: (d: PanDir) => ({ x: 0, y: 0, opacity: 1, transition: moving(d) ? panT(d) : { duration: 0.45, delay: 0.1 } }),
  exit: (d: PanDir) =>
    moving(d) ? { x: -d.x * 1920, y: -d.y * 1080, opacity: 1, transition: panT(d) } : { opacity: 0, transition: { duration: 0.3 } },
};

/**
 * Which way overlays should travel when the camera moves: with the camera on a
 * pan (same start and duration, so they settle together), crossfade on a
 * push-in / pull-back or a small nudge. Pass it to usePan with the shot list.
 */
export function cameraPan(prev: Shot[], next: Shot[]): PanDir {
  const a = lastShot(prev);
  const b = lastShot(next);
  const zMin = Math.min(a.z, b.z);
  if (Math.max(a.z, b.z) / zMin > 1.8) return NO_PAN;
  const dx = (b.cx - a.cx) * zMin;
  const dy = (b.cy - a.cy) * zMin;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 320) return NO_PAN;
  const timing = { dur: next[0].dur ?? CAMERA_DUR, delay: next[0].at ?? 0 };
  return Math.abs(dx) >= Math.abs(dy) ? { x: Math.sign(dx), y: 0, ...timing } : { x: 0, y: Math.sign(dy), ...timing };
}

/**
 * Remembers the previous value of something that defines "where we are" and
 * reports which way we just moved. `key` changes on every navigation.
 */
export function usePan<T>(key: string, value: T, diff: (prev: T, next: T) => PanDir): PanDir {
  const [s, set] = useState<{ key: string; value: T; dir: PanDir }>({ key, value, dir: NO_PAN });
  if (s.key !== key) {
    const dir = diff(s.value, value);
    set({ key, value, dir });
    return dir;
  }
  return s.dir;
}

export const PanContext = createContext<PanDir>(NO_PAN);
export const usePanDir = () => useContext(PanContext);

const beatVariants: Variants = {
  enter: (d: PanDir) => (moving(d) ? { x: d.x * 1920, y: d.y * 1080, opacity: 1 } : { x: 0, y: 18, opacity: 0 }),
  center: (d: PanDir) => ({
    x: 0,
    y: 0,
    opacity: 1,
    transition: moving(d) ? panT(d) : { duration: 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] },
  }),
  exit: (d: PanDir) =>
    moving(d) ? { x: -d.x * 1920, y: -d.y * 1080, opacity: 1, transition: panT(d) } : { opacity: 0, transition: { duration: 0.25 } },
};

/**
 * Per-beat content inside a scene layer. It rides the camera when the camera
 * travels between beats and crossfades when it doesn't. Absolutely positioned
 * (full canvas), so old and new content can overlap without a "wait" mode.
 * When the whole scene layer arrives, the panel rides in with it rather than
 * making its own entrance (which would double the travel).
 */
export function BeatPanel({ show, id, children, style }: { show: boolean; id?: string; children: ReactNode; style?: CSSProperties }) {
  const d = usePanDir();
  return (
    <AnimatePresence custom={d} initial={false}>
      {show && (
        <motion.div
          key={id ?? 'panel'}
          custom={d}
          variants={beatVariants}
          initial="enter"
          animate="center"
          exit="exit"
          style={{ position: 'absolute', inset: 0, pointerEvents: 'none', ...style }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
