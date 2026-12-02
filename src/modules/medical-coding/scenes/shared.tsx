import { animate, motion, useMotionValue, useTransform } from 'framer-motion';
import { useEffect, type CSSProperties, type ReactNode } from 'react';
import type { View } from '../../../engine/Camera';
import { Tag, arc } from '../../../components/story';
import type { Cast, Figure } from '../cast';
import { FLOOR, P } from '../World';

export { EASE } from '../../../components/kit';
export { In, Panel, RecordLine, Say, Step, Tag } from '../../../components/story';

export const ACT1 = { n: 1, title: 'Pay at every step' };
export const ACT2 = { n: 2, title: 'The insured model' };
export const ACT3 = { n: 3, title: 'Why coders exist' };
export const ACT4 = { n: 4, title: 'Codes are barcodes' };
export const ACT5 = { n: 5, title: 'The career' };
export const ACT6 = { n: 6, title: 'Coders and AI' };

/**
 * Every camera position in the module. At z = 1 a room's left wall sits at the
 * left screen edge, so its action fills the left two-thirds and the right-hand
 * column is free for cards.
 */
export const CAM = {
  /** the whole story strip along the bottom of the screen */
  world: { cx: 8050, cy: -3196, z: 0.115 },
  reg: { cx: P.reg.x0 + 960, cy: 540, z: 1 },
  consult: { cx: P.consult.x0 + 960, cy: 540, z: 1 },
  labRoom: { cx: P.lab.x0 + 960, cy: 540, z: 1 },
  pharmacy: { cx: P.pharmacy.x0 + 960, cy: 540, z: 1 },
  /** all four hospital rooms along the bottom, sky free for cards */
  hospital: { cx: 2500, cy: -396, z: 0.355 },
  clinic: { cx: P.clinic.x0 + 960, cy: 540, z: 1 },
  /** the clinic entrance, Ravi outside on the left */
  clinicDoor: { cx: 6400, cy: 540, z: 1 },
  /** clinic (left) to insurer (right) along the bottom, sky free for cards */
  claimRoute: { cx: 7880, cy: -405, z: 0.36 },
  coding: { cx: P.annex.x0 + 960, cy: 540, z: 1 },
  claimsDesk: { cx: P.claimsRoom.x0 + 960, cy: 560, z: 1 },
  market: { cx: P.market.x0 + 960, cy: 540, z: 1 },
  ladder: (cy: number): View => ({ cx: P.ladderX + 440, cy, z: 1 }),
  /** the whole ladder on the left, card space on the right */
  ladderAll: { cx: P.ladderX + 1668, cy: -540, z: 0.347 },
  aiLab: { cx: 15200, cy: 540, z: 1 },
  aiLabSide: { cx: 15500, cy: 540, z: 1 },
} satisfies Record<string, View | ((cy: number) => View)>;

/** Where everyone stands when a scene isn't about them. */
export const REST = {
  clerk: { x: P.clerk, y: FLOOR, mood: 'happy' } as Figure,
  doctor: { x: P.doctor, y: FLOOR, mood: 'happy' } as Figure,
  labTech: { x: P.labTech, y: FLOOR, mood: 'neutral' } as Figure,
  pharmacist: { x: P.pharmacist, y: FLOOR, mood: 'happy' } as Figure,
  docAbroad: { x: P.docAbroad, y: FLOOR, mood: 'happy' } as Figure,
  claims: { x: P.claims, y: FLOOR, mood: 'neutral' } as Figure,
  cashier: { x: P.cashier, y: FLOOR, mood: 'happy' } as Figure,
};

export const CODER_DESK: Figure = { x: P.coder, y: FLOOR, mood: 'happy' };
/** after his insured visit, Ravi waits outside the clinic (visible in the wide shots) */
export const RAVI_OUTSIDE: Figure = { x: P.outside, y: FLOOR, mood: 'happy', dur: 0.6 };

/** Everyone at rest, plus the scene's own cast. */
export const withRest = (c: Cast): Cast => ({ ...REST, ...c });
/** From Act 3 on: the coding office is open and Anjali is at her desk. */
export const withCoder = (c: Cast): Cast => ({ ...REST, ravi: RAVI_OUTSIDE, coder: CODER_DESK, lit: true, ...c });

/* ------------------------------------------------------------------ */
/* Props that travel through the world                                 */
/* ------------------------------------------------------------------ */

type Pt = { x: number; y: number };

/**
 * Carries its children along an arc from `from` to `to`, starting `at` seconds
 * into the beat. One eased progress value drives the whole path, so it moves
 * smoothly instead of easing between every sampled point.
 */
export function Fly({
  from,
  to,
  lift = 240,
  at,
  dur = 1,
  fade = false,
  scale = 1,
  loop,
  children,
}: {
  from: Pt;
  to: Pt;
  lift?: number;
  at: number;
  dur?: number;
  fade?: boolean;
  scale?: number;
  /** repeat every `loop` seconds (a steady stream) */
  loop?: number;
  children: ReactNode;
}) {
  const ctrl = { x: (from.x + to.x) / 2, y: Math.min(from.y, to.y) - lift };
  const p = useMotionValue(0);
  const x = useTransform(p, (t) => (1 - t) * (1 - t) * from.x + 2 * (1 - t) * t * ctrl.x + t * t * to.x);
  const y = useTransform(p, (t) => (1 - t) * (1 - t) * from.y + 2 * (1 - t) * t * ctrl.y + t * t * to.y);
  const opacity = useTransform(p, [0, 0.001, 0.06, 0.9, 1], [0, 0, 1, 1, fade ? 0 : 1]);
  useEffect(() => {
    const run = animate(p, 1, { delay: at, duration: dur, ease: [0.45, 0, 0.55, 1], ...(loop ? { repeat: Infinity, repeatDelay: loop - dur } : {}) });
    return () => run.stop();
  }, [p, at, dur, loop]);
  return (
    <motion.div style={{ position: 'absolute', left: 0, top: 0, x, y, opacity }}>
      <div style={{ position: 'absolute', left: 0, top: 0, transform: `translate(-50%, -50%) scale(${scale})` }}>{children}</div>
    </motion.div>
  );
}

/** The dotted trail behind a long flight. */
export function Trail({ from, to, lift = 240, at, tone = 'var(--green)' }: { from: Pt; to: Pt; lift?: number; at: number; tone?: string }) {
  const path = arc(from, { x: (from.x + to.x) / 2, y: Math.min(from.y, to.y) - lift }, to);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1}>
      <motion.path
        d={path.d}
        fill="none"
        stroke={tone}
        strokeWidth={10}
        strokeDasharray="4 26"
        strokeLinecap="round"
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.7 }}
        transition={{ delay: at, duration: 0.4 }}
      />
    </svg>
  );
}

/** A rupee note. */
export function Note({ size = 1 }: { size?: number }) {
  return (
    <div
      style={{
        width: 76 * size,
        height: 42 * size,
        borderRadius: 6 * size,
        background: '#d5ecd9',
        border: `${3 * size}px solid #0b9c5a`,
        color: '#0b7a46',
        fontSize: 26 * size,
        fontWeight: 800,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      ₹
    </div>
  );
}

/** Ravi pays at a counter: a note flies from his hand to the counter, then the amount shows there. */
export function Pay({ from, to, at, amount }: { from: number; to: Pt; at: number; amount: number }) {
  return (
    <>
      <Fly from={{ x: from + 60, y: FLOOR - 250 }} to={to} lift={120} at={at} dur={0.8} fade scale={1.6}>
        <Note />
      </Fly>
      {/* on the counter front, clear of whoever stands behind it */}
      <Tag x={to.x} y={to.y + 92} at={at + 0.75} tone="amber" size={24}>
        ₹{amount.toLocaleString('en-IN')} paid
      </Tag>
    </>
  );
}

/** The patient's chart: a clipboard with the record of the visit. */
export function ChartGlyph({ size = 60, style }: { size?: number; style?: CSSProperties }) {
  return (
    <svg width={size} height={size * 1.3} viewBox="0 0 40 52" style={{ display: 'block', ...style }} aria-hidden>
      <rect x={2} y={5} width={36} height={45} rx={4} fill="#9a7b5a" />
      <rect x={6} y={10} width={28} height={36} rx={2} fill="#f5f7f4" />
      <rect x={13} y={2} width={14} height={8} rx={2} fill="#5d6961" />
      <path d="M17 17 h6 M20 14 v6" stroke="#e0473c" strokeWidth={2.5} strokeLinecap="round" />
      <path d="M10 26 H30 M10 32 H30 M10 38 H24" stroke="#a3a3a3" strokeWidth={2.2} strokeLinecap="round" />
    </svg>
  );
}

/** A code, styled by code set (blue = ICD-10-CM, green = CPT, amber = HCPCS). */
export const SET_TONE: Record<string, 'blue' | 'green' | 'amber'> = { 'ICD-10-CM': 'blue', CPT: 'green', HCPCS: 'amber', 'HCPCS Level II': 'amber' };

export function CodeChip({ code, set, size = 24 }: { code: string; set: string; size?: number }) {
  return (
    <span className={`chip ${SET_TONE[set] ?? ''}`} style={{ fontSize: size, fontWeight: 750, letterSpacing: '0.06em' }}>
      {code}
    </span>
  );
}

/** The insurer's payment travelling back to the hospital. */
export function PaymentChip() {
  return (
    <span className="chip green" style={{ fontSize: 24, fontWeight: 750, background: 'var(--surface)', color: 'var(--green)', borderColor: 'var(--green)' }}>
      Payment ✓
    </span>
  );
}
