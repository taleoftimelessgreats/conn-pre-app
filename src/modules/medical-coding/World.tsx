import { memo } from 'react';
import { AiBot, Door, FLOOR, Ladder, Room, S, Window, mono } from '../../components/worldArt';

/**
 * The Medical Coding world: one continuous strip, left to right, in world px.
 *
 *   CITY HOSPITAL 0–5000 (registration · consultation · lab · pharmacy)
 *   SIGNPOST 5360 (India ← | → insured countries)
 *   LAKESIDE MEDICAL CENTER 5740–8220 (clinic + the billing & coding office)
 *   INSURER 8600–10000 · SUPERMARKET 10500–11900
 *   LADDER 12700– (tall) · AI LAB 14240–16160
 *
 * Ground level is y = 900 everywhere. Rooms are drawn as cutaways.
 */

export { FLOOR };
export const WORLD = { x0: -300, y0: -1600, x1: 16400, y1: 1500 };

const ROOM_TOP = 130;

/* ---- anchor points the scenes use (feet x, props, camera targets) ---- */
export const P = {
  entrance: -160,
  // hospital rooms
  reg: { x0: 40, x1: 1240 },
  consult: { x0: 1280, x1: 2480 },
  lab: { x0: 2520, x1: 3720 },
  pharmacy: { x0: 3760, x1: 4960 },
  regPatient: 600,
  clerk: 980,
  regCounter: { x: 880, y: 640 },
  consultPatient: 1720,
  doctor: 2140,
  consultDesk: { x: 1960, y: 690 },
  labPatient: 2960,
  labTech: 3400,
  labCounter: { x: 3260, y: 660 },
  pharmPatient: 4160,
  pharmacist: 4600,
  pharmCounter: { x: 4460, y: 660 },
  // between the two systems
  signpost: 5360,
  outside: 5600,
  // insured clinic + coding office
  clinic: { x0: 5760, x1: 6960 },
  annex: { x0: 7000, x1: 8200 },
  abroadPatient: 6330,
  docAbroad: 6680,
  coder: 7420,
  coderDesk: { x: 7330, y: 690 },
  // insurer
  tower: { x0: 8600, x1: 10000, top: -260 },
  claimsRoom: { x0: 8640, x1: 9960, y0: 320 },
  claims: 9220,
  claimsDesk: { x: 9150, y: 690 },
  // supermarket
  market: { x0: 10500, x1: 11900 },
  cashier: 11170,
  scanner: { x: 11000, y: 676 },
  pos: { x: 10690, y: 540 },
  // ladder
  ladderX: 12700,
  levels: [900, 480, 60, -360, -780, -1200],
  // ai lab
  labCoder: 14660,
  bot: { x: 15430, y: 560 },
};

function Plaque({ x0, x1, y, text, tone = 'var(--ink)' }: { x0: number; x1: number; y: number; text: string; tone?: string }) {
  return (
    <g>
      <rect x={x0} y={y} width={x1 - x0} height={62} rx={10} fill={S.wall2} stroke={S.line} strokeWidth={4} />
      <text x={(x0 + x1) / 2} y={y + 41} textAnchor="middle" style={mono(25, 700, tone, '0.14em')}>
        {text}
      </text>
    </g>
  );
}

function Cross({ x, y, s = 1, tone = 'var(--red)' }: { x: number; y: number; s?: number; tone?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-10} y={-30} width={20} height={60} rx={4} fill={tone} />
      <rect x={-30} y={-10} width={60} height={20} rx={4} fill={tone} />
    </g>
  );
}

/** Facade band above a row of rooms, with the building name. */
function Facade({ x0, x1, name, cx, tone = 'var(--red)' }: { x0: number; x1: number; name: string; cx: number; tone?: string }) {
  return (
    <g>
      {/* the name sits above y = 0, out of frame in the z = 1 room shots (it would show behind the headline) */}
      <rect x={x0} y={-130} width={x1 - x0} height={ROOM_TOP - 24 + 130} fill={S.floor} stroke={S.line} strokeWidth={4} />
      <rect x={x0 - 20} y={-150} width={x1 - x0 + 40} height={26} rx={6} fill={S.furn} />
      <Cross x={cx - name.length * 24 - 70} y={-64} s={1.1} tone={tone} />
      <text x={cx} y={-40} textAnchor="middle" style={mono(64, 800, 'var(--ink)', '0.16em')}>
        {name}
      </text>
    </g>
  );
}

function Hospital() {
  const { reg, consult, lab, pharmacy } = P;
  return (
    <g>
      <Facade x0={0} x1={5000} name="CITY HOSPITAL" cx={2500} />

      {/* registration: token screen, benches, the OP counter */}
      <Room x0={reg.x0} x1={reg.x1} y0={ROOM_TOP}>
        <Door x={70} />
        {[260, 420].map((x) => (
          <g key={x}>
            <rect x={x} y={760} width={140} height={18} rx={6} fill={S.furn} />
            <rect x={x} y={690} width={14} height={88} rx={5} fill={S.furn} />
            <rect x={x + 12} y={778} width={12} height={122} fill={S.furn} />
            <rect x={x + 116} y={778} width={12} height={122} fill={S.furn} />
          </g>
        ))}
        <rect x={420} y={250} width={190} height={92} rx={10} fill="#111513" stroke={S.line} strokeWidth={3} />
        <text x={515} y={282} textAnchor="middle" style={mono(16, 600, '#8fa197', '0.2em')}>
          TOKEN
        </text>
        <text x={515} y={326} textAnchor="middle" style={mono(36, 800, '#0dcf76', '0.1em')}>
          042
        </text>
        <Plaque x0={760} x1={1200} y={240} text="OP REGISTRATION" />
        <rect x={750} y={P.regCounter.y} width={450} height={20} rx={6} fill={S.furn} />
        <rect x={1100} y={600} width={60} height={40} rx={5} fill={S.wall2} stroke={S.line} strokeWidth={3} />
      </Room>

      {/* consultation: exam bed, eye chart, the doctor's desk */}
      <Room x0={consult.x0} x1={consult.x1} y0={ROOM_TOP}>
        <rect x={1400} y={280} width={120} height={180} rx={6} fill={S.wall2} stroke={S.line} strokeWidth={4} />
        {[30, 23, 18, 13, 9].map((s, i) => (
          <rect key={i} x={1460 - s * 1.5} y={300 + i * 30} width={s * 3} height={s * 0.6} rx={2} fill="var(--ink-3)" />
        ))}
        <rect x={1310} y={700} width={290} height={40} rx={10} fill={S.floor} stroke={S.line} strokeWidth={3} />
        <rect x={1314} y={676} width={80} height={30} rx={12} fill={S.wall2} />
        <rect x={1330} y={740} width={14} height={160} fill={S.furn} />
        <rect x={1566} y={740} width={14} height={160} fill={S.furn} />
        <Plaque x0={1800} x1={2260} y={230} text="CONSULTATION" />
        <rect x={1900} y={P.consultDesk.y} width={480} height={22} rx={6} fill={S.furn} />
        {/* fee receipt book + BP monitor */}
        <rect x={1925} y={664} width={70} height={26} rx={3} fill="var(--amber-dim)" stroke="var(--amber)" strokeWidth={2} />
        <rect x={2270} y={630} width={80} height={60} rx={6} fill={S.wall2} stroke={S.line} strokeWidth={3} />
        <circle cx={2310} cy={660} r={16} fill="none" stroke="var(--ink-3)" strokeWidth={3} />
      </Room>

      {/* diagnostics lab: sample chair, test tubes, microscope */}
      <Room x0={lab.x0} x1={lab.x1} y0={ROOM_TOP}>
        <rect x={2580} y={700} width={150} height={18} rx={6} fill={S.furn} />
        <rect x={2580} y={590} width={18} height={128} rx={6} fill={S.furn} />
        <rect x={2700} y={660} width={60} height={14} rx={6} fill={S.furn} />
        <rect x={2592} y={718} width={12} height={182} fill={S.furn} />
        <rect x={2706} y={718} width={12} height={182} fill={S.furn} />
        <Plaque x0={3120} x1={3660} y={230} text="DIAGNOSTICS · LAB" />
        {[0, 1].map((r) => (
          <rect key={r} x={3160} y={330 + r * 22} width={460} height={8} rx={3} fill={S.furn} />
        ))}
        <rect x={3140} y={P.labCounter.y} width={500} height={20} rx={6} fill={S.furn} />
        <rect x={3170} y={636} width={120} height={14} rx={4} fill={S.wall2} stroke={S.line} strokeWidth={2} />
        {['var(--red)', 'var(--blue)', 'var(--amber)', 'var(--red)', 'var(--green)'].map((c, i) => (
          <g key={i}>
            <rect x={3180 + i * 22} y={598} width={12} height={46} rx={6} fill={S.glass} stroke={S.line} strokeWidth={2} />
            <rect x={3180 + i * 22} y={594} width={12} height={10} rx={3} fill={c} />
          </g>
        ))}
        <path d="M3560 660 v-20 h50 v20 M3585 640 v-70 l26 -20" stroke="var(--ink-3)" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </Room>

      {/* pharmacy: shelves of medicine, the counter */}
      <Room x0={pharmacy.x0} x1={pharmacy.x1} y0={ROOM_TOP}>
        <Plaque x0={3880} x1={4220} y={240} text="PHARMACY" tone="var(--green)" />
        <Cross x={4050} y={400} s={1.2} tone="var(--green)" />
        {[0, 1, 2, 3].map((r) => (
          <g key={r}>
            <rect x={4300} y={330 + r * 82} width={620} height={8} rx={3} fill={S.furn} />
            {Array.from({ length: 11 }).map((_, c) => (
              <rect
                key={c}
                x={4312 + c * 55}
                y={330 + r * 82 - (c % 3 === 0 ? 50 : 40)}
                width={40}
                height={c % 3 === 0 ? 50 : 40}
                rx={4}
                fill={['var(--green-dim)', 'var(--blue-dim)', 'var(--amber-dim)', 'var(--surface-3)'][(c + r) % 4]}
              />
            ))}
          </g>
        ))}
        <rect x={4340} y={P.pharmCounter.y} width={500} height={20} rx={6} fill={S.furn} />
      </Room>
    </g>
  );
}

/** India on one side, the insured countries on the other. */
function Signpost() {
  const x = P.signpost;
  return (
    <g>
      {[5170, 5560].map((tx) => (
        <g key={tx}>
          <rect x={tx - 9} y={720} width={18} height={180} fill={S.furn} />
          <circle cx={tx} cy={690} r={62} fill="var(--green-dim)" />
          <circle cx={tx - 40} cy={730} r={40} fill="var(--green-dim)" />
        </g>
      ))}
      <rect x={x - 7} y={560} width={14} height={340} rx={4} fill="var(--ink-3)" />
      <path d={`M${x + 4} 580 h-190 l-26 30 l26 30 h190 Z`} fill={S.wall2} />
      <path d={`M${x + 4} 580 h-190 l-26 30 l26 30 h190 Z`} fill="var(--amber-dim)" stroke="var(--amber)" strokeWidth={3} />
      <text x={x - 90} y={620} textAnchor="middle" style={mono(26, 800, 'var(--amber)', '0.18em')}>
        INDIA
      </text>
      <path d={`M${x - 4} 660 h270 l26 30 l-26 30 h-270 Z`} fill={S.wall2} />
      <path d={`M${x - 4} 660 h270 l26 30 l-26 30 h-270 Z`} fill="var(--blue-dim)" stroke="var(--blue)" strokeWidth={3} />
      <text x={x + 130} y={700} textAnchor="middle" style={mono(22, 800, 'var(--blue)', '0.12em')}>
        US · UK · JAPAN
      </text>
    </g>
  );
}

function InsuredClinic() {
  const { clinic, annex } = P;
  return (
    <g>
      <Facade x0={5740} x1={8220} name="LAKESIDE MEDICAL" cx={6980} tone="var(--blue)" />
      <Room x0={clinic.x0} x1={clinic.x1} y0={ROOM_TOP}>
        <Door x={5790} />
        {/* reception: nothing to pay here */}
        <rect x={5990} y={680} width={170} height={20} rx={6} fill={S.furn} />
        <rect x={6040} y={612} width={80} height={56} rx={6} fill="#111513" />
        <path d="M6064 640 l12 12 l22 -24" stroke="#0dcf76" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {/* ENT chair */}
        <rect x={6230} y={720} width={190} height={22} rx={8} fill={S.floor} stroke={S.line} strokeWidth={3} />
        <rect x={6230} y={560} width={30} height={180} rx={10} fill={S.floor} stroke={S.line} strokeWidth={3} />
        <rect x={6310} y={742} width={14} height={140} fill={S.furn} />
        <rect x={6270} y={882} width={100} height={14} rx={5} fill={S.furn} />
        <Window x={6470} y={250} w={250} h={220} />
        {/* instrument stand */}
        <rect x={6800} y={640} width={110} height={12} rx={4} fill={S.furn} />
        <rect x={6849} y={652} width={12} height={248} fill={S.furn} />
        <circle cx={6830} cy={630} r={8} fill="var(--ink-3)" />
        <rect x={6852} y={622} width={44} height={14} rx={4} fill="var(--ink-3)" />
      </Room>

      {/* billing & coding office: its lights come on in Act 3 */}
      <Room x0={annex.x0} x1={annex.x1} y0={ROOM_TOP}>
        <Plaque x0={7560} x1={8140} y={230} text="BILLING & CODING" tone="var(--green)" />
        {[0, 1, 2, 3].map((r) => (
          <g key={r}>
            <rect x={7050} y={340 + r * 80} width={200} height={8} rx={3} fill={S.furn} />
            {Array.from({ length: 7 }).map((_, c) => (
              <rect key={c} x={7060 + c * 27} y={284 + r * 80} width={20} height={56} rx={3} fill={['var(--blue-dim)', 'var(--green-dim)', 'var(--amber-dim)'][(c + r) % 3]} />
            ))}
          </g>
        ))}
        <rect x={7280} y={P.coderDesk.y} width={480} height={22} rx={6} fill={S.furn} />
        <rect x={7310} y={668} width={70} height={22} rx={3} fill={S.wall2} stroke={S.line} strokeWidth={2} />
        <rect x={7600} y={560} width={150} height={96} rx={8} fill="#111513" stroke={S.line} strokeWidth={3} />
        <rect x={7612} y={572} width={126} height={72} rx={4} fill="var(--bg)" />
        {[0, 1, 2].map((i) => (
          <rect key={i} x={7622} y={584 + i * 18} width={i === 1 ? 70 : 100} height={8} rx={3} fill={i === 0 ? 'var(--green-dim)' : 'var(--rule)'} />
        ))}
        <rect x={7669} y={656} width={12} height={34} fill="#111513" />
      </Room>
    </g>
  );
}

function Insurer() {
  const t = P.tower;
  const r = P.claimsRoom;
  return (
    <g>
      <rect x={t.x0} y={t.top} width={t.x1 - t.x0} height={FLOOR - t.top} fill={S.floor} stroke={S.line} strokeWidth={4} />
      <rect x={t.x0 - 20} y={t.top - 22} width={t.x1 - t.x0 + 40} height={26} rx={6} fill={S.furn} />
      {/* shield */}
      <path d={`M${t.x0 + 80} ${t.top + 34} l34 12 v30 c0 22 -14 36 -34 44 c-20 -8 -34 -22 -34 -44 v-30 Z`} fill="var(--blue)" />
      <path d={`M${t.x0 + 66} ${t.top + 76} l10 10 l20 -22`} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <text x={t.x0 + 140} y={t.top + 96} style={mono(40, 800, 'var(--ink)', '0.12em')}>
        HEALTH INSURANCE CO.
      </text>
      {[0, 1, 2, 3, 4, 5].map((row) =>
        Array.from({ length: 9 }).map((_, c) => (
          <rect key={`${row}-${c}`} x={t.x0 + 40 + c * 148} y={t.top + 150 + row * 64} width={120} height={36} rx={4} fill={S.glass} opacity={0.8} />
        )),
      )}
      <Room x0={r.x0} x1={r.x1} y0={r.y0}>
        <text x={8690} y={575} style={mono(24, 700, 'var(--blue)', '0.22em')}>
          CLAIMS
        </text>
        {/* filing cabinet */}
        <rect x={8680} y={600} width={150} height={300} rx={6} fill={S.wall2} stroke={S.line} strokeWidth={3} />
        {[0, 1, 2].map((i) => (
          <rect key={i} x={8730} y={640 + i * 90} width={50} height={10} rx={4} fill="var(--ink-3)" />
        ))}
        <rect x={9080} y={P.claimsDesk.y} width={440} height={22} rx={6} fill={S.furn} />
        <rect x={9100} y={668} width={80} height={22} rx={3} fill={S.wall2} stroke={S.line} strokeWidth={2} />
        <rect x={9370} y={566} width={140} height={90} rx={8} fill="#111513" stroke={S.line} strokeWidth={3} />
        <rect x={9382} y={578} width={116} height={66} rx={4} fill="var(--bg)" />
        <rect x={9434} y={656} width={12} height={34} fill="#111513" />
        <Window x={9620} y={480} w={240} h={200} />
      </Room>
    </g>
  );
}

function Supermarket() {
  const { market, pos } = P;
  return (
    <g>
      <Facade x0={market.x0 - 20} x1={market.x1 + 20} name="SUPERMARKET" cx={11260} tone="var(--amber)" />
      <Room x0={market.x0} x1={market.x1} y0={ROOM_TOP}>
        {/* shelves */}
        {[0, 1, 2, 3].map((r) => (
          <g key={r}>
            <rect x={11320} y={360 + r * 100} width={560} height={10} rx={3} fill={S.furn} />
            {Array.from({ length: 10 }).map((_, c) => (
              <rect
                key={c}
                x={11330 + c * 55}
                y={360 + r * 100 - (c % 2 ? 56 : 70)}
                width={44}
                height={c % 2 ? 56 : 70}
                rx={5}
                fill={['var(--amber-dim)', 'var(--green-dim)', 'var(--red-dim)', 'var(--blue-dim)', 'var(--surface-3)'][(c + r * 2) % 5]}
              />
            ))}
          </g>
        ))}
        {/* basket */}
        <path d="M10560 820 h130 l-14 80 h-102 Z" fill="var(--red-dim)" stroke="var(--red)" strokeWidth={3} />
        <path d="M10580 820 q45 -60 90 0" fill="none" stroke="var(--red)" strokeWidth={4} />
        {/* POS screen on a pole, facing us */}
        <rect x={pos.x - 4} y={600} width={8} height={300} fill="var(--ink-3)" />
        <rect x={pos.x - 74} y={pos.y - 66} width={148} height={124} rx={10} fill="#111513" stroke={S.line} strokeWidth={3} />
        <rect x={pos.x - 64} y={pos.y - 56} width={128} height={104} rx={5} fill="var(--bg)" />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={pos.x - 54} y={pos.y - 44 + i * 22} width={i % 2 ? 70 : 100} height={9} rx={3} fill={i === 0 ? 'var(--amber-dim)' : 'var(--rule)'} />
        ))}
        {/* checkout belt + scanner */}
        <rect x={10760} y={680} width={470} height={20} rx={6} fill={S.furn} />
        {Array.from({ length: 12 }).map((_, i) => (
          <rect key={i} x={10776 + i * 30} y={684} width={14} height={4} rx={2} fill="var(--ink-3)" opacity={0.5} />
        ))}
        <rect x={P.scanner.x - 40} y={662} width={80} height={18} rx={4} fill="#111513" />
        <rect x={P.scanner.x - 30} y={667} width={60} height={5} rx={2} fill="var(--red)" opacity={0.8} />
      </Room>
    </g>
  );
}

function AiLab() {
  return (
    <g>
      <Room x0={14240} x1={16160} y0={200}>
        <Window x={14360} y={330} w={300} h={240} />
        <text x={14920} y={300} style={mono(22, 700, 'var(--green)', '0.22em')}>
          MEDICAL CODING · 2030
        </text>
        <rect x={14760} y={720} width={520} height={18} rx={6} fill={S.furn} />
        <rect x={14780} y={738} width={14} height={162} fill={S.furn} />
        <rect x={15246} y={738} width={14} height={162} fill={S.furn} />
        <rect x={14840} y={580} width={220} height={130} rx={8} fill="#111513" stroke={S.line} strokeWidth={3} />
        <rect x={14852} y={592} width={196} height={106} rx={4} fill="var(--bg)" />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={14866} y={606 + i * 22} width={i === 1 ? 120 : 160} height={10} rx={4} fill={i === 0 ? 'var(--green-dim)' : 'var(--rule)'} />
        ))}
        <rect x={14944} y={710} width={12} height={12} fill="#111513" />
      </Room>
    </g>
  );
}

/** Everything static, behind the characters. Memoised: it never changes, so beat changes skip it. */
export const World = memo(function World() {
  return (
    <svg
      viewBox={`${WORLD.x0} ${WORLD.y0} ${WORLD.x1 - WORLD.x0} ${WORLD.y1 - WORLD.y0}`}
      width={WORLD.x1 - WORLD.x0}
      height={WORLD.y1 - WORLD.y0}
      style={{ position: 'absolute', left: WORLD.x0, top: WORLD.y0, overflow: 'visible' }}
      aria-hidden
    >
      <rect x={WORLD.x0} y={FLOOR} width={WORLD.x1 - WORLD.x0} height={WORLD.y1 - FLOOR} fill={S.wall2} />
      <rect x={WORLD.x0} y={FLOOR} width={WORLD.x1 - WORLD.x0} height={6} fill={S.line} />
      <Hospital />
      <Signpost />
      <InsuredClinic />
      <Insurer />
      <Supermarket />
      <Ladder x={P.ladderX} levels={P.levels} />
      <AiLab />
      <g transform={`translate(${P.bot.x} ${P.bot.y})`}>
        {/* CSS transform on an inner group: it would override the translate attribute if put on the same <g> */}
        <g className="pv-float">
          <AiBot />
        </g>
      </g>
    </svg>
  );
});

/** Drawn over the characters: counter and desk fronts. */
export const Foreground = memo(function Foreground() {
  const front = (x: number, w: number, y: number) => <rect x={x} y={y} width={w} height={FLOOR - y} rx={6} fill="var(--surface-3)" stroke="var(--rule)" strokeWidth={3} />;
  return (
    <svg
      viewBox={`${WORLD.x0} ${WORLD.y0} ${WORLD.x1 - WORLD.x0} ${WORLD.y1 - WORLD.y0}`}
      width={WORLD.x1 - WORLD.x0}
      height={WORLD.y1 - WORLD.y0}
      style={{ position: 'absolute', left: WORLD.x0, top: WORLD.y0, overflow: 'visible', pointerEvents: 'none' }}
      aria-hidden
    >
      {front(760, 430, 660)}
      <text x={975} y={760} textAnchor="middle" style={mono(22, 700, 'var(--ink-3)', '0.2em')}>
        ₹ PAY HERE
      </text>
      {front(1910, 460, 712)}
      {front(3150, 480, 680)}
      <text x={3390} y={780} textAnchor="middle" style={mono(22, 700, 'var(--ink-3)', '0.2em')}>
        ₹ PAY HERE
      </text>
      {front(4350, 480, 680)}
      <text x={4590} y={780} textAnchor="middle" style={mono(22, 700, 'var(--ink-3)', '0.2em')}>
        ₹ PAY HERE
      </text>
      {front(6000, 150, 700)}
      {front(7290, 460, 712)}
      {front(9090, 420, 712)}
      {front(10770, 450, 700)}
    </svg>
  );
});
