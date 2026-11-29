import { AnimatePresence, motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { useAt, useCountUp, useCue, useTyped } from '../../../engine/clock';
import type { LayerProps, SceneDef } from '../../../engine/types';
import { Wordmark } from '../../../components/Wordmark';
import {
  AlertIcon,
  AutoIcon,
  BusIcon,
  CalendarIcon,
  CheckIcon,
  ClockIcon,
  CrossIcon,
  MailIcon,
  PinIcon,
  RouteIcon,
  WalkIcon,
  WalletIcon,
} from '../../../components/icons';
import type { Cast } from '../cast';
import { PLAN_SCHEDULE } from '../CityMap';
import { CAL_DAYS, CAL_FIRST_WEEKDAY, CAL_MONTH, COMPANIES, INTERVIEWS, LEGS, TRIP } from '../data';
import { At, Box, Bubble, Count, EASE, Reveal, StatTile, fmtClock, fmtDuration } from './kit';

const ACT1 = { n: 1, title: 'The Problem' };

/* ================================================================== */
/* Cover                                                               */
/* ================================================================== */

function CoverLayer() {
  return (
    <>
      <Box x={96} y={100}>
        <Reveal t={0.1}>
          <Wordmark size={58} />
        </Reveal>
      </Box>
      <Box x={96} y={300} w={1040}>
        <Reveal t={0.35}>
          <div className="label green" style={{ fontSize: 22 }}>
            Module 01 · Data Engineering
          </div>
        </Reveal>
        <Reveal t={0.5}>
          <h1 style={{ fontSize: 150, lineHeight: 0.95, letterSpacing: '-0.05em', fontWeight: 800, margin: '26px 0 0' }}>
            One ride.
            <br />
            <span style={{ color: 'var(--green)' }}>Every row.</span>
          </h1>
        </Reveal>
        <Reveal t={0.8}>
          <p style={{ fontSize: 34, color: 'var(--ink-2)', lineHeight: 1.38, margin: '40px 0 0', maxWidth: 940 }}>
            A job hunt across Hyderabad, a startup born from it, and the database rows behind every tap. What
            INSERT and UPDATE really do.
          </p>
        </Reveal>
      </Box>
      <Box x={1130} y={250}>
        <CoverGraphic />
      </Box>
      <Box x={96} y={950}>
        <Reveal t={1.4}>
          <div className="mono" style={{ fontSize: 18, color: 'var(--ink-3)', display: 'flex', alignItems: 'center', gap: 14, letterSpacing: '0.06em' }}>
            <span>13 SCENES · 3 ACTS</span>
            <span style={{ width: 40, height: 1, background: 'var(--rule)' }} />
            <span>
              PRESS <kbd>→</kbd> TO BEGIN · <kbd>G</kbd> SCENE INDEX · <kbd>H</kbd> SHORTCUTS
            </span>
          </div>
        </Reveal>
      </Box>
    </>
  );
}

function CoverGraphic() {
  const route = 'M70 600 C 160 600, 180 470, 290 450 S 420 380, 430 300 S 470 190, 560 170';
  return (
    <svg width={700} height={700} viewBox="0 0 700 700" style={{ overflow: 'visible' }}>
      <motion.path d={route} fill="none" stroke="var(--green)" strokeWidth={26} strokeOpacity={0.15} strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.6, duration: 1.8, ease: 'easeInOut' }} />
      <motion.path d={route} fill="none" stroke="var(--green)" strokeWidth={9} strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.6, duration: 1.8, ease: 'easeInOut' }} />
      <circle cx={70} cy={600} r={18} fill="var(--bg)" stroke="var(--green)" strokeWidth={6} />
      <motion.g initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 2.0, duration: 0.6, ease: EASE }}>
        <rect x={360} y={40} width={330} height={250} rx={18} fill="var(--surface)" stroke="var(--rule)" strokeWidth={2} />
        <rect x={360} y={40} width={330} height={50} rx={18} fill="var(--surface-2)" />
        <rect x={360} y={72} width={330} height={18} fill="var(--surface-2)" />
        <text x={386} y={73} style={{ font: '700 20px var(--font-mono)', fill: 'var(--ink)' }}>
          rides
        </text>
        {[0, 1, 2, 3].map((i) => (
          <motion.g key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 2.3 + i * 0.25, duration: 0.5, ease: EASE }}>
            <rect x={384} y={108 + i * 44} width={i === 2 ? 282 : 220 - i * 18} height={14} rx={7} fill={i === 2 ? 'var(--green)' : 'var(--rule)'} />
          </motion.g>
        ))}
      </motion.g>
    </svg>
  );
}

export const cover: SceneDef<Cast> = {
  id: 'cover',
  number: 0,
  title: 'One ride. Every row.',
  beats: 1,
  headline: '',
  notes:
    'Open on this while students settle. One line: "Every app you use is a stack of tables. Today we follow one person and watch the rows appear." Press → to start.',
  cast: () => ({}),
  Layer: CoverLayer,
};

/* ================================================================== */
/* Scene 1: Introduction                                               */
/* ================================================================== */

function Skyline() {
  // generic city silhouette; ground line at y = 900
  const blocks = [
    [0, 120, 90], [96, 210, 70], [172, 150, 110], [290, 260, 64], [360, 180, 96], [462, 120, 80], [548, 300, 58],
    [612, 200, 120], [740, 140, 84], [830, 240, 72], [1470, 160, 90], [1566, 280, 66], [1638, 190, 110], [1754, 130, 80],
    [1840, 220, 80],
  ];
  return (
    <svg width={1920} height={420} viewBox="0 0 1920 420" style={{ position: 'absolute', left: 0, top: 480 }}>
      {blocks.map(([x, h, w], i) => (
        <motion.g key={i} initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 + i * 0.04, duration: 0.9, ease: EASE }}>
          <rect x={x} y={420 - h} width={w} height={h} fill="var(--rule-faint)" stroke="var(--rule-soft)" strokeWidth={1.5} />
          {Array.from({ length: Math.floor(h / 40) }).map((_, k) => (
            <rect key={k} x={x + 14} y={420 - h + 18 + k * 40} width={w - 28} height={6} rx={3} fill="var(--rule-soft)" />
          ))}
        </motion.g>
      ))}
      <line x1={0} y1={420} x2={1920} y2={420} stroke="var(--rule)" strokeWidth={2} />
    </svg>
  );
}

function ProfileLine({ k, v, t, tone }: { k: string; v: string; t: number; tone?: string }) {
  const typed = useTyped(v, t, 24);
  const on = useAt(t - 0.15);
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: on ? 1 : 0 }} className="mono" style={{ fontSize: 28, lineHeight: 1.75, display: 'flex' }}>
      <span style={{ color: 'var(--ink-3)', width: 170, flex: 'none' }}>{k}</span>
      <span style={{ color: tone ?? 'var(--ink)' }}>
        {typed.value}
        {typed.active && <span style={{ display: 'inline-block', width: 14, height: 28, background: 'var(--green)', verticalAlign: '-4px', marginLeft: 2 }} />}
      </span>
    </motion.div>
  );
}

function IntroLayer() {
  return (
    <Box x={980} y={250} w={840}>
      <Reveal t={0.3}>
        <div style={{ fontSize: 150, fontWeight: 800, letterSpacing: '-0.05em', lineHeight: 1 }}>Arjun</div>
      </Reveal>
      <Reveal t={0.6}>
        <div style={{ fontSize: 36, color: 'var(--ink-2)', marginTop: 18, lineHeight: 1.35 }}>Just graduated. Ready to start his career.</div>
      </Reveal>
      <Reveal t={1.0}>
        <div className="card" style={{ marginTop: 40, padding: '26px 32px' }}>
          <ProfileLine k="degree" v="B.Tech, Computer Science" t={1.2} />
          <ProfileLine k="class_of" v="2025" t={2.0} />
          <ProfileLine k="home" v="Jubilee Hills, Hyderabad" t={2.3} />
          <ProfileLine k="status" v="looking_for_first_job" t={3.1} tone="var(--green)" />
        </div>
      </Reveal>
      <Reveal t={4.4}>
        <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
          <span className="chip">
            <PinIcon size={20} color="var(--green)" /> Jubilee Hills, Hyderabad
          </span>
          <span className="chip green">Day 1 of the job hunt</span>
        </div>
      </Reveal>
    </Box>
  );
}

export const intro: SceneDef<Cast> = {
  id: 'introduction',
  number: 1,
  act: ACT1,
  title: 'Meet Arjun',
  beats: 1,
  headline: 'Meet Arjun.',
  notes:
    'Arjun just finished his B.Tech and lives in Jubilee Hills. Point at the profile card: name, degree, home, status. "Notice it is already shaped like a record. Hold that thought."',
  cast: () => ({
    arjun: { x: 330, y: 328, height: 600, pose: 'celebrate', mood: 'grin', cap: true, capToss: true },
  }),
  Backdrop: Skyline,
  Layer: IntroLayer,
};

/* ================================================================== */
/* Scene 2: Job applications                                           */
/* ================================================================== */

const LIST = { x: 900, y: 196, w: 924, rowH: 82, head: 84 };
const LAPTOP = { x: 445, y: 600 };

function ApplicationsLayer() {
  const landed = useCue(COMPANIES.map((_, i) => 0.9 + i * 0.42 + 0.7));
  return (
    <>
      <Box x={LIST.x} y={LIST.y} w={LIST.w} h={LIST.head + COMPANIES.length * LIST.rowH + 16} className="card" style={{ overflow: 'hidden' }}>
        <div style={{ height: LIST.head, display: 'flex', alignItems: 'center', padding: '0 30px', borderBottom: '1px solid var(--rule)', gap: 16 }}>
          <MailIcon size={30} color="var(--green)" />
          <span style={{ fontSize: 30, fontWeight: 700 }}>Applied</span>
          <span style={{ flex: 1 }} />
          <span className="mono tnum" style={{ fontSize: 26, color: 'var(--ink-2)' }}>
            <span style={{ color: 'var(--ink)', fontWeight: 700 }}>{landed + 1}</span> applications sent
          </span>
        </div>
      </Box>
      {COMPANIES.map((c, i) => {
        const tx = LIST.x + 24;
        const ty = LIST.y + LIST.head + 8 + i * LIST.rowH;
        const at = 0.9 + i * 0.42;
        return (
          <motion.div
            key={c.name}
            className="abs"
            initial={{ left: LAPTOP.x, top: LAPTOP.y, scale: 0.25, opacity: 0 }}
            animate={{ left: [LAPTOP.x, (LAPTOP.x + tx) / 2, tx], top: [LAPTOP.y, Math.min(LAPTOP.y, ty) - 140, ty], scale: [0.25, 0.7, 1], opacity: [0, 1, 1] }}
            transition={{ delay: at, duration: 0.75, ease: 'easeInOut' }}
            style={{ width: LIST.w - 48, height: LIST.rowH - 10, transformOrigin: '0 50%' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 22, height: '100%', padding: '0 14px', borderRadius: 16, background: 'var(--surface-2)' }}>
              <div style={{ width: 54, height: 54, borderRadius: 14, background: c.tone, color: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 24, flex: 'none' }}>
                {c.name[0]}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 28, fontWeight: 700, lineHeight: 1.1 }}>{c.name}</div>
                <div style={{ fontSize: 19, color: 'var(--ink-3)', marginTop: 3, whiteSpace: 'nowrap' }}>{c.role}</div>
              </div>
              <span className="chip green" style={{ fontSize: 18 }}>
                <CheckIcon size={18} color="var(--green)" /> Applied
              </span>
            </div>
          </motion.div>
        );
      })}
    </>
  );
}

export const applications: SceneDef<Cast> = {
  id: 'job-applications',
  number: 2,
  act: ACT1,
  title: 'Job applications',
  beats: 1,
  headline: 'He applies everywhere.',
  notes: 'TCS, Infosys, Capgemini, Deloitte, Google and more. Eight applications in one evening. Ask the room: "How many of you have done exactly this?"',
  cast: () => ({
    arjun: { x: 330, y: 366, height: 560, pose: 'laptop', mood: 'determined' },
  }),
  Layer: ApplicationsLayer,
};

/* ================================================================== */
/* Scene 3: Interview schedule (calendar)                              */
/* ================================================================== */

const CAL = { x: 440, y: 196, w: 1384, h: 790, head: 96, week: 44 };
const CELL_W = (CAL.w - 32) / 7;
const CELL_H = (CAL.h - CAL.head - CAL.week - 24) / 5;
const EVENT_T = (i: number) => 0.7 + i * 0.55;

function InterviewsLayer() {
  const count = useCue(INTERVIEWS.map((_, i) => EVENT_T(i)));
  const highlight = useAt(EVENT_T(INTERVIEWS.length) + 0.3);
  return (
    <>
      <Box x={CAL.x} y={CAL.y} w={CAL.w} h={CAL.h} className="card" style={{ overflow: 'hidden' }}>
        <div style={{ height: CAL.head, display: 'flex', alignItems: 'center', gap: 18, padding: '0 30px', borderBottom: '1px solid var(--rule)' }}>
          <CalendarIcon size={34} color="var(--green)" />
          <span style={{ fontSize: 36, fontWeight: 750 }}>{CAL_MONTH}</span>
          <span style={{ flex: 1 }} />
          <span className="chip green" style={{ fontSize: 20 }}>
            <span className="tnum">{count + 1}</span> interviews
          </span>
        </div>
        <div style={{ display: 'flex', padding: '0 16px', height: CAL.week, alignItems: 'center' }}>
          {['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'].map((d) => (
            <div key={d} className="mono" style={{ width: CELL_W, paddingLeft: 12, fontSize: 16, letterSpacing: '0.14em', color: 'var(--ink-3)' }}>
              {d}
            </div>
          ))}
        </div>
        <div style={{ position: 'relative', margin: '0 16px' }}>
          {Array.from({ length: 35 }).map((_, i) => {
            const day = i - CAL_FIRST_WEEKDAY + 1;
            const inMonth = day >= 1 && day <= CAL_DAYS;
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: (i % 7) * CELL_W,
                  top: Math.floor(i / 7) * CELL_H,
                  width: CELL_W - 6,
                  height: CELL_H - 6,
                  borderRadius: 12,
                  border: '1px solid var(--rule-soft)',
                  background: inMonth ? 'var(--surface)' : 'transparent',
                  padding: '8px 12px',
                }}
              >
                {inMonth && (
                  <span className="mono tnum" style={{ fontSize: 18, color: i % 7 >= 5 ? 'var(--ink-3)' : 'var(--ink-2)' }}>
                    {day}
                  </span>
                )}
              </div>
            );
          })}
          {INTERVIEWS.map((ev, i) => {
            const idx = ev.day + CAL_FIRST_WEEKDAY - 1;
            const left = (idx % 7) * CELL_W;
            const top = Math.floor(idx / 7) * CELL_H;
            return (
              <At key={ev.company} t={EVENT_T(i)}>
                <motion.div
                  initial={{ opacity: 0, scale: 0.4, y: -30 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                  style={{
                    position: 'absolute',
                    left: left + 6,
                    top: top + 34,
                    width: CELL_W - 18,
                    padding: '8px 10px',
                    borderRadius: 10,
                    background: ev.first && highlight ? 'var(--green)' : 'var(--green-dim)',
                    color: ev.first && highlight ? 'var(--on-green)' : 'var(--ink)',
                    boxShadow: 'inset 4px 0 0 var(--green)',
                    transition: 'background 0.4s, color 0.4s',
                  }}
                >
                  <div style={{ fontSize: 21, fontWeight: 750, lineHeight: 1.1 }}>{ev.company}</div>
                  <div className="mono" style={{ fontSize: 15, marginTop: 4, opacity: 0.85 }}>
                    {ev.time}
                  </div>
                  <div style={{ fontSize: 15, marginTop: 2, opacity: 0.8, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{ev.place}</div>
                </motion.div>
              </At>
            );
          })}
          <AnimatePresence>
            {highlight && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: EASE }}
                style={{ position: 'absolute', left: 0 * CELL_W + 6, top: 1 * CELL_H - 50, zIndex: 3 }}
              >
                <span className="chip" style={{ background: 'var(--bg)', borderColor: 'var(--green)', color: 'var(--ink)', fontSize: 18 }}>
                  First interview · Mon 7 Jul · HITEC City
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </Box>
      {/* invite notifications pop above Arjun's phone */}
      <Box x={70} y={300} w={340}>
        <AnimatePresence>
          {count >= 0 && (
            <motion.div
              key={count}
              initial={{ opacity: 0, y: 30, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ duration: 0.4, ease: EASE }}
              className="card"
              style={{ position: 'absolute', left: 0, right: 0, top: 0, padding: '14px 18px', display: 'flex', gap: 12, alignItems: 'center' }}
            >
              <MailIcon size={28} color="var(--green)" />
              <div>
                <div style={{ fontSize: 15, color: 'var(--ink-3)' }}>Interview invitation</div>
                <div style={{ fontSize: 22, fontWeight: 700 }}>{INTERVIEWS[count].company}</div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Box>
    </>
  );
}

export const interviews: SceneDef<Cast> = {
  id: 'interview-schedule',
  number: 3,
  act: ACT1,
  title: 'Interview schedule',
  beats: 1,
  headline: 'The interview calls start coming in.',
  notes:
    'Each invite lands on his calendar with a company, date, time and place. Every interview is in a different corner of Hyderabad. The first one is Deloitte, HITEC City, Monday 10:30 AM.',
  cast: () => ({
    arjun: { x: 130, y: 470, height: 430, pose: 'phone', mood: 'happy', buzz: true },
  }),
  Layer: InterviewsLayer,
};

/* ================================================================== */
/* Scene 4: The planned route (map)                                    */
/* ================================================================== */

const MAP_POSE = { x: 96, y: 196 };
const PANEL = { x: 1306, y: 196, w: 518, h: 790 };

const LEG_ICON = { walk: WalkIcon, auto: AutoIcon, bus: BusIcon };
const LEG_TONE = { walk: 'var(--ink-3)', auto: 'var(--amber)', bus: 'var(--blue)' };
const LEG_NAME = { walk: 'Walk', auto: 'Auto', bus: 'City bus' };

function RouteLayer() {
  return (
    <Box x={PANEL.x} y={PANEL.y} w={PANEL.w} h={PANEL.h} className="card" style={{ padding: '28px 30px', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <RouteIcon size={30} color="var(--green)" />
        <span style={{ fontSize: 30, fontWeight: 750 }}>The plan</span>
      </div>
      <div className="mono" style={{ fontSize: 19, color: 'var(--ink-2)', marginTop: 10 }}>
        Leave {TRIP.leave} · Interview {TRIP.interview}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 26 }}>
        {LEGS.map((l) => {
          const Icon = LEG_ICON[l.mode];
          return (
            <Reveal key={l.id} t={PLAN_SCHEDULE[l.id].at} dx={24} dy={0}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '14px 16px', borderRadius: 16, background: 'var(--surface-2)', borderLeft: `5px solid ${LEG_TONE[l.mode]}` }}>
                <Icon size={36} color={LEG_TONE[l.mode]} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 24, fontWeight: 700 }}>{LEG_NAME[l.mode]}</div>
                  <div className="mono" style={{ fontSize: 17, color: 'var(--ink-3)', marginTop: 2 }}>
                    {l.km} · {l.planned.min} min
                  </div>
                </div>
                <div className="mono tnum" style={{ fontSize: 22, fontWeight: 600, color: 'var(--ink-2)' }}>
                  {l.planned.fare}
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>
      <div style={{ flex: 1 }} />
      <Reveal t={4.6}>
        <div style={{ borderTop: '1px solid var(--rule)', paddingTop: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <span style={{ fontSize: 22, color: 'var(--ink-2)' }}>Expected</span>
            <span className="tnum" style={{ fontSize: 40, fontWeight: 750 }}>~53 min · ~₹155</span>
          </div>
          <div style={{ marginTop: 14 }}>
            <span className="chip green" style={{ fontSize: 19 }}>
              <CheckIcon size={18} color="var(--green)" /> 52 minutes of buffer
            </span>
          </div>
        </div>
      </Reveal>
    </Box>
  );
}

export const route: SceneDef<Cast> = {
  id: 'planned-route',
  number: 4,
  act: ACT1,
  title: 'The planned route',
  beats: 1,
  headline: 'First interview: HITEC City. The plan looks simple.',
  notes:
    'Home → auto stand → auto to Jubilee Hills bus stop → bus to HITEC City bus stop → auto to the office. About 53 minutes and ₹155 on paper, with nearly an hour of buffer. What could go wrong?',
  cast: () => ({
    map: { ...MAP_POSE, mode: 'plan' },
  }),
  Layer: RouteLayer,
};

/* ================================================================== */
/* Scene 5: The journey goes wrong (4 beats)                           */
/* ================================================================== */

/** [from, to, start, duration] per beat, for the trip HUD counters */
const HUD = {
  clock: [[0, 25, 0.3, 5.1], [25, 60, 0.5, 3.0], [60, 125, 0.4, 3.6], [125, 135, 0.4, 1.5]],
  spent: [[0, 300, 2.7, 0.6], [300, 330, 2.9, 0.4], [330, 330, 0, 0.1], [330, 700, 1.0, 0.7]],
  km: [[0, 5.3, 0.3, 5.1], [5.3, 13.3, 0.5, 3.0], [13.3, 13.3, 0, 0.1], [13.3, 15.3, 0.4, 1.5]],
} as const;

function HudRow({ icon, label, children, tone }: { icon: ReactNode; label: string; children: ReactNode; tone?: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '10px 0' }}>
      {icon}
      <span style={{ fontSize: 21, color: 'var(--ink-2)', flex: 1 }}>{label}</span>
      <span className="tnum" style={{ fontSize: 34, fontWeight: 700, color: tone ?? 'var(--ink)' }}>
        {children}
      </span>
    </div>
  );
}

function TripHud({ beat }: { beat: number }) {
  const [c0, c1, cs, cd] = HUD.clock[beat];
  const [s0, s1, ss, sd] = HUD.spent[beat];
  const [k0, k1, ks, kd] = HUD.km[beat];
  const clock = useCountUp(c1, cs, cd, c0);
  const spent = useCountUp(s1, ss, sd, s0);
  const km = useCountUp(k1, ks, kd, k0);
  const late = clock > 105;
  return (
    <div className="card" style={{ padding: '14px 26px' }}>
      <HudRow icon={<ClockIcon size={28} color={late ? 'var(--red)' : 'var(--ink-2)'} />} label="Time" tone={late ? 'var(--red)' : undefined}>
        {fmtClock(clock)}
      </HudRow>
      <div style={{ height: 1, background: 'var(--rule-soft)' }} />
      <HudRow icon={<WalletIcon size={28} color="var(--ink-2)" />} label="Spent">
        ₹{Math.round(spent)}
      </HudRow>
      <div style={{ height: 1, background: 'var(--rule-soft)' }} />
      <HudRow icon={<RouteIcon size={28} color="var(--ink-2)" />} label="Travelled">
        {km.toFixed(1)} km
      </HudRow>
      <div style={{ marginTop: 6, marginBottom: 6 }}>
        {late ? (
          <span className="chip red" style={{ fontSize: 17 }}>
            <CrossIcon size={16} color="var(--red)" /> Interview slot passed (10:30)
          </span>
        ) : (
          <span className="chip" style={{ fontSize: 17 }}>
            <AlertIcon size={16} color="var(--amber)" /> Interview in {fmtDuration(105 - clock)}
          </span>
        )}
      </div>
    </div>
  );
}

function IncidentAuto() {
  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 22, color: 'var(--ink-2)' }}>
        <AutoIcon size={30} color="var(--amber)" /> Auto stand · 8:50 AM
      </div>
      <Reveal t={1.2} style={{ marginTop: 18 }}>
        <Bubble tone="var(--amber)" ink="#000" style={{ fontSize: 40 }}>
          “Bus stop? ₹300.”
        </Bubble>
      </Reveal>
      <Reveal t={1.9} style={{ marginTop: 30 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 22, padding: '8px 0', color: 'var(--ink-2)' }}>
          <span>Fair meter fare · 5 km</span>
          <span className="tnum" style={{ fontWeight: 700, color: 'var(--ink)' }}>
            ≈ ₹85
          </span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 22, padding: '8px 0', color: 'var(--ink-2)' }}>
          <span>Quoted, no meter</span>
          <span style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <span className="chip red" style={{ fontSize: 16, padding: '4px 10px' }}>
              3.5×
            </span>
            <span className="tnum" style={{ fontWeight: 700, color: 'var(--ink)' }}>
              ₹300
            </span>
          </span>
        </div>
      </Reveal>
      <Reveal t={2.7} style={{ marginTop: 18 }}>
        <div style={{ fontSize: 26, fontWeight: 650 }}>Short on time, Arjun pays.</div>
      </Reveal>
    </>
  );
}

function IncidentBus() {
  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 22, color: 'var(--ink-2)' }}>
        <BusIcon size={30} color="var(--blue)" /> City bus · 9:10 AM
      </div>
      <Reveal t={0.6} style={{ marginTop: 18 }}>
        <div style={{ fontSize: 34, fontWeight: 700, lineHeight: 1.25 }}>8 km in a packed bus, crawling through traffic.</div>
      </Reveal>
      <Reveal t={1.6} style={{ marginTop: 22 }}>
        <div style={{ display: 'flex', gap: 10 }}>
          <span className="chip blue">Ticket ₹30</span>
          <span className="chip">35 min, not 25</span>
        </div>
      </Reveal>
      <Reveal t={3.0} style={{ marginTop: 22 }}>
        <div style={{ fontSize: 24, color: 'var(--ink-2)' }}>9:45 AM. HITEC City Bus Stop. One short auto ride left.</div>
      </Reveal>
    </>
  );
}

function IncidentWait() {
  const lines = ['“Cyber Towers? Not going.”', '“Not that side, sir.”', '“₹400. Take it or leave it.”'];
  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 22, color: 'var(--ink-2)' }}>
        <AlertIcon size={30} color="var(--amber)" /> No autos willing to go
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 18 }}>
        {lines.map((l, i) => (
          <Reveal key={l} t={1.1 + i * 1.2} dx={i % 2 ? -20 : 20} dy={0}>
            <Bubble tone="var(--surface-3)" tail={i % 2 ? 'right' : 'left'} style={{ fontSize: 25 }}>
              {l}
            </Bubble>
          </Reveal>
        ))}
      </div>
      <Reveal t={4.2} style={{ marginTop: 22 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <ClockIcon size={40} color="var(--amber)" />
          <span className="tnum" style={{ fontSize: 50, fontWeight: 800 }}>65 min</span>
          <span style={{ fontSize: 22, color: 'var(--ink-2)' }}>waiting</span>
        </div>
      </Reveal>
    </>
  );
}

function IncidentMissed() {
  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 22, color: 'var(--ink-2)' }}>
        <AutoIcon size={30} color="var(--amber)" /> One driver agrees · ₹370
      </div>
      <Reveal t={0.8} style={{ marginTop: 18 }}>
        <div style={{ fontSize: 34, fontWeight: 700 }}>11:00 AM. He reaches the office.</div>
      </Reveal>
      <At t={2.2}>
        <motion.div
          initial={{ scale: 1.6, opacity: 0, rotate: -12 }}
          animate={{ scale: 1, opacity: 1, rotate: -6 }}
          transition={{ type: 'spring', stiffness: 260, damping: 14 }}
          style={{ marginTop: 34, border: '5px solid var(--red)', borderRadius: 18, padding: '18px 22px', color: 'var(--red)', textAlign: 'center' }}
        >
          <div className="mono" style={{ fontSize: 20, letterSpacing: '0.1em' }}>
            DELOITTE · 10:30 AM SLOT
          </div>
          <div style={{ fontSize: 58, fontWeight: 850, letterSpacing: '0.04em', lineHeight: 1.1 }}>CLOSED</div>
        </motion.div>
      </At>
    </>
  );
}

function JourneyLayer({ beat }: LayerProps) {
  const Incident = [IncidentAuto, IncidentBus, IncidentWait, IncidentMissed][beat];
  return (
    <Box x={PANEL.x} y={PANEL.y} w={PANEL.w} h={PANEL.h} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <TripHud key={beat} beat={beat} />
      <div className="card" style={{ flex: 1, padding: '24px 28px', overflow: 'hidden', position: 'relative' }}>
        <AnimatePresence initial={false}>
          <motion.div
            key={beat}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0, transition: { duration: 0.45, ease: EASE, delay: 0.15 } }}
            exit={{ opacity: 0, x: -30, transition: { duration: 0.2 } }}
            style={{ position: 'absolute', inset: '24px 28px' }}
          >
            <Incident />
          </motion.div>
        </AnimatePresence>
      </div>
    </Box>
  );
}

export const journey: SceneDef<Cast> = {
  id: 'journey-goes-wrong',
  number: 5,
  act: ACT1,
  title: 'The journey goes wrong',
  beats: 4,
  headline: ['The auto driver quotes ₹300 for 5 km.', 'The bus crawls to HITEC City.', 'Then, no auto will take him.', 'He makes it. The slot is gone.'],
  notes: [
    'A fair meter fare for 5 km is about ₹85. He is quoted ₹300 with no meter. He is short on time, so he pays. Press → for the bus.',
    'The bus is ₹30, but packed and slow: 35 minutes. He still has 45 minutes to spare. Press → .',
    'At HITEC City bus stop, drivers refuse the destination or name absurd prices. Over an hour passes. Press →.',
    'One driver finally agrees, for ₹370. He reaches at 11:00. The 10:30 slot is closed. Let that land before moving on.',
  ],
  cast: (beat) => ({
    map: { ...MAP_POSE, mode: 'journey', step: beat },
  }),
  Layer: JourneyLayer,
};


/* ================================================================== */
/* Scene 6: The cost (counters)                                        */
/* ================================================================== */

const RECEIPT = [
  { label: 'Auto · 5 km · quoted, not metered', amount: '₹300', tone: 'var(--red)' },
  { label: 'City bus · 8 km', amount: '₹30' },
  { label: 'Auto · 2 km · after a 65-minute wait', amount: '₹370', tone: 'var(--red)' },
];

function CostLayer() {
  return (
    <>
      <Box x={560} y={196} style={{ display: 'flex', gap: 32 }}>
        <StatTile
          t={0.2}
          width={400}
          label="Money spent"
          value={<>₹<Count to={TRIP.totalFare} start={0.4} duration={1.8} /></>}
          chip={
            <span className="chip red" style={{ fontSize: 17 }}>
              <AlertIcon size={16} color="var(--red)" /> 4.5× the plan
            </span>
          }
        />
        <StatTile
          t={0.4}
          width={400}
          label="Time on the road"
          value={<Count to={TRIP.totalMin} start={0.6} duration={1.8} format={fmtDuration} />}
          chip={
            <span className="chip amber" style={{ fontSize: 17 }}>
              <ClockIcon size={16} color="var(--amber)" /> planned 53 min
            </span>
          }
        />
        <StatTile
          t={0.6}
          width={400}
          label="Distance"
          value={<><Count to={TRIP.totalKm} start={0.8} duration={1.8} /> km</>}
          chip={
            <span className="chip" style={{ fontSize: 17 }}>
              <RouteIcon size={16} color="var(--ink-2)" /> 3 vehicles
            </span>
          }
        />
      </Box>
      <Box x={560} y={500} w={1264} className="card" style={{ padding: '26px 36px' }}>
        <div className="label" style={{ fontSize: 16, marginBottom: 10 }}>
          Trip receipt · Home → HITEC City
        </div>
        {RECEIPT.map((r, i) => (
          <Reveal key={r.label} t={1.4 + i * 0.35} dx={-20} dy={0}>
            <div className="mono" style={{ display: 'flex', alignItems: 'baseline', fontSize: 26, padding: '9px 0', gap: 14 }}>
              <span style={{ color: 'var(--ink-2)' }}>{r.label}</span>
              <span style={{ flex: 1, borderBottom: '2px dotted var(--rule)', transform: 'translateY(-6px)' }} />
              <span className="tnum" style={{ color: 'var(--ink)', fontWeight: 650 }}>
                {r.amount}
              </span>
            </div>
          </Reveal>
        ))}
        <Reveal t={2.6}>
          <div style={{ height: 2, background: 'var(--rule)', margin: '10px 0' }} />
          <div className="mono" style={{ display: 'flex', alignItems: 'baseline', fontSize: 30, padding: '6px 0', gap: 14, fontWeight: 750 }}>
            <span>Total · 15 km · 2h 15m</span>
            <span style={{ flex: 1 }} />
            <span className="tnum">₹700</span>
          </div>
          <div className="mono" style={{ display: 'flex', alignItems: 'center', fontSize: 26, padding: '10px 0 0', gap: 14 }}>
            <span style={{ color: 'var(--ink-2)' }}>Interview</span>
            <span style={{ flex: 1 }} />
            <span className="chip red" style={{ fontSize: 20 }}>
              <CrossIcon size={18} color="var(--red)" /> Missed
            </span>
          </div>
        </Reveal>
      </Box>
    </>
  );
}

export const cost: SceneDef<Cast> = {
  id: 'the-cost',
  number: 6,
  act: ACT1,
  title: 'The cost',
  beats: 1,
  headline: 'What that one trip cost him.',
  notes:
    '₹700 and more than 2 hours for a 15 km trip, with nothing to show for it. Pause here. "This happens to thousands of people in this city every single day." That is the problem a startup can solve.',
  cast: () => ({
    arjun: { x: 170, y: 400, height: 500, pose: 'sad', mood: 'sad' },
  }),
  Layer: CostLayer,
};
