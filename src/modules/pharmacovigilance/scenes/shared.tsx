import { AnimatePresence, motion } from 'framer-motion';
import type { CSSProperties, ReactNode } from 'react';
import { useAt, useTyped } from '../../../engine/clock';
import { WorldPin, type View } from '../../../engine/Camera';
import { Box } from '../../../components/kit';
import type { Figure } from '../cast';
import { FLOOR, MONITOR_CENTER, P } from '../World';

export const EASE = [0.16, 1, 0.3, 1] as const;

export const ACT1 = { n: 1, title: 'The Patient' };
export const ACT2 = { n: 2, title: 'The Case' };
export const ACT3 = { n: 3, title: 'The Career' };

/**
 * Every camera position in the module. The comments say what sits where on
 * screen, which is why the overlay cards can live on the right-hand side.
 */
export const CAM = {
  /** the whole story strip along the bottom of the screen */
  world: { cx: 7000, cy: -2507, z: 0.135 },
  /** bedroom; the right third is free for a card */
  homeWide: { cx: 1160, cy: 540, z: 1 },
  /** close on Ravi's face in bed */
  homeFace: { cx: 900, cy: 640, z: 2 },
  /** bedroom seen from the table side, for coming home */
  homeRight: { cx: 1650, cy: 540, z: 1 },
  /** close on Ravi standing by the table */
  homeStand: { cx: 1520, cy: 560, z: 1.9 },
  clinic: { cx: 3840, cy: 540, z: 1 },
  /** Ravi + doctor on the left half, card space on the right */
  clinicTalk: { cx: 4300, cy: 470, z: 1.1 },
  /** clinic → MAH tower, buildings along the bottom, sky free for cards */
  report: { cx: 5800, cy: -122, z: 0.45 },
  police: { cx: 5833, cy: 640, z: 1.15 },
  safety: { cx: 7103, cy: 600, z: 1.15 },
  /** police station and MAH side by side, card space underneath */
  both: { cx: 6350, cy: 760, z: 0.5 },
  /** Priya's desk on the left half */
  desk: { cx: 6945, cy: 550, z: 2 },
  /** the monitor exactly fills the frame (192 x 108 world px at 10x) */
  monitor: { cx: MONITOR_CENTER.x, cy: MONITOR_CENTER.y, z: 10 },
  /** MAH + industry skyline along the bottom */
  scope: { cx: 8100, cy: -11, z: 0.505 },
  ladder: (cy: number): View => ({ cx: 10940, cy, z: 1 }),
  /** the whole ladder on the left, card space on the right */
  ladderAll: { cx: 12168, cy: -540, z: 0.347 },
  lab: { cx: 13000, cy: 560, z: 1 },
  labSide: { cx: 13300, cy: 560, z: 1 },
} satisfies Record<string, View | ((cy: number) => View)>;

/** Where everyone stands when a scene isn't about them. */
export const REST = {
  doctor: { x: P.doctor.x, y: FLOOR, mood: 'happy' } as Figure,
  officer: { x: P.officer.x, y: FLOOR, scale: 0.55, mood: 'neutral' } as Figure,
  citizen: { x: P.citizen.x, y: FLOOR, scale: 0.55, mood: 'neutral' } as Figure,
  dsa: { x: P.dsa.x, y: P.dsa.y, scale: 0.55, mood: 'happy' } as Figure,
};

export const RAVI_BED: Figure = { x: P.bedFeet.x, y: P.bedFeet.y, rotate: -90, pose: 'lie', mood: 'worried', fever: true, shiver: true };
export const RAVI_CLINIC: Figure = { x: P.clinicPatient.x, y: FLOOR };
/** after the story moves on, Ravi recovers at home (visible in the wide shots) */
export const RAVI_HOME_WELL: Figure = { x: P.homeStand.x, y: FLOOR, mood: 'happy', dur: 0.6 };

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
              boxShadow: 'var(--shadow)',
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
export function Tag({ x, y, at = 0, ax = 0.5, ay = 1, tone = 'green', children }: { x: number; y: number; at?: number; ax?: number; ay?: number; tone?: 'green' | 'red' | 'amber' | 'blue' | ''; children: ReactNode }) {
  const on = useAt(at);
  return (
    <WorldPin x={x} y={y} ax={ax} ay={ay}>
      <motion.span
        className={`chip ${tone}`}
        initial={{ opacity: 0, scale: 0.85 }}
        animate={on ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.85 }}
        transition={{ duration: 0.45, ease: EASE }}
        style={{ fontSize: 20, fontWeight: 650, background: tone ? undefined : 'var(--bg)', display: 'inline-flex' }}
      >
        {children}
      </motion.span>
    </WorldPin>
  );
}

/** "key   value" line that types itself, record-style. */
export function TypedLine({ k, v, t, cps = 26, kw = 230, size = 27, tone }: { k: string; v: string; t: number; cps?: number; kw?: number; size?: number; tone?: string }) {
  const typed = useTyped(v, t, cps);
  const on = useAt(t - 0.15);
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: on ? 1 : 0 }} className="mono" style={{ fontSize: size, lineHeight: 1.7, display: 'flex' }}>
      <span style={{ color: 'var(--ink-3)', width: kw, flex: 'none' }}>{k}</span>
      <span style={{ color: tone ?? 'var(--ink)' }}>
        {typed.value}
        {typed.active && <span style={{ display: 'inline-block', width: size * 0.5, height: size, background: 'var(--green)', verticalAlign: -size * 0.15, marginLeft: 2 }} />}
      </span>
    </motion.div>
  );
}

/** Numbered step row used by the police / PV comparison. */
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

/** A sheet-of-paper glyph (the report), drawn around (0,0). */
export function ReportGlyph({ size = 64, tone = 'var(--green)' }: { size?: number; tone?: string }) {
  return (
    <svg width={size} height={size * 1.25} viewBox="0 0 40 50" style={{ display: 'block', filter: 'drop-shadow(0 8px 18px #0008)' }} aria-hidden>
      <path d="M2 2 H28 L38 12 V48 H2 Z" fill="#f5f7f4" stroke={tone} strokeWidth={2.5} strokeLinejoin="round" />
      <path d="M28 2 V12 H38" fill="none" stroke={tone} strokeWidth={2.5} strokeLinejoin="round" />
      <path d="M9 22 H31 M9 29 H31 M9 36 H24" stroke="#a3a3a3" strokeWidth={2.5} strokeLinecap="round" />
      <circle cx={12} cy={13} r={4} fill={tone} />
    </svg>
  );
}
