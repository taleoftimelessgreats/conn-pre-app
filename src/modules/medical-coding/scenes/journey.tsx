import { motion } from 'framer-motion';
import { BeatPanel } from '../../../engine/pan';
import type { SceneDef } from '../../../engine/types';
import { Box, Reveal } from '../../../components/kit';
import { AlertIcon, CheckIcon } from '../../../components/icons';
import { Wordmark } from '../../../components/Wordmark';
import type { Cast, Figure } from '../cast';
import { FEES, OP_SLIP, PATIENT, RX, TEMP_F, TESTS, TOTAL_PAID } from '../data';
import { FLOOR, P } from '../World';
import { ACT1, CAM, EASE, Fly, In, Panel, Pay, REST, RecordLine, Say, Tag, withRest } from './shared';

const rs = (n: number) => `₹${n.toLocaleString('en-IN')}`;
const ravi = (x: number, extra: Partial<Figure> = {}): Figure => ({ x, y: FLOOR, fever: true, mood: 'worried', ...extra });

/** A small paper (OP slip, lab reports) handed across a counter. */
function Paper({ tone = 'var(--green)' }: { tone?: string }) {
  return <div style={{ width: 44, height: 56, borderRadius: 5, background: '#f5f7f4', borderTop: `8px solid ${tone}`, boxShadow: '0 6px 14px #0006' }} />;
}

/* ================================================================== */
/* Cover: the whole story strip waits along the bottom                 */
/* ================================================================== */

function CoverLayer() {
  return (
    <>
      <Box x={96} y={100}>
        <Reveal t={0.1}>
          <Wordmark size={58} />
        </Reveal>
      </Box>
      <Box x={96} y={270} w={1300}>
        <Reveal t={0.3}>
          <div className="label green" style={{ fontSize: 22 }}>
            Module 03 · Medical Coding
          </div>
        </Reveal>
        <Reveal t={0.45}>
          <h1 style={{ fontSize: 140, lineHeight: 0.95, letterSpacing: '-0.05em', fontWeight: 800, margin: '24px 0 0' }}>
            One visit.
            <br />
            <span style={{ color: 'var(--green)' }}>Many codes.</span>
          </h1>
        </Reveal>
        <Reveal t={0.75}>
          <p style={{ fontSize: 32, color: 'var(--ink-2)', lineHeight: 1.4, margin: '34px 0 0', maxWidth: 980 }}>
            A fever, four payments and one chart. Why insurers need codes, and the career behind them.
          </p>
        </Reveal>
      </Box>
    </>
  );
}

export const cover: SceneDef<Cast> = {
  id: 'cover',
  number: 0,
  title: 'One visit. Many codes.',
  beats: 1,
  headline: '',
  notes:
    'The strip along the bottom is the whole story: an Indian hospital, a clinic and an insurer abroad, a supermarket, the career ladder and an AI lab. Press → and the camera flies into the hospital.',
  cast: () => withRest({ camera: CAM.world, ravi: ravi(P.entrance) }),
  Layer: CoverLayer,
};

/* ================================================================== */
/* Scene 1: Ravi arrives; registration                                 */
/* ================================================================== */

const WALK_IN = { delay: 0.9, dur: 2.2 };
const REG_PAY = 1.4;

function OpSlip() {
  return (
    <Panel y={260}>
      <div className="label" style={{ fontSize: 17 }}>
        Outpatient (OP) slip
      </div>
      <div style={{ height: 1, background: 'var(--rule)', margin: '16px 0 8px' }} />
      {OP_SLIP.map((f, i) => (
        <RecordLine key={f.k} k={f.k} v={f.v} t={REG_PAY + 1.4 + i * 0.12} size={24} kw={150} />
      ))}
      <In t={REG_PAY + 2.2} style={{ marginTop: 18 }}>
        <span className="chip" style={{ fontSize: 18 }}>
          No slip, no doctor
        </span>
      </In>
    </Panel>
  );
}

export const registration: SceneDef<Cast> = {
  id: 'registration',
  number: 1,
  act: ACT1,
  title: 'Registration',
  beats: 2,
  headline: ['Meet Ravi Teja. He has a fever.', 'First stop: registration.'],
  notes: [
    'Ravi Teja, 24, has had fever and body ache for two days. He walks into City Hospital, a typical private hospital in India.',
    'Before he can see anyone, he pays a ₹100 registration fee and gets an outpatient (OP) slip with his OP number. Watch the meter at the top right: we will count every rupee he pays today.',
  ],
  cast: (beat) =>
    withRest({
      camera: beat === 0 ? { ...CAM.reg, dur: 2.8 } : CAM.reg,
      ravi: beat === 0 ? ravi(P.regPatient, { walk: true, ...WALK_IN }) : ravi(P.regPatient, { mood: 'neutral' }),
      clerk: { ...REST.clerk, pose: beat === 1 ? 'point' : 'stand' },
      paid: beat === 1 ? { total: FEES.registration, at: REG_PAY + 0.8 } : undefined,
    }),
  Layer: ({ beat }) => (
    <>
      <BeatPanel show={beat === 0} id="record">
        <Panel y={330}>
          <RecordLine k="age" v={String(PATIENT.age)} t={3.0} size={24} kw={200} />
          <RecordLine k="complaint" v={PATIENT.complaint} t={3.15} size={24} kw={200} tone="var(--red)" />
          <RecordLine k="since" v={PATIENT.since} t={3.3} size={24} kw={200} />
        </Panel>
      </BeatPanel>
      <BeatPanel show={beat === 1} id="slip">
        <OpSlip />
      </BeatPanel>
    </>
  ),
  WorldLayer: ({ beat }) =>
    beat === 1 ? (
      <>
        <Say x={P.clerk} y={360} ax={0.3} at={0.2} width={380}>
          Registration is ₹100.
        </Say>
        <Pay from={P.regPatient} to={P.regCounter} at={REG_PAY} amount={FEES.registration} />
        <Fly from={{ x: P.regCounter.x, y: P.regCounter.y - 20 }} to={{ x: P.regPatient + 60, y: FLOOR - 250 }} lift={100} at={REG_PAY + 1.2} dur={0.7} scale={1.4}>
          <Paper />
        </Fly>
      </>
    ) : null,
};

/* ================================================================== */
/* Scene 2: Consultation                                               */
/* ================================================================== */

const TO_DOCTOR = { delay: 0.3, dur: 2.4 };

function TestsOrdered() {
  return (
    <Panel y={260}>
      <div className="label" style={{ fontSize: 17 }}>
        Tests ordered
      </div>
      <div style={{ marginTop: 8 }}>
        {TESTS.map((t, i) => (
          <In key={t.name} t={0.8 + i * 0.4}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '16px 0', borderTop: i ? '1px solid var(--rule-soft)' : 'none' }}>
              <span className="mono" style={{ fontSize: 20, color: 'var(--green)', width: 30 }}>
                {i + 1}
              </span>
              <span style={{ fontSize: 30, fontWeight: 680 }}>{t.name}</span>
            </div>
          </In>
        ))}
      </div>
    </Panel>
  );
}

export const consultation: SceneDef<Cast> = {
  id: 'consultation',
  number: 2,
  act: ACT1,
  title: 'Consultation',
  beats: 2,
  headline: ['The doctor examines him.', 'Before a diagnosis, she orders tests.'],
  notes: [
    'Slip in hand, Ravi sees Dr. Kavitha. She listens to his symptoms, checks his eyes and his temperature: 101.8 °F.',
    'Fever can mean many things in India: a virus, dengue, malaria. So she orders tests first: a complete blood count, a dengue test and a malaria test.',
  ],
  cast: (beat) =>
    withRest({
      camera: beat === 0 ? { ...CAM.consult, at: TO_DOCTOR.delay, dur: TO_DOCTOR.dur } : CAM.consult,
      ravi: beat === 0 ? ravi(P.consultPatient, { walk: true, ...TO_DOCTOR }) : ravi(P.consultPatient, { mood: 'neutral' }),
      doctor: { x: P.doctor, y: FLOOR, pose: beat === 0 ? 'point' : 'laptop', mood: 'neutral' },
    }),
  Layer: ({ beat }) => (
    <BeatPanel show={beat === 1} id="tests">
      <TestsOrdered />
    </BeatPanel>
  ),
  WorldLayer: ({ beat }) =>
    beat === 0 ? (
      <>
        <Say x={P.doctor} y={360} ax={0.25} at={3.0} width={320}>
          What’s troubling you?
        </Say>
        <Say x={P.consultPatient} y={360} ax={0.75} at={3.9} width={400}>
          Fever and body ache, two days now.
        </Say>
        <Tag x={P.consultPatient + 110} y={450} ax={0} at={5.0} tone="">
          <CheckIcon size={18} color="var(--green)" /> Eyes checked
        </Tag>
        <Tag x={P.consultPatient + 110} y={515} ax={0} at={5.5} tone="red">
          <AlertIcon size={18} color="var(--red)" /> {TEMP_F} °F
        </Tag>
      </>
    ) : null,
};

/* ================================================================== */
/* Scene 3: Diagnostics                                                */
/* ================================================================== */

const TO_LAB = { delay: 0.2, dur: 2.3 };
const LAB_PAY = 2.9;

function LabBill() {
  return (
    <Panel y={260}>
      <div className="label" style={{ fontSize: 17 }}>
        Lab bill
      </div>
      <div style={{ marginTop: 8 }}>
        {TESTS.map((t, i) => (
          <In key={t.name} t={LAB_PAY - 0.8 + i * 0.2}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '12px 0', borderTop: i ? '1px solid var(--rule-soft)' : 'none' }}>
              <span style={{ fontSize: 24, color: 'var(--ink-2)' }}>{t.name}</span>
              <span className="mono tnum" style={{ fontSize: 24 }}>
                {rs(t.fee)}
              </span>
            </div>
          </In>
        ))}
      </div>
      <In t={LAB_PAY + 0.2}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 10, paddingTop: 16, borderTop: '2px solid var(--rule)' }}>
          <span className="label" style={{ fontSize: 17 }}>
            Paid upfront
          </span>
          <span className="tnum" style={{ fontSize: 54, fontWeight: 780, letterSpacing: '-0.02em' }}>
            {rs(FEES.tests)}
          </span>
        </div>
      </In>
    </Panel>
  );
}

export const diagnostics: SceneDef<Cast> = {
  id: 'diagnostics',
  number: 3,
  act: ACT1,
  title: 'Diagnostics',
  beats: 1,
  headline: 'At the lab: pay first, then the tests.',
  notes:
    'At the lab counter, nothing happens until he pays: ₹2,000 for the three tests. Then the sample is taken and, a little later, he collects the reports.',
  cast: () =>
    withRest({
      camera: { ...CAM.labRoom, at: TO_LAB.delay, dur: TO_LAB.dur },
      ravi: ravi(P.labPatient, { walk: true, ...TO_LAB }),
      labTech: { x: P.labTech, y: FLOOR, pose: 'point', mood: 'neutral' },
      paid: { total: FEES.registration + FEES.tests, at: LAB_PAY + 0.8 },
    }),
  Layer: LabBill,
  WorldLayer: () => (
    <>
      <Pay from={P.labPatient} to={P.labCounter} at={LAB_PAY} amount={FEES.tests} />
      <Fly from={{ x: P.labCounter.x + 120, y: P.labCounter.y - 20 }} to={{ x: P.labPatient + 60, y: FLOOR - 250 }} lift={100} at={LAB_PAY + 1.8} dur={0.8} scale={1.4}>
        <Paper tone="var(--blue)" />
      </Fly>
      <Tag x={P.labPatient} y={340} at={LAB_PAY + 2.6} tone="blue">
        Reports collected
      </Tag>
    </>
  ),
};

/* ================================================================== */
/* Scene 4: Follow-up                                                  */
/* ================================================================== */

const BACK_TO_DOCTOR = { delay: 0.2, dur: 2.3 };
const INJECT_AT = 4.6;
const FEE_PAY = 1.8;

/** The injection, drawn at Ravi's arm. */
function Syringe() {
  const arm = { x: P.consultPatient + 66, y: FLOOR - 250 };
  return (
    <motion.svg
      width={150}
      height={40}
      viewBox="0 0 150 40"
      style={{ position: 'absolute', left: arm.x, top: arm.y - 20, transformOrigin: '0 50%' }}
      initial={{ opacity: 0, x: 60, rotate: -20 }}
      animate={{ opacity: [0, 1, 1, 0], x: [60, 0, 0, 30] }}
      transition={{ delay: INJECT_AT, duration: 2.0, times: [0, 0.25, 0.8, 1], ease: EASE }}
      aria-hidden
    >
      <rect x={30} y={10} width={80} height={20} rx={4} fill="#f5f7f4" stroke="var(--rule)" strokeWidth={2} />
      <rect x={34} y={14} width={40} height={12} rx={2} fill="var(--blue-dim)" />
      <rect x={110} y={16} width={28} height={8} rx={2} fill="var(--ink-3)" />
      <rect x={138} y={8} width={6} height={24} rx={2} fill="var(--ink-3)" />
      <path d="M30 20 H0" stroke="var(--ink-2)" strokeWidth={3} strokeLinecap="round" />
    </motion.svg>
  );
}

function Diagnosis() {
  return (
    <Panel y={240}>
      <div className="label" style={{ fontSize: 17 }}>
        Reports
      </div>
      {TESTS.map((t, i) => (
        <RecordLine key={t.name} k={t.name.replace(' (CBC)', '')} v={t.result} t={2.8 + i * 0.25} size={21} kw={360} tone={t.result === 'Normal' ? 'var(--ink)' : 'var(--green)'} />
      ))}
      <In t={3.8}>
        <div style={{ height: 1, background: 'var(--rule)', margin: '18px 0' }} />
        <div className="label" style={{ fontSize: 17 }}>
          Diagnosis
        </div>
        <div style={{ fontSize: 50, fontWeight: 780, letterSpacing: '-0.02em', marginTop: 6 }}>Viral fever</div>
      </In>
      <In t={INJECT_AT + 0.4} style={{ marginTop: 18 }}>
        <span className="chip blue" style={{ fontSize: 19 }}>
          Injection given · paracetamol, IV
        </span>
      </In>
    </Panel>
  );
}

function Prescription() {
  return (
    <Panel y={240}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <span style={{ fontSize: 60, fontWeight: 800, color: 'var(--green)', lineHeight: 1 }}>℞</span>
        <span className="label" style={{ fontSize: 17 }}>
          Prescription
        </span>
      </div>
      {RX.map((r, i) => (
        <In key={r.drug} t={0.6 + i * 0.3}>
          <div style={{ padding: '14px 0', borderTop: i ? '1px solid var(--rule-soft)' : 'none', marginTop: i ? 0 : 12 }}>
            <div style={{ fontSize: 30, fontWeight: 720 }}>{r.drug}</div>
            <div style={{ fontSize: 21, color: 'var(--ink-2)', marginTop: 4 }}>{r.how}</div>
          </div>
        </In>
      ))}
    </Panel>
  );
}

export const followUp: SceneDef<Cast> = {
  id: 'follow-up',
  number: 4,
  act: ACT1,
  title: 'Follow-up',
  beats: 2,
  headline: ['Back to the doctor with the reports.', 'A prescription, then the consultation bill.'],
  notes: [
    'Dengue and malaria are negative, the blood count is normal: Dr. Kavitha diagnoses a viral fever. She gives him a paracetamol injection to bring the fever down.',
    'She writes a prescription, and Ravi pays ₹1,000 for the consultation. That is the third payment.',
  ],
  cast: (beat) =>
    withRest({
      camera: beat === 0 ? { ...CAM.consult, at: BACK_TO_DOCTOR.delay, dur: BACK_TO_DOCTOR.dur } : CAM.consult,
      ravi: beat === 0 ? ravi(P.consultPatient, { walk: true, ...BACK_TO_DOCTOR }) : ravi(P.consultPatient, { mood: 'neutral' }),
      doctor: { x: P.doctor, y: FLOOR, pose: beat === 0 ? 'think' : 'point', mood: 'neutral' },
      paid: { total: FEES.registration + FEES.tests + (beat === 1 ? FEES.consultation : 0), at: FEE_PAY + 0.8 },
    }),
  Layer: ({ beat }) => (
    <>
      <BeatPanel show={beat === 0} id="dx">
        <Diagnosis />
      </BeatPanel>
      <BeatPanel show={beat === 1} id="rx">
        <Prescription />
      </BeatPanel>
    </>
  ),
  WorldLayer: ({ beat }) =>
    beat === 0 ? <Syringe /> : <Pay from={P.consultPatient} to={{ x: P.consultDesk.x, y: 664 }} at={FEE_PAY} amount={FEES.consultation} />,
};

/* ================================================================== */
/* Scene 5: Pharmacy                                                   */
/* ================================================================== */

const TO_PHARMACY = { delay: 0.2, dur: 3.0 };
const PHARM_PAY = 3.6;

export const pharmacy: SceneDef<Cast> = {
  id: 'pharmacy',
  number: 5,
  act: ACT1,
  title: 'Pharmacy',
  beats: 1,
  headline: 'Last stop: the pharmacy.',
  notes: 'He buys the medicines on the prescription: another ₹1,000, the fourth payment of the day.',
  cast: () =>
    withRest({
      camera: { ...CAM.pharmacy, at: TO_PHARMACY.delay, dur: TO_PHARMACY.dur },
      ravi: ravi(P.pharmPatient, { walk: true, ...TO_PHARMACY, mood: 'neutral' }),
      pharmacist: { x: P.pharmacist, y: FLOOR, pose: 'point', mood: 'happy' },
      paid: { total: TOTAL_PAID, at: PHARM_PAY + 0.8 },
    }),
  WorldLayer: () => (
    <>
      <Pay from={P.pharmPatient} to={P.pharmCounter} at={PHARM_PAY} amount={FEES.pharmacy} />
      <Fly from={{ x: P.pharmCounter.x + 140, y: P.pharmCounter.y - 30 }} to={{ x: P.pharmPatient + 70, y: FLOOR - 230 }} lift={100} at={PHARM_PAY + 1.6} dur={0.8} scale={1.5}>
        <div style={{ width: 48, height: 56, borderRadius: '6px 6px 10px 10px', background: 'var(--green-dim)', border: '3px solid var(--green)', boxShadow: '0 6px 14px #0006' }} />
      </Fly>
    </>
  ),
};

/* ================================================================== */
/* Scene 6: Out of pocket at every step                                */
/* ================================================================== */

const STOPS = [
  { x: (P.reg.x0 + P.reg.x1) / 2, k: 'Registration', v: FEES.registration },
  { x: (P.consult.x0 + P.consult.x1) / 2, k: 'Consultation', v: FEES.consultation },
  { x: (P.lab.x0 + P.lab.x1) / 2, k: 'Lab tests', v: FEES.tests },
  { x: (P.pharmacy.x0 + P.pharmacy.x1) / 2, k: 'Pharmacy', v: FEES.pharmacy },
];

function OutOfPocket() {
  return (
    <Box x={96} y={240} w={1728}>
      <In t={2.8}>
        <div className="card" style={{ padding: '30px 40px', display: 'flex', alignItems: 'center', gap: 48 }}>
          <div className="tnum" style={{ fontSize: 120, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 1, color: 'var(--amber)' }}>
            {rs(TOTAL_PAID)}
          </div>
          <div style={{ flex: 1 }}>
            <div className="label" style={{ fontSize: 18 }}>
              Out of pocket
            </div>
            <div style={{ fontSize: 32, fontWeight: 650, lineHeight: 1.3, marginTop: 10 }}>The patient pays the hospital directly, at each step of care.</div>
            <div className="mono" style={{ fontSize: 18, color: 'var(--ink-3)', marginTop: 14 }}>
              Still how most hospital visits in India work.
            </div>
          </div>
        </div>
      </In>
    </Box>
  );
}

export const outOfPocket: SceneDef<Cast> = {
  id: 'out-of-pocket',
  number: 6,
  act: ACT1,
  title: 'Paid at every step',
  beats: 1,
  headline: 'Four stops. Four payments.',
  notes:
    'Recap from above: registration, consultation, the lab, the pharmacy. Ravi paid out of his own pocket at every stage, ₹4,100 in all. This is how most hospital visits in India still work (out-of-pocket spending is close to 40% of India’s total health spending in the latest National Health Accounts; check the current figure). Now let’s see how it works in countries where most people are insured.',
  cast: () =>
    withRest({
      camera: { ...CAM.hospital, dur: 2.2 },
      ravi: ravi(P.pharmPatient, { mood: 'sad' }),
      pharmacist: { x: P.pharmacist, y: FLOOR, mood: 'happy' },
    }),
  Layer: OutOfPocket,
  WorldLayer: () => (
    <>
      {STOPS.map((s, i) => (
        <Tag key={s.k} x={s.x} y={-200} at={1.4 + i * 0.3} tone="amber" size={26}>
          {s.k} · {rs(s.v)}
        </Tag>
      ))}
    </>
  ),
};
