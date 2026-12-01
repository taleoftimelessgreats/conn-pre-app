import { AnimatePresence, motion, type Variants } from 'framer-motion';
import { createContext, useContext, useState, type CSSProperties, type ReactNode } from 'react';
import { CAMERA_EASE } from './Camera';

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
}

export const NO_PAN: PanDir = { x: 0, y: 0 };
export const PAN_T = { duration: 1.2, ease: CAMERA_EASE as unknown as [number, number, number, number] };

const moving = (d: PanDir) => d.x !== 0 || d.y !== 0;

/** Full-frame pan for whole layers (outgoing and incoming stay edge to edge). */
export const panVariants: Variants = {
  enter: (d: PanDir) => (moving(d) ? { x: d.x * 1920, y: d.y * 1080, opacity: 1 } : { x: 0, y: 0, opacity: 0 }),
  center: (d: PanDir) => ({ x: 0, y: 0, opacity: 1, transition: moving(d) ? PAN_T : { duration: 0.45, delay: 0.1 } }),
  exit: (d: PanDir) =>
    moving(d) ? { x: -d.x * 1920, y: -d.y * 1080, opacity: 1, transition: PAN_T } : { opacity: 0, transition: { duration: 0.3 } },
};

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
    transition: moving(d) ? PAN_T : { duration: 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] },
  }),
  exit: (d: PanDir) =>
    moving(d) ? { x: -d.x * 1920, y: -d.y * 1080, opacity: 1, transition: PAN_T } : { opacity: 0, transition: { duration: 0.25 } },
};

/**
 * Per-beat content inside a scene layer. It rides the camera when the camera
 * travels between beats and crossfades when it doesn't. Absolutely positioned
 * (full canvas), so old and new content can overlap without a "wait" mode.
 */
export function BeatPanel({ show, id, children, style }: { show: boolean; id?: string; children: ReactNode; style?: CSSProperties }) {
  const d = usePanDir();
  return (
    <AnimatePresence custom={d}>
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
