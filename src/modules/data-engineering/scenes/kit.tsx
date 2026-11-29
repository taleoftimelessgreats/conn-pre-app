import { AnimatePresence, motion } from 'framer-motion';
import type { CSSProperties, ReactNode } from 'react';
import { useAt, useCountUp } from '../../../engine/clock';

export const EASE = [0.16, 1, 0.3, 1] as const;

/** Absolutely-positioned box in canvas pixels. */
export function Box({ x, y, w, h, children, style, className }: { x: number; y: number; w?: number; h?: number; children?: ReactNode; style?: CSSProperties; className?: string }) {
  return (
    <div className={`abs ${className ?? ''}`} style={{ left: x, top: y, width: w, height: h, ...style }}>
      {children}
    </div>
  );
}

/** Renders children once `t` seconds of the beat have passed. Clock-synced (not mount-synced). */
export function At({ t, children }: { t: number; children: ReactNode }) {
  const on = useAt(t);
  return <AnimatePresence>{on && children}</AnimatePresence>;
}

/** Fade-and-rise in at `t` seconds into the beat. */
export function Reveal({
  t = 0,
  children,
  dy = 24,
  dx = 0,
  style,
  className,
  duration = 0.7,
}: {
  t?: number;
  children: ReactNode;
  dy?: number;
  dx?: number;
  style?: CSSProperties;
  className?: string;
  duration?: number;
}) {
  const on = useAt(t);
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: dy, x: dx }}
      animate={on ? { opacity: 1, y: 0, x: 0 } : { opacity: 0, y: dy, x: dx }}
      transition={{ duration, ease: EASE }}
      style={style}
    >
      {children}
    </motion.div>
  );
}

export function Count({ to, start = 0, duration = 1.6, from = 0, format = (n: number) => Math.round(n).toLocaleString('en-IN') }: { to: number; start?: number; duration?: number; from?: number; format?: (n: number) => string }) {
  const v = useCountUp(to, start, duration, from);
  return <span className="tnum">{format(v)}</span>;
}

/** Stat tile per the dataviz contract: sentence-case label, sans value in text ink, status chip with icon + words. */
export function StatTile({ label, value, chip, width, t = 0 }: { label: string; value: ReactNode; chip?: ReactNode; width: number; t?: number }) {
  return (
    <Reveal t={t} style={{ width }}>
      <div className="card" style={{ padding: '26px 30px 28px', height: '100%' }}>
        <div style={{ fontSize: 24, color: 'var(--ink-2)', fontWeight: 550 }}>{label}</div>
        <div style={{ fontSize: 100, fontWeight: 650, letterSpacing: '-0.04em', lineHeight: 1.05, margin: '10px 0 16px', color: 'var(--ink)' }}>{value}</div>
        {chip}
      </div>
    </Reveal>
  );
}

export function Bubble({ children, tone = 'var(--surface-3)', ink = 'var(--ink)', tail = 'left', style }: { children: ReactNode; tone?: string; ink?: string; tail?: 'left' | 'right' | 'none'; style?: CSSProperties }) {
  return (
    <div style={{ position: 'relative', background: tone, color: ink, borderRadius: 22, padding: '16px 22px', fontWeight: 650, ...style }}>
      {children}
      {tail !== 'none' && (
        <span
          style={{
            position: 'absolute',
            bottom: -10,
            left: tail === 'left' ? 26 : undefined,
            right: tail === 'right' ? 26 : undefined,
            width: 22,
            height: 22,
            background: tone,
            transform: 'rotate(45deg)',
            borderRadius: 4,
          }}
        />
      )}
    </div>
  );
}

export function fmtClock(minutesAfter845: number) {
  const total = 8 * 60 + 45 + Math.round(minutesAfter845);
  const h = Math.floor(total / 60);
  const m = total % 60;
  const h12 = ((h + 11) % 12) + 1;
  return `${h12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}

export function fmtDuration(min: number) {
  const m = Math.round(min);
  const h = Math.floor(m / 60);
  return h ? `${h}h ${String(m % 60).padStart(2, '0')}m` : `${m}m`;
}
