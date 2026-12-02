import { motion } from 'framer-motion';
import { CAMERA_EASE, type Shots, type View } from '../engine/Camera';
import { useAt } from '../engine/clock';
import type { LayerProps } from '../engine/types';
import { CheckIcon } from './icons';
import { In, Panel } from './story';
import type { Figure } from './WorldFigure';

/**
 * The career ladder used by the camera-driven modules: one card per level in the
 * world, an avatar that climbs it, and a camera that rides along.
 *
 * Beats: 0 = overview (pay hikes card over the whole ladder), 1 = climb to L2,
 * 2 = climb to L4, 3 = climb to L6.
 */

export interface Rung {
  role: string;
  yrs: string;
  pay: string;
  work: string;
}

/** The avatar rides the ladder this far above each platform. */
const AVATAR_LIFT = 130;
const CLIMB_1 = 2.8; // one level
const CLIMB_2 = 3.8; // two levels
const CLIMB_AT = 0.4;
const FIRST_CLIMB_AT = 2.0; // beat 1 zooms in from the overview first

/** Per beat: where the avatar starts, where it ends, and when it arrives. */
const FROM = [0, 0, 1, 3];
const TARGET = [0, 1, 3, 5];
const ARRIVE = [0, FIRST_CLIMB_AT + CLIMB_1, CLIMB_AT + CLIMB_2, CLIMB_AT + CLIMB_2];

export function ladderPlan(x: number, levels: number[]) {
  const avatarY = (level: number) => levels[level] - AVATAR_LIFT;
  /**
   * The camera sits a fixed distance below the avatar, so while both move on the same
   * curve the avatar holds still on screen (at y = 330) and the ladder scrolls past.
   */
  const cam = (level: number): View => ({ cx: x + 440, cy: avatarY(level) + 210, z: 1 });
  const avatarAt = (level: number, extra: Partial<Figure> = {}): Figure => ({ x, y: avatarY(level), ...extra });
  const climbTo = (level: number, at: number, dur: number): Figure => avatarAt(level, { delay: at, dur, ease: CAMERA_EASE });
  return {
    avatarAt,
    /** where the camera looks in each beat; beat 0 shows `overview` */
    camera: (beat: number, overview: Shots): Shots =>
      beat === 0
        ? overview
        : beat === 1
          ? [{ ...cam(0), dur: 1.8 }, { ...cam(1), at: FIRST_CLIMB_AT, dur: CLIMB_1 }]
          : { ...cam(TARGET[beat]), at: CLIMB_AT, dur: CLIMB_2 },
    climber: (beat: number): Figure => (beat === 0 ? avatarAt(0) : beat === 1 ? climbTo(1, FIRST_CLIMB_AT, CLIMB_1) : climbTo(TARGET[beat], CLIMB_AT, CLIMB_2)),
  };
}

function LevelCard({ rung, i, x, y, current }: { rung: Rung; i: number; x: number; y: number; current: number }) {
  const isCurrent = i === current;
  return (
    <motion.div
      initial={false}
      animate={{ opacity: i <= current ? 1 : 0.5 }}
      transition={{ duration: 0.5 }}
      style={{
        position: 'absolute',
        left: x + 140,
        top: y - 236,
        width: 960,
        height: 212,
        borderRadius: 22,
        padding: '26px 32px',
        background: 'var(--surface)',
        border: `2px solid ${isCurrent ? 'var(--green)' : 'var(--rule)'}`,
        boxShadow: isCurrent ? '0 0 0 8px var(--green-ghost), var(--shadow-world)' : 'var(--shadow-world)',
        display: 'flex',
        alignItems: 'center',
        gap: 24,
        transition: 'border-color 0.4s, box-shadow 0.4s',
      }}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="mono" style={{ fontSize: 20, color: 'var(--green)', letterSpacing: '0.1em' }}>
          L{i + 1} · {rung.yrs}
        </div>
        <div style={{ fontSize: 40, fontWeight: 780, letterSpacing: '-0.02em', marginTop: 6, lineHeight: 1.1 }}>{rung.role}</div>
        <div style={{ fontSize: 22, color: 'var(--ink-2)', marginTop: 8 }}>{rung.work}</div>
      </div>
      <div className="tnum" style={{ fontSize: 50, fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--ink)', whiteSpace: 'nowrap' }}>
        {rung.pay}
      </div>
    </motion.div>
  );
}

/**
 * One card per level, in the world; the current level lights up when the avatar
 * arrives. `top` shows the finished climb (for scenes after the ladder).
 */
export function LadderCards({ beat, rungs, x, levels, top = false }: Pick<LayerProps, 'beat'> & { rungs: Rung[]; x: number; levels: number[]; top?: boolean }) {
  const b = Math.min(beat, 3);
  const arrived = useAt(ARRIVE[b]);
  const current = top ? rungs.length - 1 : arrived ? TARGET[b] : FROM[b];
  return (
    <>
      {rungs.map((r, i) => (
        <LevelCard key={r.role} rung={r} i={i} x={x} y={levels[i]} current={current} />
      ))}
    </>
  );
}

/** Yearly appraisal vs switching companies. */
export function HikesCard({ appraisal, switching, delay = 0 }: { appraisal: string; switching: string; delay?: number }) {
  return (
    <Panel x={1180} y={300}>
      {[
        { k: 'Yearly appraisal', v: appraisal, t: delay + 1.1 },
        { k: 'Switching companies', v: switching, t: delay + 1.4 },
      ].map((r, i) => (
        <In key={r.k} t={r.t}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', padding: '20px 0', borderTop: i ? '1px solid var(--rule-soft)' : 'none' }}>
            <span style={{ fontSize: 28, color: 'var(--ink-2)' }}>{r.k}</span>
            <span className="tnum" style={{ fontSize: 64, fontWeight: 780, letterSpacing: '-0.03em' }}>{r.v}</span>
          </div>
        </In>
      ))}
      <In t={delay + 1.8}>
        <div className="mono" style={{ fontSize: 16, color: 'var(--ink-3)', marginTop: 14, lineHeight: 1.5 }}>
          Indicative ranges for India. They vary by company, city and skills.
        </div>
      </In>
    </Panel>
  );
}

/**
 * Repetitive tasks travel from a person's desk (x `from`) over to the AI (x `to`)
 * and line up beside it, each ticked off as it lands.
 */
export function TaskHandoff({ tasks, from, to, y = 330 }: { tasks: string[]; from: number; to: number; y?: number }) {
  return (
    <>
      {tasks.map((task, i) => {
        const appear = 1.7 + i * 0.4;
        const move = 3.9 + i * 0.3;
        const span = move - appear + 0.8;
        const times = [0, (move - appear) / span, 1];
        return (
          <motion.div
            key={task}
            className="chip"
            initial={{ x: from, y: y + i * 66, opacity: 0 }}
            animate={{ x: [from, from, to], y: [y + i * 66, y + i * 66, y + 30 + i * 66], opacity: 1 }}
            transition={{
              x: { delay: appear, duration: span, times, ease: 'easeInOut' },
              y: { delay: appear, duration: span, times, ease: 'easeInOut' },
              opacity: { delay: appear, duration: 0.4 },
            }}
            style={{ position: 'absolute', left: 0, top: 0, fontSize: 22, color: 'var(--ink)', background: 'var(--surface-2)' }}
          >
            <TaskTick at={move + 0.8} /> {task}
          </motion.div>
        );
      })}
    </>
  );
}

function TaskTick({ at }: { at: number }) {
  const on = useAt(at);
  return (
    <span style={{ width: 22, height: 22, borderRadius: 11, background: on ? 'var(--green)' : 'var(--rule)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.3s' }}>
      {on && <CheckIcon size={14} color="var(--on-green)" />}
    </span>
  );
}
