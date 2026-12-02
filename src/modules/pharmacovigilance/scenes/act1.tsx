import { AnimatePresence, motion } from 'framer-motion';
import { useAt, useCountUp } from '../../../engine/clock';
import { BeatPanel } from '../../../engine/pan';
import type { LayerProps, SceneDef } from '../../../engine/types';
import { Box, Reveal } from '../../../components/kit';
import { AlertIcon } from '../../../components/icons';
import { Wordmark } from '../../../components/Wordmark';
import type { Cast } from '../cast';
import { PATIENT, REPORT_FIELDS, RX, TEMP_F } from '../data';
import { FLOOR, P } from '../World';
import { ACT1, CAM, EASE, In, Panel, RAVI_BED, RAVI_CLINIC, REST, RecordLine, ReportGlyph, Say, Tag, arc } from './shared';

const withRest = (c: Cast): Cast => ({ ...REST, ...c });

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
            Module 02 · Pharmacovigilance
          </div>
        </Reveal>
        <Reveal t={0.45}>
          <h1 style={{ fontSize: 140, lineHeight: 0.95, letterSpacing: '-0.05em', fontWeight: 800, margin: '24px 0 0' }}>
            One tablet.
            <br />
            <span style={{ color: 'var(--green)' }}>One report.</span>
          </h1>
        </Reveal>
        <Reveal t={0.75}>
          <p style={{ fontSize: 32, color: 'var(--ink-2)', lineHeight: 1.4, margin: '34px 0 0', maxWidth: 960 }}>
            A fever, a rash and a doctor’s report become a drug safety case. Then, the career behind it.
          </p>
        </Reveal>
      </Box>
    </>
  );
}

export const cover: SceneDef<Cast> = {
  id: 'cover',
  number: 0,
  title: 'One tablet. One report.',
  beats: 1,
  headline: '',
  notes:
    'The strip along the bottom is the whole story: Ravi’s home, the clinic, the city with the police station and the drug company, then the career ladder. Press → and the camera flies into Ravi’s bedroom.',
  cast: () => withRest({ camera: CAM.world, ravi: RAVI_BED }),
  Layer: CoverLayer,
};

/* ================================================================== */
/* Scene 1: Ravi has a fever                                           */
/* ================================================================== */

function TempCard() {
  const v = useCountUp(TEMP_F, 1.5, 1.6, 98.6);
  return (
    <Panel y={300}>
      <div style={{ fontSize: 24, color: 'var(--ink-2)', fontWeight: 550 }}>Temperature</div>
      <div className="tnum" style={{ fontSize: 120, fontWeight: 700, letterSpacing: '-0.04em', lineHeight: 1.05, margin: '8px 0 18px' }}>
        {v.toFixed(1)}
        <span style={{ fontSize: 54, color: 'var(--ink-2)', fontWeight: 600 }}> °F</span>
      </div>
      <In t={3.1}>
        <span className="chip red" style={{ fontSize: 19 }}>
          <AlertIcon size={18} color="var(--red)" /> High fever · normal is about 98.6 °F
        </span>
      </In>
    </Panel>
  );
}

function IntroLayer({ beat }: LayerProps) {
  return (
    <>
      <BeatPanel show={beat === 0} id="record">
        <Panel y={330}>
          <RecordLine k="age" v={String(PATIENT.age)} t={2.2} size={24} kw={250} />
          <RecordLine k="works_as" v={PATIENT.job} t={2.35} size={24} kw={250} />
          <RecordLine k="lives_in" v={PATIENT.area} t={2.5} size={24} kw={250} />
          <RecordLine k="since_last_night" v="fever, chills" t={2.65} size={24} kw={250} tone="var(--red)" />
        </Panel>
      </BeatPanel>
      <BeatPanel show={beat === 1} id="temp">
        <TempCard />
      </BeatPanel>
    </>
  );
}

/** A thermometer in Ravi's mouth while he lies in bed. */
function Thermometer() {
  const mouth = { x: P.bedFeet.x - 413, y: P.bedFeet.y };
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 1.0, duration: 0.5 }}
      style={{ position: 'absolute', left: mouth.x, top: mouth.y - 8, width: 120, height: 16, transformOrigin: '0 50%', transform: 'rotate(-38deg)' }}
    >
      <div style={{ position: 'absolute', inset: 0, borderRadius: 8, background: '#f5f7f4', border: '2px solid var(--rule)' }} />
      <div style={{ position: 'absolute', left: 4, top: 4, width: 66, height: 8, borderRadius: 4, background: 'var(--red)' }} />
    </motion.div>
  );
}

export const intro: SceneDef<Cast> = {
  id: 'meet-ravi',
  number: 1,
  act: ACT1,
  title: 'Ravi has a fever',
  beats: 2,
  headline: ['Meet Ravi Teja.', 'He is burning up.'],
  notes: [
    'The camera flies into Ravi’s bedroom. He is 28, an accountant in Kukatpally. Since last night he has had fever and chills. Press → to check his temperature.',
    '102.4 °F. Normal is about 98.6. He needs a doctor. Press → and he gets up and walks to the clinic.',
  ],
  cast: (beat) => withRest({ camera: beat === 0 ? { ...CAM.homeWide, dur: 2.6 } : CAM.homeFace, ravi: RAVI_BED }),
  Layer: IntroLayer,
  WorldLayer: ({ beat }) => (beat === 1 ? <Thermometer /> : null),
};

/* ================================================================== */
/* Scene 2: Consultation                                               */
/* ================================================================== */

const WALK_TO_CLINIC = { delay: 0.9, dur: 3.0 };

function RxCard() {
  return (
    <Panel y={250}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <span style={{ fontSize: 66, fontWeight: 800, color: 'var(--green)', lineHeight: 1 }}>℞</span>
        <span className="label" style={{ fontSize: 18 }}>
          Prescription
        </span>
      </div>
      <In t={0.9}>
        <div style={{ fontSize: 46, fontWeight: 780, marginTop: 22, letterSpacing: '-0.02em' }}>{RX.drug}</div>
      </In>
      <In t={1.3}>
        <div style={{ fontSize: 26, color: 'var(--ink-2)', marginTop: 10, lineHeight: 1.45 }}>
          {RX.dose}
          <br />
          for {RX.days}
        </div>
      </In>
      <In t={1.8} style={{ marginTop: 22 }}>
        <span className="chip" style={{ fontSize: 19 }}>
          {RX.form}
        </span>
      </In>
    </Panel>
  );
}

export const consultation: SceneDef<Cast> = {
  id: 'consultation',
  number: 2,
  act: ACT1,
  title: 'The consultation',
  beats: 2,
  headline: ['He visits Dr. Meena Rao.', 'The diagnosis: a viral fever.'],
  notes: [
    'Ravi walks from his home to the clinic. Let the camera travel with him. Dr. Rao asks what is wrong.',
    'She diagnoses a viral fever and prescribes paracetamol 500 mg, three times a day for three days. A very common, very safe medicine. Remember that.',
  ],
  cast: (beat) =>
    beat === 0
      ? withRest({
          camera: [
            { ...CAM.homeWide, at: 0, dur: 0.9 },
            { ...CAM.clinic, at: WALK_TO_CLINIC.delay, dur: WALK_TO_CLINIC.dur },
          ],
          ravi: { ...RAVI_CLINIC, walk: true, ...WALK_TO_CLINIC, fever: true, mood: 'worried' },
        })
      : withRest({
          camera: CAM.clinicTalk,
          ravi: { ...RAVI_CLINIC, fever: true, mood: 'neutral' },
          doctor: { ...REST.doctor, pose: 'point', mood: 'neutral' },
        }),
  Layer: ({ beat }) => (
    <BeatPanel show={beat === 1} id="rx">
      <RxCard />
    </BeatPanel>
  ),
  WorldLayer: ({ beat }) =>
    beat === 0 ? (
      <>
        <Say x={P.doctor.x} y={388} ax={0.2} at={4.1} width={360}>
          What’s troubling you?
        </Say>
        <Say x={P.clinicPatient.x} y={388} ax={0.8} at={5.0} width={400}>
          Fever since last night, doctor.
        </Say>
      </>
    ) : null,
};

/* ================================================================== */
/* Scene 3: The adverse event                                          */
/* ================================================================== */

const WALK_HOME = { delay: 0.3, dur: 2.8 };
const DOSE_AT = 3.4;
const HOUR_AT = 4.6;
const HOUR_DUR = 3.0;
/** ease-out cubic: the hands and the digital time slow down together as the hour completes */
const HOUR_EASE = [0.33, 1, 0.68, 1] as const;

function Pill() {
  const mouth = { x: P.homeStand.x, y: FLOOR - 412 };
  return (
    <motion.div
      style={{ position: 'absolute', left: 0, top: 0, width: 34, height: 14, marginLeft: -17, marginTop: -7, borderRadius: 7, background: 'linear-gradient(90deg, #f5f7f4 50%, var(--green) 50%)', boxShadow: '0 0 0 2px var(--bg)' }}
      initial={{ x: P.table.x, y: P.table.y - 14, opacity: 0 }}
      animate={{ x: [P.table.x, P.table.x, mouth.x], y: [P.table.y - 14, P.table.y - 80, mouth.y], opacity: [0, 1, 1, 0] }}
      transition={{
        x: { delay: DOSE_AT, duration: 1.0, times: [0, 0.3, 1], ease: 'easeInOut' },
        y: { delay: DOSE_AT, duration: 1.0, times: [0, 0.3, 1], ease: 'easeInOut' },
        opacity: { delay: DOSE_AT, duration: 1.15, times: [0, 0.1, 0.85, 1] },
      }}
    />
  );
}

/** Covers the static wall clock and runs the hands from 1:00 to 2:00. */
function ClockHour() {
  const { x, y } = P.clock;
  const hand = (len: number, w: number, from: number, to: number, color: string) => (
    <motion.div
      initial={{ rotate: from }}
      animate={{ rotate: to }}
      transition={{ delay: HOUR_AT, duration: HOUR_DUR, ease: HOUR_EASE }}
      style={{ position: 'absolute', left: x - w / 2, top: y - len, width: w, height: len, borderRadius: w, background: color, originX: 0.5, originY: 1 }}
    />
  );
  return (
    <>
      <svg width={140} height={140} viewBox="-70 -70 140 140" style={{ position: 'absolute', left: x - 70, top: y - 70 }}>
        <circle r={58} fill="var(--bg-2)" stroke="var(--rule)" strokeWidth={6} />
        {Array.from({ length: 12 }).map((_, i) => (
          <rect key={i} x={-2} y={-50} width={4} height={i % 3 ? 7 : 12} fill="var(--ink-3)" transform={`rotate(${i * 30})`} />
        ))}
      </svg>
      {hand(30, 7, 30, 60, 'var(--ink)')}
      {hand(44, 4, 0, 360, 'var(--ink)')}
      <div style={{ position: 'absolute', left: x - 6, top: y - 6, width: 12, height: 12, borderRadius: 6, background: 'var(--green)' }} />
    </>
  );
}

/** The highlighted on-screen timer: a large clock and digital time, then "After 1 Hour". */
function TimerCard() {
  const mins = Math.round(useCountUp(60, HOUR_AT, HOUR_DUR, 0));
  const done = useAt(HOUR_AT + HOUR_DUR);
  const time = `${mins >= 60 ? 2 : 1}:${String(mins % 60).padStart(2, '0')} PM`;
  const R = 120;
  const hand = (len: number, w: number, from: number, to: number) => (
    <motion.div
      initial={{ rotate: from }}
      animate={{ rotate: to }}
      transition={{ delay: HOUR_AT, duration: HOUR_DUR, ease: HOUR_EASE }}
      style={{ position: 'absolute', left: R - w / 2, top: R - len, width: w, height: len, borderRadius: w, background: 'var(--ink)', originX: 0.5, originY: 1 }}
    />
  );
  return (
    <Box x={1180} y={240} w={644}>
      <In t={DOSE_AT + 0.6}>
        <div
          className="card"
          style={{
            padding: '34px 36px 30px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            borderColor: done ? 'var(--amber)' : 'var(--rule)',
            boxShadow: done ? '0 0 0 8px var(--amber-dim), var(--shadow)' : 'var(--shadow)',
            transition: 'border-color 0.4s, box-shadow 0.4s',
          }}
        >
          <div style={{ position: 'relative', width: R * 2, height: R * 2 }}>
            <svg width={R * 2} height={R * 2} viewBox={`${-R} ${-R} ${R * 2} ${R * 2}`} style={{ position: 'absolute', inset: 0 }}>
              <circle r={R - 6} fill="var(--bg-2)" stroke={done ? 'var(--amber)' : 'var(--rule)'} strokeWidth={8} style={{ transition: 'stroke 0.4s' }} />
              {Array.from({ length: 12 }).map((_, i) => (
                <rect key={i} x={-3} y={-(R - 22)} width={6} height={i % 3 ? 12 : 22} rx={3} fill="var(--ink-3)" transform={`rotate(${i * 30})`} />
              ))}
            </svg>
            {hand(56, 12, 30, 60)}
            {hand(86, 7, 0, 360)}
            <div style={{ position: 'absolute', left: R - 10, top: R - 10, width: 20, height: 20, borderRadius: 10, background: 'var(--green)' }} />
          </div>
          <div className="tnum" style={{ fontSize: 96, fontWeight: 760, letterSpacing: '-0.03em', lineHeight: 1, marginTop: 26 }}>
            {time}
          </div>
          <div style={{ height: 70, marginTop: 14, display: 'flex', alignItems: 'center' }}>
            <AnimatePresence>
              {done && (
                <motion.div
                  key="after"
                  initial={{ opacity: 0, y: 14, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 20 }}
                  style={{ fontSize: 50, fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--amber)' }}
                >
                  After 1 Hour
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </In>
    </Box>
  );
}

function RashRings() {
  const face = { x: P.homeStand.x, y: FLOOR - 442 };
  const arm = { x: P.homeStand.x + 56, y: FLOOR - 232 };
  const ring = (c: { x: number; y: number }, r: number, delay: number) => (
    <motion.div
      initial={{ opacity: 0, scale: 0.7 }}
      animate={{ opacity: [0, 1, 1], scale: [0.7, 1.08, 1] }}
      transition={{ delay, duration: 0.8, ease: EASE }}
      style={{ position: 'absolute', left: c.x - r, top: c.y - r, width: r * 2, height: r * 2, borderRadius: '50%', border: '4px solid var(--red)' }}
    />
  );
  return (
    <>
      {ring(face, 78, 2.0)}
      {ring(arm, 52, 2.4)}
    </>
  );
}

export const adverse: SceneDef<Cast> = {
  id: 'adverse-event',
  number: 3,
  act: ACT1,
  title: 'The adverse event',
  beats: 2,
  headline: ['Back home, he takes the first tablet.', 'An hour later: a rash.'],
  notes: [
    'Ravi walks home and takes his first paracetamol at 1 PM. Watch the timer run forward one hour.',
    'Red spots on his face and arms. Something unwanted happened after a medicine: that is an adverse event. We do not know yet if paracetamol caused it, and we do not need to know to report it.',
  ],
  cast: (beat) =>
    beat === 0
      ? withRest({
          camera: { ...CAM.homeRight, at: WALK_HOME.delay, dur: WALK_HOME.dur },
          ravi: { x: P.homeStand.x, y: FLOOR, walk: true, ...WALK_HOME, fever: true, mood: 'neutral' },
        })
      : withRest({ camera: CAM.homeStand, ravi: { x: P.homeStand.x, y: FLOOR, rash: true, mood: 'surprised' } }),
  Layer: ({ beat }) => (
    <>
    <BeatPanel show={beat === 0} id="timer">
      <TimerCard />
    </BeatPanel>
    <BeatPanel show={beat === 1} id="def">
      <Panel y={300}>
        <div className="label" style={{ fontSize: 18, color: 'var(--red)' }}>
          Adverse event
        </div>
        <In t={1.2}>
          <div style={{ fontSize: 38, fontWeight: 720, lineHeight: 1.25, marginTop: 16, letterSpacing: '-0.01em' }}>Any unwanted medical occurrence after taking a medicine.</div>
        </In>
        <In t={2.0}>
          <div style={{ fontSize: 24, color: 'var(--ink-2)', lineHeight: 1.45, marginTop: 18 }}>
            Nobody has to prove the medicine caused it. A suspicion is enough to report it.
          </div>
        </In>
      </Panel>
    </BeatPanel>
    </>
  ),
  WorldLayer: ({ beat }) =>
    beat === 0 ? (
      <>
        <Pill />
        <ClockHour />
      </>
    ) : (
      <RashRings />
    ),
};

/* ================================================================== */
/* Scene 4: Ravi reports it to the doctor                              */
/* ================================================================== */

const WALK_BACK = { delay: 0.2, dur: 2.9 };

export const reporting: SceneDef<Cast> = {
  id: 'patient-reports',
  number: 4,
  act: ACT1,
  title: 'Ravi reports it',
  beats: 1,
  headline: 'He goes straight back to Dr. Rao.',
  notes:
    'Ravi walks back to the clinic and shows the rash. Dr. Rao suspects the paracetamol, stops it, and decides to report it.',
  cast: () =>
    withRest({
      camera: { ...CAM.clinic, at: WALK_BACK.delay, dur: WALK_BACK.dur },
      ravi: { ...RAVI_CLINIC, walk: true, ...WALK_BACK, rash: true, mood: 'worried' },
      doctor: { ...REST.doctor, pose: 'think', mood: 'neutral' },
    }),
  WorldLayer: () => (
    <>
      <Say x={P.clinicPatient.x} y={388} ax={0.12} at={3.4} width={420}>
        Doctor, this rash started an hour after the tablet.
      </Say>
      <Say x={P.doctor.x} y={388} ax={0.3} at={5.2} width={420}>
        It may be a reaction to paracetamol. Stop it for now.
      </Say>
    </>
  ),
};

/* ================================================================== */
/* Scene 5: The doctor reports to the manufacturer (MAH)               */
/* ================================================================== */

const FLY = { at: 1.8, dur: 2.2 };
const FLIGHT = arc({ x: P.clinicDesk.x, y: 640 }, { x: 4720, y: -320 }, { x: P.monitor.x0 + 20, y: 560 });

function ReportForm() {
  return (
    <Panel x={1150} y={220} w={674}>
      <div className="label" style={{ fontSize: 17 }}>
        Suspected adverse drug reaction
      </div>
      <div style={{ height: 1, background: 'var(--rule)', margin: '16px 0 8px' }} />
      {REPORT_FIELDS.map((f, i) => (
        <RecordLine key={f.k} k={f.k} v={f.v} t={0.6 + i * 0.12} size={22} kw={180} />
      ))}
    </Panel>
  );
}

function DefCard({ x, title, body, t }: { x: number; title: string; body: string; t: number }) {
  return (
    <Box x={x} y={230} w={840}>
      <In t={t}>
        <div className="card" style={{ padding: '28px 32px' }}>
          <div className="label green" style={{ fontSize: 18 }}>
            {title}
          </div>
          <div style={{ fontSize: 28, lineHeight: 1.4, marginTop: 12, color: 'var(--ink)' }}>{body}</div>
        </div>
      </In>
    </Box>
  );
}

/**
 * Beat 3: who may report, then only the question of what happens next.
 * The answer is not on screen: the next scenes show it.
 */
function AfterReport() {
  // same sky slots as the beat-2 definitions; the camera stays put, short of the police station
  return (
    <Box x={96} y={230} w={1728} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48, alignItems: 'stretch' }}>
      <div className="card" style={{ padding: '26px 32px' }}>
        <div className="label green" style={{ fontSize: 17 }}>
          Who can report an ADR
        </div>
        <In t={0.5}>
          <div style={{ fontSize: 34, fontWeight: 720, lineHeight: 1.2, marginTop: 12 }}>Anyone who suspects a reaction.</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 16 }}>
            {['Patients', 'Family', 'Doctors', 'Pharmacists', 'Nurses'].map((r) => (
              <span key={r} className="chip" style={{ fontSize: 18 }}>
                {r}
              </span>
            ))}
          </div>
        </In>
        <In t={0.9}>
          <div className="mono" style={{ fontSize: 17, color: 'var(--ink-2)', marginTop: 16, lineHeight: 1.45 }}>
            To the drug company, or to India’s national programme, PvPI.
          </div>
        </In>
      </div>
      <In t={2.0} style={{ display: 'flex' }}>
        <div className="card" style={{ flex: 1, padding: '30px 40px', borderLeft: '6px solid var(--green)', display: 'flex', alignItems: 'center' }}>
          <div style={{ fontSize: 46, fontWeight: 760, lineHeight: 1.15, letterSpacing: '-0.02em' }}>What happens after an ADR is reported?</div>
        </div>
      </In>
    </Box>
  );
}

function ReportFlight() {
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1}>
        <motion.path
          d={FLIGHT.d}
          fill="none"
          stroke="var(--green)"
          strokeWidth={10}
          strokeDasharray="4 26"
          strokeLinecap="round"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.8 }}
          transition={{ delay: FLY.at, duration: 0.4 }}
        />
      </svg>
      <motion.div
        style={{ position: 'absolute', left: 0, top: 0 }}
        initial={{ x: FLIGHT.xs[0], y: FLIGHT.ys[0], opacity: 0 }}
        animate={{ x: FLIGHT.xs, y: FLIGHT.ys, opacity: 1 }}
        transition={{ x: { delay: FLY.at, duration: FLY.dur, ease: 'easeInOut' }, y: { delay: FLY.at, duration: FLY.dur, ease: 'easeInOut' }, opacity: { delay: FLY.at, duration: 0.3 } }}
      >
        <div style={{ position: 'absolute', left: 0, top: 0, transform: 'translate(-50%, -50%) scale(2.6)' }}>
          <ReportGlyph size={48} />
        </div>
      </motion.div>
      <Tag x={P.clinicDesk.x} y={70} at={1.2}>
        Reporter
      </Tag>
      <Tag x={(P.mah.x0 + P.mah.x1) / 2} y={60} at={FLY.at + FLY.dur}>
        MAH
      </Tag>
    </>
  );
}

export const toManufacturer: SceneDef<Cast> = {
  id: 'report-to-mah',
  number: 5,
  act: ACT1,
  title: 'Reporter to manufacturer',
  beats: 3,
  headline: ['Dr. Rao writes up the reaction.', 'She sends it to the company that makes the drug.', 'Reporting is not only for doctors.'],
  notes: [
    'The doctor is now the reporter. Read the form: patient, suspect drug, what it was taken for, the reaction, when it started, what was done, and who is reporting.',
    'The report goes to the Marketing Authorization Holder, the company licensed to sell paracetamol. Nobody asked for this report; the doctor sent it on her own. That makes it a spontaneous report.',
    'Who can report: anyone who suspects a reaction. Ravi himself could have, or his family, a pharmacist or a nurse; nobody needs to be sure the drug caused it. In India a report can go to the company or to PvPI, the Pharmacovigilance Programme of India (check its current helpline and app before the session). Then ask the room the question on screen and take a few answers before moving on; the next scenes answer it. If you want to preview: the company’s safety team logs and assesses the case; serious, unexpected cases must reach the regulator fast, typically within 15 days; reports are pooled in national databases and in WHO’s global database, VigiBase; and when similar reports form a pattern (a signal), the medicine gets new warnings, label changes, restrictions or, rarely, a recall.',
  ],
  cast: (beat) =>
    withRest({
      camera: beat === 0 ? CAM.clinicTalk : { ...CAM.report, dur: 2.0 },
      ravi: { ...RAVI_CLINIC, rash: true, mood: 'neutral' },
      doctor: { ...REST.doctor, pose: beat === 0 ? 'laptop' : 'stand', mood: 'neutral' },
    }),
  Layer: ({ beat }) => (
    <>
      <BeatPanel show={beat === 0} id="form">
        <ReportForm />
      </BeatPanel>
      <BeatPanel show={beat === 1} id="defs">
        <DefCard x={96} t={0.6} title="Spontaneous report" body="Sent voluntarily by a healthcare professional or a patient. It does not come from a clinical study." />
        <DefCard x={984} t={1.0} title="MAH · Marketing Authorization Holder" body="The company licensed to sell the medicine. By law it must collect, assess and report its safety." />
      </BeatPanel>
      <BeatPanel show={beat === 2} id="next">
        <AfterReport />
      </BeatPanel>
    </>
  ),
  // the flight fades out (no cut) when the camera moves on in beat 3
  WorldLayer: ({ beat }) => (
    <AnimatePresence>
      {beat === 1 && (
        <motion.div key="flight" style={{ position: 'absolute', left: 0, top: 0 }} exit={{ opacity: 0, transition: { duration: 0.4 } }}>
          <ReportFlight />
        </motion.div>
      )}
    </AnimatePresence>
  ),
};
