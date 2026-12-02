import { AnimatePresence, motion } from 'framer-motion';
import type { CSSProperties, ReactNode } from 'react';
import { useAt } from '../engine/clock';
import { WorldPin } from '../engine/Camera';
import { Box, EASE } from './kit';

/**
 * Story building blocks shared by the camera-driven modules (Pharmacovigilance,
 * Medical Coding): screen-space cards, timed reveals, and labels pinned in the world.
 */

/** Screen-space card, right-hand column by default. */
export function Panel({ x = 1180, y = 230, w = 644, h, children, style }: { x?: number; y?: number; w?: number; h?: number; children: ReactNode; style?: CSSProperties }) {
  return (
    <Box x={x} y={y} w={w} h={h} className="card" style={{ padding: '30px 34px', ...style }}>
      {children}
    </Box>
  );
}

/** Fades content in at `t` seconds (clock-synced). */
export function In({ t = 0, children, dy = 18, style }: { t?: number; children: ReactNode; dy?: number; style?: CSSProperties }) {
  const on = useAt(t);
  return (
    <motion.div initial={{ opacity: 0, y: dy }} animate={on ? { opacity: 1, y: 0 } : { opacity: 0, y: dy }} transition={{ duration: 0.6, ease: EASE }} style={style}>
      {children}
    </motion.div>
  );
}

/** A speech bubble pinned above someone in the world. It keeps its size at any zoom. */
export function Say({
  x,
  y,
  at = 0,
  ax = 0.5,
  width,
  tone = 'var(--surface-3)',
  ink = 'var(--ink)',
  children,
}: {
  x: number;
  y: number;
  at?: number;
  ax?: number;
  width?: number;
  tone?: string;
  ink?: string;
  children: ReactNode;
}) {
  const on = useAt(at);
  return (
    <WorldPin x={x} y={y} ax={ax} ay={1} width={width}>
      <AnimatePresence>
        {on && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: EASE }}
            style={{
              position: 'relative',
              background: tone,
              color: ink,
              borderRadius: 20,
              padding: '14px 20px',
              fontSize: 26,
              fontWeight: 650,
              lineHeight: 1.3,
              boxShadow: 'var(--shadow-world)',
              transformOrigin: `${ax * 100}% 100%`,
            }}
          >
            {children}
            <span
              style={{
                position: 'absolute',
                bottom: -9,
                left: `calc(${ax * 100}% - 10px)`,
                width: 20,
                height: 20,
                background: tone,
                transform: 'rotate(45deg)',
                borderRadius: 3,
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </WorldPin>
  );
}

/** A small label pinned in the world (constant on-screen size). */
export function Tag({
  x,
  y,
  at = 0,
  ax = 0.5,
  ay = 1,
  tone = 'green',
  size = 20,
  children,
}: {
  x: number;
  y: number;
  at?: number;
  ax?: number;
  ay?: number;
  tone?: 'green' | 'red' | 'amber' | 'blue' | '';
  size?: number;
  children: ReactNode;
}) {
  const on = useAt(at);
  return (
    <WorldPin x={x} y={y} ax={ax} ay={ay}>
      <motion.span
        className={`chip ${tone}`}
        initial={{ opacity: 0, scale: 0.85 }}
        animate={on ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.85 }}
        transition={{ duration: 0.45, ease: EASE }}
        style={{ fontSize: size, fontWeight: 650, background: tone ? undefined : 'var(--bg)', display: 'inline-flex' }}
      >
        {children}
      </motion.span>
    </WorldPin>
  );
}

/** "key   value" record line. It appears whole (no typewriter), at `t` seconds. */
export function RecordLine({ k, v, t, kw = 230, size = 27, tone }: { k: string; v: string; t: number; kw?: number; size?: number; tone?: string }) {
  const on = useAt(t);
  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: on ? 1 : 0, x: on ? 0 : -12 }}
      transition={{ duration: 0.4, ease: EASE }}
      className="mono"
      style={{ fontSize: size, lineHeight: 1.7, display: 'flex' }}
    >
      <span style={{ color: 'var(--ink-3)', width: kw, flex: 'none' }}>{k}</span>
      <span style={{ color: tone ?? 'var(--ink)' }}>{v}</span>
    </motion.div>
  );
}

/** Numbered step row (a short process, one step per cue). */
export function Step({ n, title, detail, t, tone = 'var(--green)' }: { n: number; title: string; detail: string; t: number; tone?: string }) {
  return (
    <In t={t}>
      <div style={{ display: 'flex', gap: 18, alignItems: 'flex-start', padding: '14px 0' }}>
        <span
          className="mono"
          style={{ width: 44, height: 44, borderRadius: 22, border: `3px solid ${tone}`, color: tone, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 700, flex: 'none' }}
        >
          {n}
        </span>
        <div>
          <div style={{ fontSize: 30, fontWeight: 720, lineHeight: 1.15 }}>{title}</div>
          <div className="mono" style={{ fontSize: 20, color: 'var(--ink-2)', marginTop: 4 }}>
            {detail}
          </div>
        </div>
      </div>
    </In>
  );
}

/** Quadratic Bézier sampled into keyframes, for things that fly across the world. */
export function arc(from: { x: number; y: number }, ctrl: { x: number; y: number }, to: { x: number; y: number }, n = 14) {
  const xs: number[] = [];
  const ys: number[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    xs.push((1 - t) * (1 - t) * from.x + 2 * (1 - t) * t * ctrl.x + t * t * to.x);
    ys.push((1 - t) * (1 - t) * from.y + 2 * (1 - t) * t * ctrl.y + t * t * to.y);
  }
  return { xs, ys, d: `M${from.x} ${from.y} Q${ctrl.x} ${ctrl.y} ${to.x} ${to.y}` };
}

/** A column of titled cards that land one after another (green rule on the left). */
export function CardStack({ items, x = 1100, y = 230, w = 724, t0 = 0.7, step = 0.4 }: { items: { k: string; v: string }[]; x?: number; y?: number; w?: number; t0?: number; step?: number }) {
  return (
    <Box x={x} y={y} w={w} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {items.map((h, i) => (
        <In key={h.k} t={t0 + i * step}>
          <div className="card" style={{ padding: '20px 26px', borderLeft: '5px solid var(--green)' }}>
            <div style={{ fontSize: 30, fontWeight: 750 }}>{h.k}</div>
            <div style={{ fontSize: 21, color: 'var(--ink-2)', marginTop: 6, lineHeight: 1.4 }}>{h.v}</div>
          </div>
        </In>
      ))}
    </Box>
  );
}
