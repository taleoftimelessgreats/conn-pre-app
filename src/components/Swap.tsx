import { AnimatePresence, motion } from 'framer-motion';
import type { CSSProperties, ReactNode } from 'react';

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Crossfades content when `k` changes. Old and new copies are stacked in one
 * CSS-grid cell, so they overlap without absolute positioning or layout
 * measurement. This is deliberately not AnimatePresence mode="wait"/"popLayout":
 * those can stall when a presenter clicks faster than the exit animation
 * (double-tapped clicker), leaving the previous beat stuck on screen.
 */
export function Swap({
  k,
  children,
  inline = true,
  dy = 14,
  duration = 0.45,
  style,
  initial = false,
}: {
  k: string | number;
  children: ReactNode;
  inline?: boolean;
  dy?: number;
  duration?: number;
  style?: CSSProperties;
  initial?: boolean;
}) {
  return (
    <span style={{ display: inline ? 'inline-grid' : 'grid', ...style }}>
      <AnimatePresence initial={initial}>
        <motion.span
          key={k}
          initial={{ opacity: 0, y: dy }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -dy, transition: { duration: duration * 0.6 } }}
          transition={{ duration, ease: EASE }}
          style={{ gridArea: '1 / 1', display: inline ? 'inline-block' : 'block', minWidth: 0 }}
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
