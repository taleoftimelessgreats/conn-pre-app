import type { ReactNode } from 'react';

/**
 * The Pharmacovigilance world: one continuous strip, left to right, in world px.
 * The story walks and pans through it; nothing is ever a separate screen.
 *
 *   HOME 0–1920 · STREET 1920–2880 · CLINIC 2880–4800 · CITY 4800–8000
 *   (the MAH headquarters right after the clinic, so the report flies straight
 *   to it; the police station for the Scene 6 analogy sits beyond the MAH)
 *   INDUSTRY 8000–10000 · LADDER 10000–12000 (tall) · AI LAB 12000–14000
 *
 * Ground level is y = 900 everywhere. Rooms are drawn as cutaways.
 */

export const FLOOR = 900;
export const WORLD = { x0: -200, y0: -1600, x1: 14200, y1: 1500 };

/* ---- anchor points the scenes use (feet positions, props, camera targets) ---- */
export const P = {
  // home
  bedFeet: { x: 1150, y: 690 },
  bedHead: { x: 725, y: 690 },
  homeStand: { x: 1450, y: FLOOR },
  table: { x: 1350, y: 760 },
  clock: { x: 960, y: 290 },
  homeDoor: { x: 1760, y: FLOOR },
  // clinic
  clinicPatient: { x: 3600, y: FLOOR },
  doctor: { x: 4120, y: FLOOR },
  clinicDesk: { x: 4050, y: 690 },
  // city
  mah: { x0: 5000, x1: 6400, y0: 80, y1: FLOOR },
  safetyFloor: { x0: 5040, x1: 6360, y0: 380, y1: 760 },
  dsa: { x: 5260, y: 760 },
  monitor: { x0: 5400, y0: 516, x1: 5592, y1: 624 },
  inbox: { x: 5625, y: 640 },
  policeRoom: { x0: 6740, x1: 7560, y0: 470, y1: FLOOR },
  citizen: { x: 7000, y: FLOOR },
  officer: { x: 7360, y: FLOOR },
  caseBoard: { x: 7170, y: 585 },
  // ladder
  ladderX: 10500,
  levels: [900, 480, 60, -360, -780, -1200],
  // ai lab
  labDsa: { x: 12460, y: FLOOR },
  bot: { x: 13230, y: 560 },
};

export const MONITOR_CENTER = { x: (P.monitor.x0 + P.monitor.x1) / 2, y: (P.monitor.y0 + P.monitor.y1) / 2 };

/** Towers in the industry skyline: [x, width, top]. Windows light up in Scene 9. */
export const TOWERS: [number, number, number][] = [
  [8060, 220, 430],
  [8320, 170, 300],
  [8530, 250, 210],
  [8820, 200, 360],
  [9060, 240, 250],
  [9340, 190, 410],
  [9570, 280, 290],
  [9880, 110, 470],
];

export const towerWindows = (t: [number, number, number]) => {
  const [x, w, top] = t;
  const cols = Math.floor((w - 30) / 34);
  const rows = Math.floor((FLOOR - top - 70) / 44);
  const out: { x: number; y: number }[] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) out.push({ x: x + 22 + c * 34, y: top + 30 + r * 44 });
  return out;
};

const S = {
  wall: 'var(--surface)',
  wall2: 'var(--bg-2)',
  floor: 'var(--surface-2)',
  furn: 'var(--surface-3)',
  line: 'var(--rule)',
  soft: 'var(--rule-soft)',
  glass: 'var(--blue-dim)',
};

const mono = (size: number, weight = 600, fill = 'var(--ink-3)', spacing = '0.16em') => ({ font: `${weight} ${size}px var(--font-mono)`, fill, letterSpacing: spacing });

/** Cutaway room: back wall, ceiling slab, floor slab, side walls. */
function Room({ x0, x1, y0, y1 = FLOOR, children }: { x0: number; x1: number; y0: number; y1?: number; children?: ReactNode }) {
  return (
    <g>
      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill={S.wall} />
      <rect x={x0} y={y1 - 6} width={x1 - x0} height={6} fill={S.line} />
      {children}
      <rect x={x0 - 24} y={y0 - 24} width={x1 - x0 + 48} height={24} rx={4} fill={S.furn} />
      <rect x={x0 - 24} y={y0} width={24} height={y1 - y0} fill={S.furn} />
      <rect x={x1} y={y0} width={24} height={y1 - y0} fill={S.furn} />
    </g>
  );
}

function Roof({ x0, x1, y }: { x0: number; x1: number; y: number }) {
  const mid = (x0 + x1) / 2;
  return <path d={`M${x0 - 60} ${y} L${mid} ${y - 210} L${x1 + 60} ${y} Z`} fill={S.floor} stroke={S.line} strokeWidth={4} strokeLinejoin="round" />;
}

function Window({ x, y, w, h, night }: { x: number; y: number; w: number; h: number; night?: boolean }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={8} fill={S.glass} stroke={S.line} strokeWidth={6} />
      <path d={`M${x + w / 2} ${y} V${y + h} M${x} ${y + h / 2} H${x + w}`} stroke={S.line} strokeWidth={5} />
      {night && <circle cx={x + w * 0.72} cy={y + h * 0.28} r={22} fill="var(--ink-3)" opacity={0.5} />}
    </g>
  );
}

function Door({ x, w = 160, h = 480 }: { x: number; w?: number; h?: number }) {
  return (
    <g>
      <rect x={x} y={FLOOR - h} width={w} height={h} rx={6} fill={S.furn} stroke={S.line} strokeWidth={5} />
      <rect x={x + 22} y={FLOOR - h + 30} width={w - 44} height={h * 0.38} rx={6} fill="none" stroke={S.soft} strokeWidth={4} />
      <circle cx={x + w - 26} cy={FLOOR - h / 2 + 10} r={8} fill="var(--ink-3)" />
    </g>
  );
}

function Home() {
  return (
    <g>
      <Roof x0={40} x1={1880} y={60} />
      <Room x0={40} x1={1880} y0={60}>
        <Window x={200} y={220} w={280} h={280} night />
        {/* wall clock: hands are drawn by Scene 3's world layer when they need to move */}
        <circle cx={P.clock.x} cy={P.clock.y} r={58} fill={S.wall2} stroke={S.line} strokeWidth={6} />
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => (
          <rect key={i} x={P.clock.x - 2} y={P.clock.y - 50} width={4} height={i % 3 ? 7 : 12} fill="var(--ink-3)" transform={`rotate(${i * 30} ${P.clock.x} ${P.clock.y})`} />
        ))}
        {/* 9:00 in the morning */}
        <path d={`M${P.clock.x} ${P.clock.y} h-28 M${P.clock.x} ${P.clock.y} v-42`} stroke="var(--ink)" strokeWidth={6} strokeLinecap="round" />
        {/* bed */}
        <rect x={560} y={560} width={30} height={240} rx={8} fill={S.furn} />
        <rect x={590} y={700} width={640} height={62} rx={14} fill={S.floor} stroke={S.line} strokeWidth={3} />
        <rect x={570} y={760} width={672} height={40} rx={8} fill={S.furn} />
        <rect x={590} y={800} width={22} height={100} fill={S.furn} />
        <rect x={1210} y={800} width={22} height={100} fill={S.furn} />
        <ellipse cx={715} cy={712} rx={78} ry={30} fill="var(--ink-2)" opacity={0.85} />
        {/* side table */}
        <rect x={1290} y={P.table.y} width={130} height={16} rx={4} fill={S.furn} />
        <rect x={1302} y={P.table.y + 16} width={14} height={124} fill={S.furn} />
        <rect x={1394} y={P.table.y + 16} width={14} height={124} fill={S.furn} />
        <path d="M1316 716 L1342 716 L1338 760 L1320 760 Z" fill={S.glass} stroke={S.line} strokeWidth={3} />
        <Door x={1680} />
        <ellipse cx={960} cy={FLOOR + 2} rx={300} ry={10} fill={S.soft} />
      </Room>
    </g>
  );
}

function Street() {
  return (
    <g>
      {/* pharmacy: where Ravi picks up the tablets */}
      <rect x={2040} y={470} width={480} height={430} fill={S.floor} stroke={S.line} strokeWidth={4} />
      <rect x={2020} y={440} width={520} height={40} rx={6} fill={S.furn} />
      <path d="M2040 520 h480 l-24 50 h-432 Z" fill="var(--green-dim)" stroke="var(--green)" strokeWidth={3} />
      <text x={2280} y={505} textAnchor="middle" style={mono(24, 700, 'var(--green)', '0.3em')}>
        PHARMACY
      </text>
      <rect x={2090} y={610} width={180} height={210} rx={6} fill={S.glass} stroke={S.line} strokeWidth={4} />
      {[0, 1, 2].map((r) => (
        <rect key={r} x={2100} y={650 + r * 60} width={160} height={6} fill={S.line} />
      ))}
      <Door x={2320} w={150} h={290} />
      <g transform="translate(2215 600)">
        <rect x={-14} y={-40} width={28} height={80} rx={4} fill="var(--green)" />
        <rect x={-40} y={-14} width={80} height={28} rx={4} fill="var(--green)" />
      </g>
      {/* lamp + tree */}
      <rect x={2618} y={420} width={10} height={480} fill={S.furn} />
      <path d="M2623 420 q40 -20 70 6" stroke={S.furn} strokeWidth={10} fill="none" strokeLinecap="round" />
      <circle cx={2696} cy={432} r={12} fill="var(--amber)" opacity={0.6} />
      <rect x={2774} y={640} width={22} height={260} fill={S.furn} />
      <circle cx={2785} cy={600} r={86} fill="var(--green-dim)" />
      <circle cx={2730} cy={650} r={56} fill="var(--green-dim)" />
      <circle cx={2846} cy={646} r={60} fill="var(--green-dim)" />
    </g>
  );
}

function Clinic() {
  return (
    <g>
      <Roof x0={2920} x1={4760} y={60} />
      <Room x0={2920} x1={4760} y0={60}>
        <Door x={2960} />
        <Window x={3200} y={230} w={260} h={250} />
        {/* eye chart */}
        <rect x={3560} y={240} width={130} height={190} rx={6} fill={S.wall2} stroke={S.line} strokeWidth={4} />
        {[34, 26, 20, 15, 11].map((s, i) => (
          <rect key={i} x={3625 - s * 1.5} y={262 + i * 32} width={s * 3} height={s * 0.6} rx={2} fill="var(--ink-3)" />
        ))}
        {/* clinic plaque */}
        <rect x={3880} y={196} width={480} height={86} rx={12} fill={S.wall2} stroke={S.line} strokeWidth={4} />
        <g transform="translate(3930 239)">
          <rect x={-8} y={-22} width={16} height={44} rx={3} fill="var(--green)" />
          <rect x={-22} y={-8} width={44} height={16} rx={3} fill="var(--green)" />
        </g>
        <text x={3972} y={234} style={mono(24, 700, 'var(--ink)', '0.06em')}>
          City Care Clinic
        </text>
        <text x={3972} y={264} style={mono(16, 500, 'var(--ink-3)', '0.12em')}>
          GENERAL PHYSICIAN
        </text>
        {/* medicine cabinet */}
        <rect x={4450} y={300} width={240} height={330} rx={8} fill={S.wall2} stroke={S.line} strokeWidth={4} />
        {[0, 1, 2].map((r) => (
          <g key={r}>
            <rect x={4460} y={400 + r * 90} width={220} height={6} fill={S.line} />
            {[0, 1, 2, 3, 4].map((c) => (
              <rect key={c} x={4472 + c * 42} y={352 + r * 90} width={22} height={46} rx={5} fill={c % 2 ? 'var(--blue-dim)' : 'var(--green-dim)'} />
            ))}
          </g>
        ))}
        {/* patient chair */}
        <rect x={3420} y={700} width={110} height={18} rx={6} fill={S.furn} />
        <rect x={3420} y={590} width={18} height={128} rx={6} fill={S.furn} />
        <rect x={3430} y={718} width={12} height={182} fill={S.furn} />
        <rect x={3508} y={718} width={12} height={182} fill={S.furn} />
        {/* desk top (the front panel is in the foreground, over the doctor) */}
        <rect x={3800} y={P.clinicDesk.y} width={500} height={22} rx={6} fill={S.furn} />
        <rect x={3830} y={640} width={90} height={50} rx={4} fill={S.wall2} stroke={S.line} strokeWidth={3} />
        <rect x={4210} y={626} width={14} height={64} rx={4} fill="var(--ink-3)" />
        <path d="M4217 626 l40 -20" stroke="var(--ink-3)" strokeWidth={8} strokeLinecap="round" />
      </Room>
    </g>
  );
}

function PoliceStation() {
  const r = P.policeRoom;
  return (
    <g>
      <rect x={r.x0 - 40} y={380} width={r.x1 - r.x0 + 80} height={FLOOR - 380} fill={S.floor} stroke={S.line} strokeWidth={4} />
      <rect x={r.x0 - 60} y={370} width={r.x1 - r.x0 + 120} height={24} rx={6} fill={S.furn} />
      <text x={(r.x0 + r.x1) / 2} y={440} textAnchor="middle" style={mono(30, 700, 'var(--ink)', '0.3em')}>
        POLICE STATION
      </text>
      <rect x={(r.x0 + r.x1) / 2 - 60} y={330} width={56} height={22} rx={6} fill="var(--blue)" />
      <rect x={(r.x0 + r.x1) / 2 + 4} y={330} width={56} height={22} rx={6} fill="var(--red)" />
      <Room x0={r.x0} x1={r.x1} y0={r.y0}>
        <g transform={`translate(${r.x0 - 5040} 0)`}>
          {/* murder board: photos joined by red string */}
          <rect x={5380} y={520} width={180} height={130} rx={6} fill={S.wall2} stroke={S.line} strokeWidth={4} />
          <rect x={5394} y={532} width={44} height={38} rx={3} fill="var(--amber-dim)" />
          <rect x={5500} y={536} width={44} height={38} rx={3} fill="var(--blue-dim)" />
          <rect x={5446} y={596} width={44} height={38} rx={3} fill="var(--surface-3)" />
          <path d="M5416 551 L5468 615 L5522 555 L5416 551" fill="none" stroke="var(--red)" strokeWidth={3} />
          {[5416, 5522, 5468].map((x, i) => (
            <circle key={x} cx={x} cy={[551, 555, 615][i]} r={5} fill="var(--red)" />
          ))}
          {/* counter on the left, officer desk top on the right (front panel is foreground) */}
          <rect x={5060} y={740} width={150} height={160} rx={6} fill={S.furn} />
          <rect x={5520} y={760} width={300} height={16} rx={4} fill={S.furn} />
          <rect x={5560} y={724} width={70} height={36} rx={3} fill="var(--amber-dim)" stroke="var(--amber)" strokeWidth={2} />
        </g>
      </Room>
    </g>
  );
}

function MahTower() {
  const m = P.mah;
  const f = P.safetyFloor;
  const cols = 9;
  return (
    <g>
      <rect x={m.x0} y={m.y0} width={m.x1 - m.x0} height={FLOOR - m.y0} fill={S.floor} stroke={S.line} strokeWidth={4} />
      {/* crown + name */}
      <rect x={m.x0 - 20} y={m.y0 - 20} width={m.x1 - m.x0 + 40} height={26} rx={6} fill={S.furn} />
      <g transform={`translate(${m.x0 + 70} 125)`}>
        <rect x={-30} y={-16} width={60} height={32} rx={16} fill="var(--green)" />
        <rect x={0} y={-16} width={30} height={32} rx={0} fill="var(--green-3)" opacity={0.6} />
      </g>
      <text x={m.x0 + 124} y={136} style={mono(32, 800, 'var(--ink)', '0.18em')}>
        PHARMA COMPANY
      </text>
      {/* upper floors */}
      {[0, 1, 2, 3].map((r) =>
        Array.from({ length: cols }).map((_, c) => (
          <rect key={`${r}-${c}`} x={m.x0 + 40 + c * 148} y={176 + r * 50} width={120} height={30} rx={4} fill={S.glass} opacity={0.8} />
        )),
      )}
      {/* drug safety floor (cutaway) */}
      <Room x0={f.x0} x1={f.x1} y0={f.y0} y1={f.y1}>
        <g transform={`translate(${m.x0 - 6300} 0)`}>
          <text x={7080} y={448} style={mono(22, 700, 'var(--green)', '0.22em')}>
            DRUG SAFETY TEAM
          </text>
          {/* Priya's desk */}
          <rect x={6640} y={650} width={330} height={16} rx={4} fill={S.furn} />
          <rect x={6656} y={666} width={12} height={94} fill={S.furn} />
          <rect x={6940} y={666} width={12} height={94} fill={S.furn} />
          {/* colleagues' desks */}
          {[7120, 7400].map((x) => (
            <g key={x}>
              <rect x={x} y={650} width={220} height={14} rx={4} fill={S.furn} />
              <rect x={x + 14} y={664} width={10} height={96} fill={S.furn} />
              <rect x={x + 196} y={664} width={10} height={96} fill={S.furn} />
              <rect x={x + 60} y={560} width={110} height={70} rx={6} fill="#111513" stroke={S.line} strokeWidth={3} />
              <rect x={x + 108} y={630} width={12} height={20} fill="#111513" />
            </g>
          ))}
        </g>
        {/* monitor facing us (world anchors from P) */}
        <rect x={P.monitor.x0 - 10} y={P.monitor.y0 - 10} width={P.monitor.x1 - P.monitor.x0 + 20} height={P.monitor.y1 - P.monitor.y0 + 20} rx={8} fill="#111513" stroke={S.line} strokeWidth={3} />
        <rect x={MONITOR_CENTER.x - 6} y={P.monitor.y1 + 10} width={12} height={16} fill="#111513" />
        <rect x={MONITOR_CENTER.x - 34} y={646} width={68} height={6} rx={3} fill="#111513" />
        <MonitorScreen />
        {/* inbox tray */}
        <path d={`M${P.inbox.x - 28} ${P.inbox.y - 14} h56 l-6 14 h-44 Z`} fill={S.wall2} stroke={S.line} strokeWidth={3} />
      </Room>
      {/* lobby */}
      <rect x={m.x0} y={760} width={m.x1 - m.x0} height={20} fill={S.furn} />
      <rect x={(m.x0 + m.x1) / 2 - 100} y={800} width={200} height={100} rx={4} fill={S.glass} stroke={S.line} strokeWidth={4} />
      <path d={`M${(m.x0 + m.x1) / 2} 800 V900`} stroke={S.line} strokeWidth={4} />
    </g>
  );
}

/** What is on Priya's screen before the camera dives in (matches the Vigil layout). */
function MonitorScreen() {
  const { x0, y0, x1, y1 } = P.monitor;
  const w = x1 - x0;
  return (
    <g>
      <rect x={x0} y={y0} width={w} height={y1 - y0} fill="var(--bg)" />
      <rect x={x0} y={y0} width={w} height={9} fill="var(--surface-2)" />
      <circle cx={x0 + 6} cy={y0 + 4.5} r={2.5} fill="var(--green)" />
      <rect x={x0} y={y0 + 9} width={30} height={y1 - y0 - 9} fill="var(--surface)" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={x0 + 5} y={y0 + 17 + i * 13} width={20} height={4} rx={2} fill={i < 2 ? 'var(--green)' : 'var(--rule)'} />
      ))}
      <rect x={x0 + 38} y={y0 + 16} width={70} height={84} rx={3} fill="var(--surface)" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <rect key={i} x={x0 + 44} y={y0 + 24 + i * 10} width={i % 3 === 1 ? 40 : 56} height={3} rx={1.5} fill="var(--rule)" />
      ))}
      <rect x={x0 + 114} y={y0 + 16} width={72} height={84} rx={3} fill="var(--surface)" />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={x0 + 120} y={y0 + 24 + i * 14} width={60} height={8} rx={2} fill={i < 3 ? 'var(--green-dim)' : 'var(--surface-3)'} />
      ))}
    </g>
  );
}

function City() {
  const back: [number, number, number][] = [
    [4830, 130, 560], [6430, 120, 600], [7660, 150, 540], [7840, 130, 600],
  ];
  return (
    <g>
      {back.map(([x, w, top], i) => (
        <rect key={i} x={x} y={top} width={w} height={FLOOR - top} fill={S.wall2} stroke={S.soft} strokeWidth={3} />
      ))}
      <MahTower />
      <PoliceStation />
      {/* trees */}
      {[6560, 7720].map((x) => (
        <g key={x}>
          <rect x={x - 8} y={760} width={16} height={140} fill={S.furn} />
          <circle cx={x} cy={740} r={46} fill="var(--green-dim)" />
        </g>
      ))}
    </g>
  );
}

function Industry() {
  return (
    <g>
      {TOWERS.map((t, i) => (
        <g key={i}>
          <rect x={t[0]} y={t[2]} width={t[1]} height={FLOOR - t[2]} fill={S.floor} stroke={S.line} strokeWidth={4} />
          {towerWindows(t).map((w, k) => (
            <rect key={k} x={w.x} y={w.y} width={20} height={24} rx={3} fill={S.soft} />
          ))}
        </g>
      ))}
    </g>
  );
}

function Ladder() {
  const x = P.ladderX;
  const top = P.levels[P.levels.length - 1] - 200;
  const rungs = [];
  for (let y = FLOOR - 40; y > top + 20; y -= 60) rungs.push(y);
  return (
    <g>
      {/* platforms: one per role */}
      {P.levels.slice(1).map((y) => (
        <g key={y}>
          <rect x={x + 70} y={y} width={1130} height={16} rx={6} fill={S.furn} />
          <rect x={x + 1180} y={y + 16} width={14} height={120} fill={S.furn} opacity={0.6} />
        </g>
      ))}
      <rect x={x - 70} y={top} width={18} height={FLOOR - top} rx={8} fill="var(--ink-3)" />
      <rect x={x + 52} y={top} width={18} height={FLOOR - top} rx={8} fill="var(--ink-3)" />
      {rungs.map((y) => (
        <rect key={y} x={x - 60} y={y} width={120} height={10} rx={5} fill="var(--ink-3)" />
      ))}
      {/* summit flag */}
      <rect x={x - 4} y={top - 120} width={8} height={120} fill="var(--ink-3)" />
      <path d={`M${x + 4} ${top - 120} l90 26 l-90 26 Z`} fill="var(--green)" />
    </g>
  );
}

function AiLab() {
  return (
    <g>
      <Room x0={12040} x1={13960} y0={200}>
        <Window x={12160} y={330} w={300} h={240} />
        <text x={12720} y={300} style={mono(22, 700, 'var(--green)', '0.22em')}>
          DRUG SAFETY · 2030
        </text>
        {/* shared desk */}
        <rect x={12560} y={720} width={520} height={18} rx={6} fill={S.furn} />
        <rect x={12580} y={738} width={14} height={162} fill={S.furn} />
        <rect x={13046} y={738} width={14} height={162} fill={S.furn} />
        <rect x={12640} y={580} width={220} height={130} rx={8} fill="#111513" stroke={S.line} strokeWidth={3} />
        <rect x={12652} y={592} width={196} height={106} rx={4} fill="var(--bg)" />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={12666} y={606 + i * 22} width={i === 1 ? 120 : 160} height={10} rx={4} fill={i === 0 ? 'var(--green-dim)' : 'var(--rule)'} />
        ))}
        <rect x={12744} y={710} width={12} height={12} fill="#111513" />
      </Room>
    </g>
  );
}

/** The AI assistant: a floating lens with a soft green halo. */
export function AiBot({ size = 1 }: { size?: number }) {
  return (
    <g transform={`scale(${size})`}>
      <circle r={120} fill="var(--green)" opacity={0.08} />
      <circle r={86} fill="var(--surface-2)" stroke="var(--green)" strokeWidth={6} />
      <rect x={-56} y={-26} width={112} height={52} rx={26} fill="var(--bg)" />
      <circle cx={-22} cy={0} r={9} fill="var(--green)" className="char-buzz" />
      <circle cx={22} cy={0} r={9} fill="var(--green)" className="char-buzz" />
      <path d="M0 -86 V-118" stroke="var(--green)" strokeWidth={6} strokeLinecap="round" />
      <circle cy={-124} r={10} fill="var(--green)" />
    </g>
  );
}

/** Everything static, behind the characters. */
export function World() {
  return (
    <svg
      viewBox={`${WORLD.x0} ${WORLD.y0} ${WORLD.x1 - WORLD.x0} ${WORLD.y1 - WORLD.y0}`}
      width={WORLD.x1 - WORLD.x0}
      height={WORLD.y1 - WORLD.y0}
      style={{ position: 'absolute', left: WORLD.x0, top: WORLD.y0, overflow: 'visible' }}
      aria-hidden
    >
      {/* ground under the whole strip */}
      <rect x={WORLD.x0} y={FLOOR} width={WORLD.x1 - WORLD.x0} height={WORLD.y1 - FLOOR} fill={S.wall2} />
      <rect x={WORLD.x0} y={FLOOR} width={WORLD.x1 - WORLD.x0} height={6} fill={S.line} />
      <Home />
      <Street />
      <Clinic />
      <City />
      <Industry />
      <Ladder />
      <AiLab />
      <g transform={`translate(${P.bot.x} ${P.bot.y})`}>
        {/* CSS transform on an inner group: it would override the translate attribute if put on the same <g> */}
        <g className="pv-float">
          <AiBot />
        </g>
      </g>
    </svg>
  );
}

/** Drawn over the characters: the blanket, desk fronts. */
export function Foreground() {
  return (
    <svg
      viewBox={`${WORLD.x0} ${WORLD.y0} ${WORLD.x1 - WORLD.x0} ${WORLD.y1 - WORLD.y0}`}
      width={WORLD.x1 - WORLD.x0}
      height={WORLD.y1 - WORLD.y0}
      style={{ position: 'absolute', left: WORLD.x0, top: WORLD.y0, overflow: 'visible', pointerEvents: 'none' }}
      aria-hidden
    >
      {/* blanket */}
      <path d="M756 628 Q756 610 774 610 L1222 610 Q1240 610 1240 628 L1240 772 L756 772 Z" fill="#7fa6bd" />
      <path d="M756 662 L1240 662" stroke="#5d8399" strokeWidth={6} />
      {/* clinic desk front */}
      <rect x={3810} y={712} width={480} height={188} rx={6} fill="var(--surface-3)" stroke="var(--rule)" strokeWidth={3} />
      <rect x={3850} y={760} width={160} height={8} rx={4} fill="var(--rule)" />
      {/* police officer desk front */}
      <rect x={P.officer.x - 130} y={776} width={280} height={124} rx={4} fill="var(--surface-3)" stroke="var(--rule)" strokeWidth={3} />
    </svg>
  );
}
