import { AnimatePresence, motion } from 'framer-motion';
import { Camera, SvgPin, type Shots, type View } from '../../engine/Camera';
import { useAt } from '../../engine/clock';
import { BOOKING, LEGS, MAP_H, MAP_W, PLACES, RIDE_ROUTE, type Leg, type Pt } from './data';

const EASE = [0.16, 1, 0.3, 1] as const;

export type MapMode = 'plan' | 'journey' | 'live' | 'rideease';

export interface CityMapProps {
  mode: MapMode;
  /** journey: which beat of Scene 5 we're on (0..4) */
  step?: number;
  runId: number;
}

/* ---------------- geometry helpers ---------------- */

const d = (pts: Pt[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ');
const seg = (a: Pt, b: Pt) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const len = (pts: Pt[]) => pts.slice(1).reduce((s, p, i) => s + seg(pts[i], p), 0);
const mid = (pts: Pt[]): Pt => {
  const half = len(pts) / 2;
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    const l = seg(pts[i - 1], pts[i]);
    if (acc + l >= half) {
      const k = (half - acc) / l;
      return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k];
    }
    acc += l;
  }
  return pts[pts.length - 1];
};
const leg = (id: string) => LEGS.find((l) => l.id === id)!;

const MODE_COLOR: Record<Leg['mode'], string> = {
  walk: 'var(--ink-3)',
  auto: 'var(--amber)',
  bus: 'var(--blue)',
};

/** Plan-mode reveal schedule (seconds). The itinerary panel uses the same numbers. */
export const PLAN_SCHEDULE: Record<string, { at: number; dur: number }> = {
  walk: { at: 0.6, dur: 0.5 },
  auto1: { at: 1.3, dur: 0.9 },
  bus: { at: 2.4, dur: 1.1 },
  auto2: { at: 3.7, dur: 0.6 },
};

/**
 * Journey choreography, one entry per Scene 5 beat (one leg each). The camera
 * spends ~1.2 s travelling to the leg first, so each leg starts after it lands.
 * The incident panel and trip HUD use the same numbers.
 */
export const JOURNEY: { anim: { leg: string; at: number; dur: number }[]; done: string[] }[] = [
  { anim: [{ leg: 'walk', at: 1.3, dur: 1.8 }], done: [] },
  { anim: [{ leg: 'auto1', at: 3.2, dur: 2.2 }], done: ['walk'] },
  { anim: [{ leg: 'bus', at: 1.2, dur: 3.0 }], done: ['walk', 'auto1'] },
  { anim: [], done: ['walk', 'auto1', 'bus'] },
  { anim: [{ leg: 'auto2', at: 1.2, dur: 1.5 }], done: ['walk', 'auto1', 'bus'] },
];

/** The whole route. Scene 4 plans on it; Scene 5 ends back on it. */
export const OVERVIEW: View = { cx: MAP_W / 2, cy: MAP_H / 2, z: 1 };

/**
 * Camera per Scene 5 beat: zoom into the leg being told, then pan sideways to the
 * next one. The journey runs east to west, so every move is a lateral glide left.
 * The last beat pulls back out to the full route after the "CLOSED" stamp lands.
 */
export const JOURNEY_SHOTS: Shots[] = [
  { cx: 1010, cy: 330, z: 2.6 }, // walk: home → auto stand
  { cx: 900, cy: 430, z: 2.3 }, // auto: auto stand → Jubilee Hills bus stop
  { cx: 585, cy: 420, z: 1.8 }, // bus: across to HITEC City
  { cx: 380, cy: 335, z: 2.2 }, // the wait at HITEC City bus stop
  [{ cx: 290, cy: 290, z: 2.6 }, { ...OVERVIEW, at: 4.4, dur: 2.0 }], // last auto, then the whole day
];

/** How much map markers resist the zoom: at 2.6x zoom they grow ~1.5x, not 2.6x. */
const PIN_K = 0.6;

/* ---------------- static city ---------------- */

const ROADS: Pt[][] = [
  [[0, 300], [120, 262], [206, 244], [252, 290], [302, 302], [362, 332], [452, 366], [572, 406], [700, 446], [800, 500], [890, 560], [1000, 640], [1180, 700]],
  [[362, 332], [370, 180], [392, 0]],
  [[362, 332], [340, 520], [300, 790]],
  [[800, 500], [860, 420], [890, 300], [920, 0]],
  [[994, 352], [962, 402], [890, 452], [800, 500]],
  [[994, 352], [1052, 300], [1180, 252]],
  [[1052, 300], [1030, 180], [1060, 0]],
  [[0, 640], [300, 612], [560, 652], [800, 700], [1180, 742]],
  [[572, 406], [560, 250], [540, 0]],
  [[700, 446], [722, 620], [700, 790]],
  [[206, 244], [150, 120], [120, 0]],
  [[0, 470], [200, 430], [340, 440]],
  [[890, 560], [842, 790]],
  [[994, 352], [1100, 430], [1180, 470]],
];

const AREAS: { t: string; p: Pt }[] = [
  { t: 'JUBILEE HILLS', p: [1000, 214] },
  { t: 'MADHAPUR', p: [600, 300] },
  { t: 'HITEC CITY', p: [112, 122] },
  { t: 'KONDAPUR', p: [250, 60] },
  { t: 'GACHIBOWLI', p: [150, 560] },
  { t: 'BANJARA HILLS', p: [1030, 760] },
  { t: 'FILM NAGAR', p: [760, 620] },
];

function City() {
  return (
    <g>
      <rect width={MAP_W} height={MAP_H} fill="var(--map-land)" />
      <defs>
        <pattern id="mapdots" width={28} height={28} patternUnits="userSpaceOnUse">
          <circle cx={2} cy={2} r={1.2} fill="var(--rule-soft)" />
        </pattern>
      </defs>
      <rect width={MAP_W} height={MAP_H} fill="url(#mapdots)" />
      {/* Durgam Cheruvu */}
      <path
        d="M430 470 C462 438 540 448 602 470 C652 488 684 522 642 548 C592 578 500 562 458 540 C420 520 410 492 430 470 Z"
        fill="var(--map-water)"
      />
      <SvgPin x={540} y={516} k={0.5}>
        <text textAnchor="middle" style={{ font: 'italic 500 15px var(--font-mono)', fill: 'var(--blue)', opacity: 0.8 }}>
          Durgam Cheruvu
        </text>
      </SvgPin>
      {/* KBR Park */}
      <ellipse cx={952} cy={610} rx={74} ry={46} fill="var(--map-park)" />
      <SvgPin x={952} y={615} k={0.5}>
        <text textAnchor="middle" style={{ font: '500 14px var(--font-mono)', fill: 'var(--green)', opacity: 0.7, letterSpacing: '0.1em' }}>
          KBR PARK
        </text>
      </SvgPin>
      <ellipse cx={1120} cy={520} rx={44} ry={30} fill="var(--map-park)" />
      {ROADS.map((r, i) => (
        <path key={i} d={d(r)} fill="none" stroke="var(--map-road)" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
      ))}
      {ROADS.map((r, i) => (
        <path key={`c${i}`} d={d(r)} fill="none" stroke="var(--map-road-core)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      ))}
      {AREAS.map((a) => (
        <SvgPin key={a.t} x={a.p[0]} y={a.p[1]} k={0.5}>
          <text textAnchor="middle" style={{ font: '600 16px var(--font-mono)', fill: 'var(--ink-3)', letterSpacing: '0.22em', opacity: 0.75 }}>
            {a.t}
          </text>
        </SvgPin>
      ))}
    </g>
  );
}

/* ---------------- markers ---------------- */

function Place({ p, label, sub, anchor = 'start', dx = 18, dy = -14, tone = 'var(--ink)', ring = 'var(--ink)', delay = 0 }: {
  p: Pt;
  label: string;
  sub?: string;
  anchor?: 'start' | 'end' | 'middle';
  dx?: number;
  dy?: number;
  tone?: string;
  ring?: string;
  delay?: number;
}) {
  return (
    <SvgPin x={p[0]} y={p[1]} k={PIN_K}>
      <motion.g initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay, duration: 0.5, ease: EASE }}>
        <circle r={11} fill="var(--bg)" stroke={ring} strokeWidth={4} />
        <text x={dx} y={dy} textAnchor={anchor} style={{ font: '650 20px var(--font-display)', fill: tone }}>
          {label}
        </text>
        {sub && (
          <text x={dx} y={dy + 22} textAnchor={anchor} style={{ font: '500 15px var(--font-mono)', fill: 'var(--ink-3)', letterSpacing: '0.06em' }}>
            {sub}
          </text>
        )}
      </motion.g>
    </SvgPin>
  );
}

function Badge({ p, text, tone, delay = 0, w }: { p: Pt; text: string; tone: string; delay?: number; w?: number }) {
  const width = w ?? text.length * 11 + 30;
  return (
    <SvgPin x={p[0]} y={p[1]} k={PIN_K}>
      <motion.g initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, duration: 0.5, ease: EASE }}>
        <rect x={-width / 2} y={-18} width={width} height={36} rx={18} fill="var(--bg)" stroke={tone} strokeWidth={2} />
        <text y={6} textAnchor="middle" style={{ font: '700 17px var(--font-mono)', fill: tone }}>
          {text}
        </text>
      </motion.g>
    </SvgPin>
  );
}

function Avatar({ letter, fill = 'var(--green)' }: { letter: string; fill?: string }) {
  return (
    <g>
      <circle r={30} fill={fill} opacity={0.22} />
      <circle r={20} fill={fill} stroke="var(--bg)" strokeWidth={4} />
      <text y={7} textAnchor="middle" style={{ font: '800 19px var(--font-display)', fill: '#000' }}>
        {letter}
      </text>
    </g>
  );
}

/** Keyframes that walk a marker along legs with holds between them. */
function trackFor(anims: { pts: Pt[]; at: number; dur: number }[], startAt: Pt) {
  const xs: number[] = [startAt[0]];
  const ys: number[] = [startAt[1]];
  const ts: number[] = [0];
  let total = 0;
  anims.forEach((a) => {
    const L = len(a.pts);
    xs.push(a.pts[0][0]);
    ys.push(a.pts[0][1]);
    ts.push(a.at);
    let acc = 0;
    for (let i = 1; i < a.pts.length; i++) {
      acc += seg(a.pts[i - 1], a.pts[i]);
      xs.push(a.pts[i][0]);
      ys.push(a.pts[i][1]);
      ts.push(a.at + (acc / L) * a.dur);
    }
    total = a.at + a.dur;
  });
  if (total === 0) return { x: startAt[0], y: startAt[1], transition: { duration: 0 } };
  return { x: xs, y: ys, transition: { duration: total, times: ts.map((t) => t / total), ease: 'easeInOut' as const } };
}

/* ---------------- modes ---------------- */

function LegPath({ l, color, width, at, dur, dashed, opacity = 1 }: { l: Leg; color: string; width: number; at?: number; dur?: number; dashed?: boolean; opacity?: number }) {
  const animated = at !== undefined;
  if (dashed || l.mode === 'walk') {
    return (
      <motion.path
        d={d(l.pts)}
        fill="none"
        stroke={color}
        strokeWidth={l.mode === 'walk' ? 5 : width}
        strokeDasharray={l.mode === 'walk' ? '2 12' : '14 12'}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={animated ? { opacity: 0 } : false}
        animate={{ opacity }}
        transition={{ delay: at ?? 0, duration: dur ?? 0.4 }}
      />
    );
  }
  return (
    <motion.path
      d={d(l.pts)}
      fill="none"
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      initial={animated ? { pathLength: 0, opacity: 1 } : false}
      animate={{ pathLength: 1, opacity }}
      transition={{ delay: at ?? 0, duration: dur ?? 0.8, ease: 'easeInOut' }}
    />
  );
}

function PlanMode() {
  return (
    <g>
      {/* leg colours match the itinerary panel, which carries the distances (no duplicate badges here) */}
      {LEGS.map((l) => {
        const s = PLAN_SCHEDULE[l.id];
        return <LegPath key={l.id} l={l} color={MODE_COLOR[l.mode]} width={7} at={s.at} dur={s.dur} />;
      })}
      <SvgPin x={PLACES.home.p[0]} y={PLACES.home.p[1]} k={PIN_K}>
        <Avatar letter="A" />
      </SvgPin>
    </g>
  );
}

function JourneyMode({ step }: { step: number }) {
  const j = JOURNEY[step];
  const anims = j.anim.map((a) => ({ ...a, pts: leg(a.leg).pts }));
  const doneLegs = j.done.map(leg);
  const animLegs = j.anim.map((a) => leg(a.leg));
  const futureLegs = LEGS.filter((l) => !j.done.includes(l.id) && !j.anim.some((a) => a.leg === l.id));
  const start: Pt = anims.length ? anims[0].pts[0] : PLACES.hitecBus.p;
  const track = trackFor(anims, start);
  const missed = useAt(step === 4 ? 2.9 : undefined);

  return (
    <g>
      {futureLegs.map((l) => (
        <LegPath key={`f-${l.id}`} l={l} color="var(--ink-3)" width={4} dashed opacity={0.45} />
      ))}
      {doneLegs.map((l) => (
        <LegPath key={`d-${l.id}`} l={l} color={MODE_COLOR[l.mode]} width={9} />
      ))}
      {animLegs.map((l, i) => (
        <LegPath key={`a-${l.id}`} l={l} color={MODE_COLOR[l.mode]} width={9} at={j.anim[i].at} dur={j.anim[i].dur} />
      ))}

      {/* incident badges accumulate as the day goes wrong */}
      {step >= 1 && <Badge p={[mid(leg('auto1').pts)[0] + 60, mid(leg('auto1').pts)[1] - 8]} text="₹300" tone="var(--red)" delay={step === 1 ? 2.6 : 0} />}
      {step >= 2 && <Badge p={[mid(leg('bus').pts)[0], mid(leg('bus').pts)[1] - 36]} text="₹30" tone="var(--blue)" delay={step === 2 ? 2.8 : 0} />}
      {step >= 3 && (
        <Badge p={[PLACES.hitecBus.p[0] + 80, PLACES.hitecBus.p[1] - 64]} text="65 min wait" tone="var(--amber)" delay={step === 3 ? 4.4 : 0} />
      )}
      {step >= 4 && <Badge p={[mid(leg('auto2').pts)[0] + 10, mid(leg('auto2').pts)[1] + 40]} text="₹370" tone="var(--red)" delay={2.0} />}

      {step === 3 && <RefusingAutos />}

      {step === 4 && missed && (
        <SvgPin x={PLACES.office.p[0]} y={PLACES.office.p[1]} k={PIN_K}>
          <motion.g initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.45, ease: EASE }}>
            <circle r={30} fill="var(--red-dim)" stroke="var(--red)" strokeWidth={3} />
            <path d="M-11 -11 l22 22 M11 -11 l-22 22" stroke="var(--red)" strokeWidth={5} strokeLinecap="round" />
          </motion.g>
        </SvgPin>
      )}

      <motion.g initial={{ x: start[0], y: start[1] }} animate={{ x: track.x, y: track.y }} transition={track.transition}>
        <SvgPin k={PIN_K}>
          {step === 3 && (
            <motion.circle r={30} fill="none" stroke="var(--amber)" strokeWidth={3} initial={{ scale: 1, opacity: 0.8 }} animate={{ scale: 2.6, opacity: 0 }} transition={{ duration: 1.6, repeat: Infinity }} />
          )}
          <Avatar letter="A" fill={step >= 3 ? 'var(--amber)' : 'var(--green)'} />
        </SvgPin>
      </motion.g>
    </g>
  );
}

/** Scene 5, the wait: autos slow down, refuse, drive off. */
function RefusingAutos() {
  const [bx, by] = PLACES.hitecBus.p;
  const passes = [
    { at: 1.2, from: [bx + 260, by + 110] as Pt, to: [bx - 250, by - 60] as Pt },
    { at: 2.4, from: [bx - 240, by + 140] as Pt, to: [bx + 260, by - 80] as Pt },
    { at: 3.6, from: [bx + 40, by - 260] as Pt, to: [bx - 30, by + 300] as Pt },
  ];
  return (
    <g>
      {passes.map((p, i) => (
        <motion.g
          key={i}
          initial={{ x: p.from[0], y: p.from[1], opacity: 0 }}
          animate={{ x: [p.from[0], bx + (p.from[0] > bx ? 50 : -50), bx + (p.from[0] > bx ? 50 : -50), p.to[0]], y: [p.from[1], by + 10, by + 10, p.to[1]], opacity: [0, 1, 1, 0] }}
          transition={{ delay: p.at, duration: 2.2, times: [0, 0.35, 0.6, 1], ease: 'easeInOut' }}
        >
          <rect x={-20} y={-14} width={40} height={28} rx={8} fill="var(--amber)" />
          <circle cx={-10} cy={15} r={5} fill="var(--bg)" stroke="var(--amber)" strokeWidth={2} />
          <circle cx={10} cy={15} r={5} fill="var(--bg)" stroke="var(--amber)" strokeWidth={2} />
          <motion.g initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 1, 0] }} transition={{ delay: p.at + 0.7, duration: 1.0, times: [0, 0.1, 0.8, 1] }}>
            <rect x={-26} y={-58} width={52} height={34} rx={10} fill="var(--red)" />
            <path d="M-12 -49 l24 16 M12 -49 l-24 16" stroke="#fff" strokeWidth={4} strokeLinecap="round" />
          </motion.g>
        </motion.g>
      ))}
    </g>
  );
}

/* deterministic "random" ride pings for the live city */
const PINGS: Pt[] = [
  [120, 262], [252, 290], [452, 366], [572, 406], [700, 446], [890, 560], [1000, 640], [370, 180], [340, 520],
  [860, 420], [962, 402], [1052, 300], [1030, 180], [300, 612], [560, 652], [800, 700], [560, 250], [722, 620],
  [150, 120], [200, 430], [1100, 430], [842, 760], [1120, 260], [80, 640],
];

const FLOWS: Pt[][] = [ROADS[0], [...ROADS[3]].reverse(), ROADS[7], [...ROADS[0]].reverse(), ROADS[2], ROADS[8]];

function LiveMode() {
  return (
    <g>
      {FLOWS.map((pts, i) => {
        const L = len(pts);
        let acc = 0;
        const times = pts.map((p, k) => {
          if (k) acc += seg(pts[k - 1], p);
          return acc / L;
        });
        return (
          <motion.g
            key={`f${i}`}
            initial={{ x: pts[0][0], y: pts[0][1], opacity: 0 }}
            animate={{ x: pts.map((p) => p[0]), y: pts.map((p) => p[1]), opacity: [0, 1, 1, 0] }}
            transition={{
              x: { duration: 6 + i, times, repeat: Infinity, ease: 'linear', delay: i * 0.5 },
              y: { duration: 6 + i, times, repeat: Infinity, ease: 'linear', delay: i * 0.5 },
              opacity: { duration: 6 + i, times: [0, 0.05, 0.95, 1], repeat: Infinity, delay: i * 0.5 },
            }}
          >
            <circle r={8} fill="var(--green)" />
            <circle r={16} fill="var(--green)" opacity={0.2} />
          </motion.g>
        );
      })}
      {PINGS.map((p, i) => (
        <g key={i} transform={`translate(${p[0]} ${p[1]})`}>
          <motion.circle
            r={6}
            fill="var(--green)"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: [0, 1.2, 1], opacity: 1 }}
            transition={{ delay: 0.4 + i * 0.18, duration: 0.5 }}
          />
          <motion.circle
            r={6}
            fill="none"
            stroke="var(--green)"
            strokeWidth={2}
            initial={{ scale: 1, opacity: 0 }}
            animate={{ scale: [1, 4], opacity: [0.8, 0] }}
            transition={{ delay: 0.4 + i * 0.18, duration: 1.8, repeat: Infinity, repeatDelay: 1.5 + (i % 5) * 0.6 }}
          />
        </g>
      ))}
    </g>
  );
}

function RideEaseMode() {
  const pickup = PLACES.jhBus.p;
  const drop = RIDE_ROUTE[RIDE_ROUTE.length - 1];
  const assigned = useAt(BOOKING.assignedAt);
  const m = mid(RIDE_ROUTE);
  return (
    <g>
      <motion.path
        d={d(RIDE_ROUTE)}
        fill="none"
        stroke="var(--green)"
        strokeWidth={22}
        strokeOpacity={0.18}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ delay: BOOKING.routeAt, duration: 1.2, ease: 'easeInOut' }}
      />
      <motion.path
        d={d(RIDE_ROUTE)}
        fill="none"
        stroke="var(--green)"
        strokeWidth={9}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ delay: BOOKING.routeAt, duration: 1.2, ease: 'easeInOut' }}
      />
      <Badge p={[m[0] + 20, m[1] - 48]} text="9.2 km" tone="var(--green)" delay={BOOKING.routeAt + 1.0} />
      <Place p={pickup} label="Pickup" sub="Jubilee Hills Check Post" dx={26} dy={48} ring="var(--green)" delay={0.3} />
      <Place p={drop} label="Drop" sub="HITEC City, Cyber Towers" dx={0} dy={-50} anchor="middle" ring="var(--green)" delay={BOOKING.dropTypeAt + 0.9} />
      <SvgPin x={pickup[0]} y={pickup[1]} k={PIN_K}>
        <Avatar letter="K" fill="var(--blue)" />
      </SvgPin>
      <AnimatePresence>
        {assigned && (
          <motion.g
            key="driver"
            initial={{ x: 905, y: 260, opacity: 0 }}
            animate={{ x: [905, 872, 846], y: [260, 380, 440], opacity: [0, 1, 1] }}
            transition={{ duration: 2.4, ease: EASE }}
          >
            <rect x={-22} y={-15} width={44} height={30} rx={9} fill="var(--amber)" stroke="var(--bg)" strokeWidth={3} />
            <circle cx={-11} cy={16} r={5} fill="var(--bg)" stroke="var(--amber)" strokeWidth={2} />
            <circle cx={11} cy={16} r={5} fill="var(--bg)" stroke="var(--amber)" strokeWidth={2} />
          </motion.g>
        )}
      </AnimatePresence>
    </g>
  );
}

export function CityMap({ mode, step = 0, runId }: CityMapProps) {
  const showTrip = mode === 'plan' || mode === 'journey';
  const shots = mode === 'journey' ? JOURNEY_SHOTS[step] : OVERVIEW;
  return (
    <div className="card" style={{ width: MAP_W, height: MAP_H, overflow: 'hidden', borderRadius: 28, position: 'relative' }}>
      {/* the map is one world: the camera zooms into each leg and pans between them */}
      <Camera width={MAP_W} height={MAP_H} shots={shots} bounds={{ x0: 0, y0: 0, x1: MAP_W, y1: MAP_H }}>
        <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} width={MAP_W} height={MAP_H} style={{ display: 'block', position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
          <City />
          <AnimatePresence>
            {showTrip && (
              <motion.g key="trip-places" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <Place p={PLACES.home.p} label="Home" sub="Jubilee Hills" dx={0} dy={-46} anchor="middle" delay={0.2} />
                <Place p={PLACES.autoStand.p} label="Auto stand" dx={22} dy={40} />
                <Place p={PLACES.jhBus.p} label="Jubilee Hills" sub="Bus Stop" dx={24} dy={44} delay={0.1} />
                <Place p={PLACES.hitecBus.p} label="HITEC City" sub="Bus Stop" dx={-22} dy={56} anchor="end" delay={0.1} />
                <Place
                  p={PLACES.office.p}
                  label="Interview"
                  sub="Deloitte · 10:30 AM"
                  dx={0}
                  dy={-64}
                  anchor="middle"
                  ring={mode === 'journey' && step === 4 ? 'var(--red)' : 'var(--green)'}
                  delay={0.2}
                />
              </motion.g>
            )}
          </AnimatePresence>
          {/* keyed swap: finished legs redraw statically, so beat changes are seamless */}
          <g key={`${mode}-${mode === 'journey' ? step : 0}-${runId}`}>
            {mode === 'plan' && <PlanMode />}
            {mode === 'journey' && <JourneyMode step={step} />}
            {mode === 'live' && <LiveMode />}
            {mode === 'rideease' && <RideEaseMode />}
          </g>
        </svg>
      </Camera>
    </div>
  );
}
