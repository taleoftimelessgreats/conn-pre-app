import { motion } from 'framer-motion';
import { CAMERA_EASE } from '../../../engine/Camera';
import { useAt } from '../../../engine/clock';
import { BeatPanel } from '../../../engine/pan';
import type { LayerProps, SceneDef } from '../../../engine/types';
import { Box, Count, Reveal, StatTile } from '../../../components/kit';
import { ArrowUpIcon, CheckIcon } from '../../../components/icons';
import { Wordmark } from '../../../components/Wordmark';
import type { Cast, Figure } from '../cast';
import { AI_TASKS, EMPLOYERS, HIKES, HUMAN_CALLS, LADDER, SCOPE } from '../data';
import { FLOOR, P, TOWERS, towerWindows } from '../World';
import { ACT3, CAM, In, Panel, REST, RAVI_HOME_WELL } from './shared';

const withRest = (c: Cast): Cast => ({ ...REST, ravi: RAVI_HOME_WELL, ...c });

/* ================================================================== */
/* Scene 9: Scope of PV                                                */
/* ================================================================== */

/** Deterministic ~45% of tower windows light up green: the jobs. */
function LitWindows({ instant }: { instant: boolean }) {
  const lit: { x: number; y: number; d: number }[] = [];
  let n = 0;
  TOWERS.forEach((t, ti) =>
    towerWindows(t).forEach((w, wi) => {
      if ((wi * 7 + ti * 3) % 9 < 4) lit.push({ ...w, d: instant ? 0 : 2.4 + (n++ % 60) * 0.045 });
    }),
  );
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1}>
      {lit.map((w, i) => (
        <rect key={i} x={w.x} y={w.y} width={20} height={24} rx={3} fill="var(--green)" opacity={0.85} className="pv-lit" style={{ animationDelay: `${w.d}s` }} />
      ))}
    </svg>
  );
}

function ScopeStats() {
  return (
    <Box x={96} y={220} style={{ display: 'flex', gap: 24 }}>
      <StatTile
        t={1.6}
        width={560}
        label="Global PV market by 2030"
        value={
          <>
            $<Count to={SCOPE.market2030} start={1.9} duration={1.6} />B
          </>
        }
        chip={
          <span className="chip green" style={{ fontSize: 18 }}>
            <ArrowUpIcon size={16} color="var(--green)" /> from ${SCOPE.market2024}B in 2024 · {SCOPE.cagr} a year
          </span>
        }
      />
      <StatTile
        t={1.9}
        width={560}
        label="Reports in the FDA’s database"
        value={
          <>
            <Count to={SCOPE.faersMillions} start={2.2} duration={1.6} />M+
          </>
        }
        chip={
          <span className="chip" style={{ fontSize: 18 }}>
            and more every day
          </span>
        }
      />
      <StatTile
        t={2.2}
        width={560}
        label="Medicines that need watching"
        value="All of them"
        chip={
          <span className="chip" style={{ fontSize: 18 }}>
            for as long as they are sold
          </span>
        }
      />
    </Box>
  );
}

function Employers() {
  return (
    <Box x={96} y={230} w={1728} style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
      {EMPLOYERS.map((e, i) => (
        <In key={e} t={0.8 + i * 0.2}>
          <div className="card" style={{ padding: '26px 30px', display: 'flex', alignItems: 'center', gap: 18 }}>
            <span className="dot" style={{ color: 'var(--green)', width: 14, height: 14 }} />
            <span style={{ fontSize: 30, fontWeight: 650 }}>{e}</span>
          </div>
        </In>
      ))}
    </Box>
  );
}

export const scope: SceneDef<Cast> = {
  id: 'scope-of-pv',
  number: 9,
  act: ACT3,
  title: 'Scope of PV',
  beats: 2,
  headline: ['Drug safety is a growing field.', 'Who hires for it?'],
  notes: [
    'The camera pulls out of Priya’s screen, past her company, to a whole skyline of safety teams. One estimate puts the global PV market at about $8.3B in 2024, growing roughly 14% a year to about $18B by 2030 (estimates vary by firm, from $11B to $25B). The FDA’s adverse event database alone holds over 32 million reports. Every medicine is monitored for as long as it is on the market.',
    'Who hires: pharma companies (the MAHs), CROs and PV service companies, IT and consulting firms that run safety operations, regulators such as CDSCO and PvPI, hospital ADR monitoring centres, and safety software vendors.',
  ],
  cast: () => withRest({ camera: { ...CAM.scope, dur: 2.6 } }),
  Layer: ({ beat }) => (
    <>
      <BeatPanel show={beat === 0} id="stats">
        <ScopeStats />
      </BeatPanel>
      <BeatPanel show={beat === 1} id="employers">
        <Employers />
      </BeatPanel>
    </>
  ),
  WorldLayer: ({ beat }) => <LitWindows instant={beat > 0} />,
};

/* ================================================================== */
/* Scene 10: Pay growth first, then the career ladder                  */
/* ================================================================== */

/** Priya's avatar rides the ladder this far above each platform. */
const AVATAR_LIFT = 130;
const avatarY = (level: number) => P.levels[level] - AVATAR_LIFT;
/**
 * The camera sits a fixed distance below the avatar, so while both move on the same
 * curve the avatar holds still on screen (at y = 330) and the ladder scrolls past.
 */
const ladderCam = (level: number) => CAM.ladder(avatarY(level) + 210);
const CLIMB_1 = 2.8; // one level
const CLIMB_2 = 3.8; // two levels
const CLIMB_AT = 0.4;
const FIRST_CLIMB_AT = 2.0; // beat 2 zooms in from the overview first

/** Per beat: where the avatar starts, where it ends, and when it arrives. */
const FROM = [0, 0, 1, 3];
const TARGET = [0, 1, 3, 5];
const ARRIVE = [0, FIRST_CLIMB_AT + CLIMB_1, CLIMB_AT + CLIMB_2, CLIMB_AT + CLIMB_2];

function LevelCard({ i, current }: { i: number; current: number }) {
  const lv = LADDER[i];
  const y = P.levels[i];
  const isCurrent = i === current;
  return (
    <motion.div
      initial={false}
      animate={{ opacity: i <= current ? 1 : 0.5 }}
      transition={{ duration: 0.5 }}
      style={{
        position: 'absolute',
        left: P.ladderX + 140,
        top: y - 236,
        width: 960,
        height: 212,
        borderRadius: 22,
        padding: '26px 32px',
        background: 'var(--surface)',
        border: `2px solid ${isCurrent ? 'var(--green)' : 'var(--rule)'}`,
        boxShadow: isCurrent ? '0 0 0 8px var(--green-ghost), var(--shadow)' : 'var(--shadow)',
        display: 'flex',
        alignItems: 'center',
        gap: 24,
        transition: 'border-color 0.4s, box-shadow 0.4s',
      }}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="mono" style={{ fontSize: 20, color: 'var(--green)', letterSpacing: '0.1em' }}>
          L{i + 1} · {lv.yrs}
        </div>
        <div style={{ fontSize: 40, fontWeight: 780, letterSpacing: '-0.02em', marginTop: 6, lineHeight: 1.1 }}>{lv.role}</div>
        <div style={{ fontSize: 22, color: 'var(--ink-2)', marginTop: 8 }}>{lv.work}</div>
      </div>
      <div className="tnum" style={{ fontSize: 50, fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--ink)', whiteSpace: 'nowrap' }}>
        {lv.pay}
      </div>
    </motion.div>
  );
}

function LadderCards({ beat }: LayerProps) {
  const arrived = useAt(ARRIVE[beat]);
  const current = arrived ? TARGET[beat] : FROM[beat];
  return (
    <>
      {LADDER.map((_, i) => (
        <LevelCard key={i} i={i} current={current} />
      ))}
    </>
  );
}

function HikesCard() {
  return (
    <Panel x={1180} y={300}>
      {[
        { k: 'Yearly appraisal', v: HIKES.appraisal, t: 0.8 },
        { k: 'Switching companies', v: HIKES.switching, t: 1.2 },
      ].map((r, i) => (
        <In key={r.k} t={r.t}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', padding: '20px 0', borderTop: i ? '1px solid var(--rule-soft)' : 'none' }}>
            <span style={{ fontSize: 28, color: 'var(--ink-2)' }}>{r.k}</span>
            <span className="tnum" style={{ fontSize: 64, fontWeight: 780, letterSpacing: '-0.03em' }}>{r.v}</span>
          </div>
        </In>
      ))}
      <In t={1.6}>
        <div className="mono" style={{ fontSize: 16, color: 'var(--ink-3)', marginTop: 14, lineHeight: 1.5 }}>
          Indicative ranges for India. They vary by company, city and skills.
        </div>
      </In>
    </Panel>
  );
}

const avatarAt = (level: number, extra: Partial<Figure> = {}): Figure => ({ x: P.ladderX, y: avatarY(level), ...extra });
const climbTo = (level: number, at: number, dur: number): Figure => avatarAt(level, { delay: at, dur, ease: CAMERA_EASE });

export const ladder: SceneDef<Cast> = {
  id: 'pay-and-career-ladder',
  number: 10,
  act: ACT3,
  title: 'Pay growth and the career ladder',
  beats: 4,
  headline: ['Pay grows in two ways.', 'Every PV career starts with case processing.', 'Then quality, then people.', 'Up to running drug safety.'],
  notes: [
    'First, pay. A typical yearly appraisal is 7–12%. Switching companies usually brings a bigger jump, around 20–40%. These are indicative ranges for India; re-check them before each session. Behind the card is the whole ladder Priya will climb.',
    'She starts as a Drug Safety Associate, around ₹3–4.5 LPA for freshers, and in about two years becomes a Senior DSA.',
    'Next: Safety Specialist or QC Reviewer, then Team Lead, owning a team’s quality and timelines.',
    'Then PV Manager (signals, audits, clients) and Associate Director or Head of PV at 12+ years, ₹25–40 LPA and up.',
  ],
  cast: (beat) =>
    withRest({
      camera:
        beat === 0
          ? CAM.ladderAll
          : beat === 1
            ? [{ ...ladderCam(0), dur: 1.8 }, { ...ladderCam(1), at: FIRST_CLIMB_AT, dur: CLIMB_1 }]
            : { ...ladderCam(TARGET[beat]), at: CLIMB_AT, dur: CLIMB_2 },
      climber:
        beat === 0
          ? avatarAt(0)
          : beat === 1
            ? climbTo(1, FIRST_CLIMB_AT, CLIMB_1)
            : climbTo(TARGET[beat], CLIMB_AT, CLIMB_2),
    }),
  Layer: ({ beat }) => (
    <>
      <BeatPanel show={beat === 0} id="hikes">
        <HikesCard />
      </BeatPanel>
      {beat > 0 && (
        <Box x={1100} y={1010} w={724} style={{ textAlign: 'right' }}>
          <span className="mono" style={{ fontSize: 16, color: 'var(--ink-3)', letterSpacing: '0.06em' }}>
            Indicative salary bands, India
          </span>
        </Box>
      )}
    </>
  ),
  WorldLayer: LadderCards,
};

/* ================================================================== */
/* Scene 11: AI and the future of PV                                   */
/* ================================================================== */

/** Repetitive tasks travel from Priya's desk over to the AI and line up beside it. */
function AiTasks() {
  return (
    <>
      {AI_TASKS.map((task, i) => {
        const appear = 1.0 + i * 0.45;
        const move = 3.6 + i * 0.3;
        return (
          <motion.div
            key={task}
            className="chip"
            initial={{ x: 12700, y: 330 + i * 66, opacity: 0 }}
            animate={{ x: [12700, 12700, 13420], y: [330 + i * 66, 330 + i * 66, 360 + i * 66], opacity: 1 }}
            transition={{
              x: { delay: appear, duration: move - appear + 0.8, times: [0, (move - appear) / (move - appear + 0.8), 1], ease: 'easeInOut' },
              y: { delay: appear, duration: move - appear + 0.8, times: [0, (move - appear) / (move - appear + 0.8), 1], ease: 'easeInOut' },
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

function HumanCards() {
  return (
    <Box x={1100} y={230} w={724} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {HUMAN_CALLS.map((h, i) => (
        <In key={h.k} t={0.7 + i * 0.4}>
          <div className="card" style={{ padding: '20px 26px', borderLeft: '5px solid var(--green)' }}>
            <div style={{ fontSize: 30, fontWeight: 750 }}>{h.k}</div>
            <div style={{ fontSize: 21, color: 'var(--ink-2)', marginTop: 6, lineHeight: 1.4 }}>{h.v}</div>
          </div>
        </In>
      ))}
    </Box>
  );
}

function EndCard() {
  return (
    <Box x={96} y={150} w={1500}>
      <Reveal t={2.4}>
        <h1 style={{ fontSize: 132, lineHeight: 0.98, letterSpacing: '-0.05em', fontWeight: 800, margin: 0 }}>
          AI augments.
          <br />
          <span style={{ color: 'var(--green)' }}>Humans decide.</span>
        </h1>
      </Reveal>
      <Reveal t={3.0}>
        <p style={{ fontSize: 32, color: 'var(--ink-2)', margin: '30px 0 0' }}>From one rash to a career in drug safety.</p>
      </Reveal>
      <Reveal t={3.6} style={{ marginTop: 34 }}>
        <Wordmark size={40} />
      </Reveal>
    </Box>
  );
}

export const aiFuture: SceneDef<Cast> = {
  id: 'ai-and-the-future',
  number: 11,
  act: ACT3,
  title: 'AI and the future of PV',
  beats: 3,
  headline: ['AI takes on the repetitive work.', 'People keep the decisions.', ''],
  notes: [
    'AI already helps: it reads source documents, flags duplicates, suggests MedDRA codes, drafts narratives and screens literature. That makes each DSA faster.',
    'But four things stay human. Medical judgment: was it the drug or the fever? Causality: a reasoned call someone must defend. Accountability: regulators hold named people responsible. Oversight: every AI suggestion is reviewed by a trained person. So AI changes the job; it does not remove it.',
    'Close on the whole story, from Ravi’s bedroom to the lab. AI augments; humans decide.',
  ],
  cast: (beat) =>
    withRest({
      camera: beat === 0 ? { ...CAM.lab, dur: 2.0 } : beat === 1 ? CAM.labSide : { ...CAM.world, dur: 3.2 },
      climber: avatarAt(5),
      labDsa: { x: P.labDsa.x, y: FLOOR, scale: 0.9, pose: beat === 1 ? 'think' : beat === 2 ? 'wave' : 'point', mood: 'happy' },
    }),
  Layer: ({ beat }: LayerProps) => (
    <>
      <BeatPanel show={beat === 1} id="humans">
        <HumanCards />
      </BeatPanel>
      <BeatPanel show={beat === 2} id="end">
        <EndCard />
      </BeatPanel>
    </>
  ),
  WorldLayer: ({ beat }) => (beat === 0 ? <AiTasks /> : null),
};
