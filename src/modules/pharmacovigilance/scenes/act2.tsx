import { motion } from 'framer-motion';
import { useAt } from '../../../engine/clock';
import { BeatPanel } from '../../../engine/pan';
import type { LayerProps, SceneDef } from '../../../engine/types';
import { Box } from '../../../components/kit';
import { CheckIcon, CrossIcon, DatabaseIcon } from '../../../components/icons';
import type { Cast } from '../cast';
import { CASE_ID, DSA, FIR_NO, MEDDRA, MIN_CRITERIA, OFFICER, SAFETY_DBS, SERIOUSNESS } from '../data';
import { FLOOR, P } from '../World';
import { Vigil } from '../Vigil';
import { ACT2, CAM, EASE, In, Panel, REST, RAVI_HOME_WELL, ReportGlyph, Say, Step } from './shared';

const withRest = (c: Cast): Cast => ({ ...REST, ravi: RAVI_HOME_WELL, ...c });

/* ================================================================== */
/* Scene 6: Case creation, the police analogy                          */
/* ================================================================== */

const POLICE_STEPS = [
  { title: 'A crime is reported', detail: 'by the person it happened to' },
  { title: 'Registered as a case', detail: FIR_NO },
  { title: 'Assigned to an officer', detail: `${OFFICER.name}, ${OFFICER.role}` },
  { title: 'Investigated', detail: 'questions, evidence, findings' },
];

const PV_STEPS = [
  { title: 'An adverse event is reported', detail: 'by the doctor, the reporter' },
  { title: 'Logged as an ICSR', detail: 'Individual Case Safety Report' },
  { title: 'Assigned to a DSA', detail: `${DSA.name}, ${DSA.role}` },
  { title: 'Processed', detail: 'checked, coded, assessed, submitted' },
];

const STEP_T = [1.2, 2.3, 3.4, 4.5];

const PAIRS = [
  ['Crime', 'Adverse event'],
  ['FIR (case number)', 'ICSR (case ID)'],
  ['Police officer', 'Drug Safety Associate'],
  ['Investigation', 'Case processing'],
];

function StepsPanel({ label, steps, tone }: { label: string; steps: typeof POLICE_STEPS; tone: string }) {
  return (
    <Panel x={1150} y={250} w={674}>
      <div className="label" style={{ fontSize: 18, color: tone }}>
        {label}
      </div>
      <div style={{ marginTop: 10 }}>
        {steps.map((s, i) => (
          <Step key={s.title} n={i + 1} title={s.title} detail={s.detail} t={STEP_T[i]} tone={tone} />
        ))}
      </div>
    </Panel>
  );
}

function PairsCard() {
  return (
    <Box x={200} y={668} w={1520}>
      <In t={1.6}>
        <div className="card" style={{ padding: '22px 40px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 70px 1fr', alignItems: 'center', rowGap: 6 }}>
            <div className="label" style={{ fontSize: 17, color: 'var(--blue)' }}>
              Police
            </div>
            <div />
            <div className="label green" style={{ fontSize: 17 }}>
              Pharmacovigilance
            </div>
            {PAIRS.map(([a, b], i) => (
              <motion.div key={a} style={{ display: 'contents' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.0 + i * 0.35, duration: 0.5 }}>
                <div style={{ fontSize: 32, fontWeight: 650, padding: '8px 0' }}>{a}</div>
                <div className="mono" style={{ fontSize: 30, color: 'var(--ink-3)', textAlign: 'center' }}>
                  =
                </div>
                <div style={{ fontSize: 32, fontWeight: 650, color: 'var(--ink)' }}>{b}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </In>
    </Box>
  );
}

/** The case folder: appears on the case board, then lands on the officer's desk. */
function CaseFolder() {
  return (
    <motion.div
      style={{ position: 'absolute', left: 0, top: 0, width: 64, height: 46, marginLeft: -32, marginTop: -23, borderRadius: 6, background: 'var(--amber)', boxShadow: '0 6px 16px #0007' }}
      initial={{ x: P.caseBoard.x, y: P.caseBoard.y, opacity: 0, scale: 0.6 }}
      animate={{ x: [P.caseBoard.x, P.caseBoard.x, 5600], y: [P.caseBoard.y, P.caseBoard.y, 742], opacity: 1, scale: 1 }}
      transition={{
        x: { delay: STEP_T[1], duration: STEP_T[2] - STEP_T[1] + 0.6, times: [0, 0.6, 1], ease: 'easeInOut' },
        y: { delay: STEP_T[1], duration: STEP_T[2] - STEP_T[1] + 0.6, times: [0, 0.6, 1], ease: 'easeInOut' },
        opacity: { delay: STEP_T[1], duration: 0.3 },
        scale: { delay: STEP_T[1], duration: 0.4 },
      }}
    />
  );
}

function Magnifier({ x, y, at }: { x: number; y: number; at: number }) {
  return (
    <motion.svg
      width={70}
      height={70}
      viewBox="0 0 24 24"
      style={{ position: 'absolute', left: x - 35, top: y - 35 }}
      initial={{ opacity: 0, scale: 0.5, rotate: -20 }}
      animate={{ opacity: 1, scale: 1, rotate: [0, -12, 0] }}
      transition={{ delay: at, duration: 0.6, rotate: { delay: at + 0.6, duration: 1.4, repeat: Infinity } }}
      fill="none"
      stroke="var(--ink)"
      strokeWidth={2.2}
      strokeLinecap="round"
    >
      <circle cx={10} cy={10} r={6} fill="var(--blue-dim)" />
      <path d="M14.5 14.5 L20 20" />
    </motion.svg>
  );
}

function ReportDrop() {
  return (
    <motion.div
      style={{ position: 'absolute', left: 0, top: 0 }}
      initial={{ x: P.inbox.x, y: P.inbox.y - 260, opacity: 0 }}
      animate={{ x: P.inbox.x, y: P.inbox.y - 30, opacity: 1 }}
      transition={{ delay: STEP_T[0], duration: 0.8, ease: EASE }}
    >
      <div style={{ position: 'absolute', transform: 'translate(-50%, -50%)' }}>
        <ReportGlyph size={40} />
      </div>
    </motion.div>
  );
}

function PoliceWorld({ beat }: LayerProps) {
  if (beat === 0)
    return (
      <>
        <Say x={P.citizen.x} y={FLOOR - 300} at={STEP_T[0]} width={320}>
          My phone was stolen!
        </Say>
        <CaseFolder />
        <Magnifier x={P.officer.x + 70} y={FLOOR - 250} at={STEP_T[3]} />
      </>
    );
  if (beat === 1)
    return (
      <>
        <ReportDrop />
        <Magnifier x={P.dsa.x + 90} y={P.dsa.y - 250} at={STEP_T[3]} />
      </>
    );
  return null;
}

export const caseCreation: SceneDef<Cast> = {
  id: 'case-creation',
  number: 6,
  act: ACT2,
  title: 'Case creation (police analogy)',
  beats: 3,
  headline: ['Think of how police handle a crime.', 'A safety report is handled the same way.', 'Same process, different words.'],
  notes: [
    'A citizen reports a stolen phone. The station registers it as a case with an FIR number and assigns it to an officer, who investigates.',
    'Inside the drug company, the doctor’s report lands in the safety team’s queue. It is logged as an Individual Case Safety Report, an ICSR, with its own case ID, and assigned to Priya, a Drug Safety Associate. She will investigate it like an officer.',
    'Read the pairs. Crime = adverse event. FIR = ICSR. Officer = DSA. Investigation = case processing. Next we watch Priya investigate.',
  ],
  cast: (beat) =>
    withRest({
      camera: beat === 0 ? CAM.police : beat === 1 ? CAM.safety : CAM.both,
      officer: { ...REST.officer, pose: beat === 0 ? 'think' : 'stand' },
      citizen: { ...REST.citizen, pose: beat === 0 ? 'point' : 'stand', mood: beat === 0 ? 'worried' : 'neutral' },
      dsa: { ...REST.dsa, pose: beat === 1 ? 'point' : 'stand' },
    }),
  Layer: ({ beat }) => (
    <>
      <BeatPanel show={beat === 0} id="police">
        <StepsPanel label="Police" steps={POLICE_STEPS} tone="var(--blue)" />
      </BeatPanel>
      <BeatPanel show={beat === 1} id="pv">
        <StepsPanel label="Pharmacovigilance" steps={PV_STEPS} tone="var(--green)" />
      </BeatPanel>
      <BeatPanel show={beat === 2} id="pairs">
        <PairsCard />
      </BeatPanel>
    </>
  ),
  WorldLayer: PoliceWorld,
};

/* ================================================================== */
/* Scene 7: Case processing                                            */
/* ================================================================== */

const COL = { x: 1060, w: 764 };

function Criteria() {
  return (
    <Panel x={COL.x} y={230} w={COL.w}>
      <div className="label" style={{ fontSize: 17 }}>
        Source document · four minimum criteria
      </div>
      <div style={{ marginTop: 18, borderRadius: 14, background: '#f5f7f4', color: '#1d2420', padding: '18px 22px' }}>
        {MIN_CRITERIA.map((c, i) => (
          <CriterionRow key={c.k} i={i} k={c.k} v={c.v} />
        ))}
      </div>
      <In t={1.4 + MIN_CRITERIA.length * 0.8} style={{ marginTop: 20 }}>
        <span className="chip green" style={{ fontSize: 20 }}>
          <CheckIcon size={18} color="var(--green)" /> 4 of 4 · valid case
        </span>
      </In>
    </Panel>
  );
}

function CriterionRow({ i, k, v }: { i: number; k: string; v: string }) {
  const at = 1.2 + i * 0.8;
  const on = useAt(at);
  return (
    <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 14, padding: '11px 8px' }}>
      <motion.div
        initial={{ scaleX: 0 }}
        animate={{ scaleX: on ? 1 : 0 }}
        transition={{ duration: 0.5, ease: EASE }}
        style={{ position: 'absolute', inset: 2, borderRadius: 8, background: '#0dcf7640', originX: 0 }}
      />
      <span style={{ position: 'relative', width: 34, height: 34, borderRadius: 17, background: on ? '#0b8f52' : '#d3dcd4', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none', transition: 'background 0.3s' }}>
        <CheckIcon size={20} color={on ? '#fff' : '#d3dcd4'} />
      </span>
      <div style={{ position: 'relative' }}>
        <div className="mono" style={{ fontSize: 15, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#5d6961' }}>
          {k}
        </div>
        <div style={{ fontSize: 26, fontWeight: 650 }}>{v}</div>
      </div>
    </div>
  );
}

function Coding() {
  return (
    <Panel x={COL.x} y={230} w={COL.w}>
      <div className="label" style={{ fontSize: 17 }}>
        MedDRA coding
      </div>
      <In t={0.8} style={{ marginTop: 16 }}>
        <div className="mono" style={{ fontSize: 22, color: 'var(--ink-3)' }}>
          Reported as
        </div>
        <div style={{ fontSize: 30, fontWeight: 650, marginTop: 4 }}>“Rash on both arms and face”</div>
      </In>
      <div style={{ marginTop: 18, display: 'flex', flexDirection: 'column', gap: 8 }}>
        {/* SOC at the top, LLT at the bottom; it fills in bottom-up, the way a term is coded */}
        {MEDDRA.map((m, i) => {
          const pt = m.level === 'PT';
          return (
            <In key={m.level} t={1.6 + (MEDDRA.length - 1 - i) * 0.35} dy={10}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  padding: '10px 16px',
                  marginLeft: i * 22,
                  borderRadius: 12,
                  background: pt ? 'var(--green-dim)' : 'var(--surface-2)',
                  border: `1px solid ${pt ? 'var(--green)' : 'var(--rule-soft)'}`,
                }}
              >
                <span className="mono" style={{ width: 62, fontSize: 18, fontWeight: 700, color: pt ? 'var(--green-3)' : 'var(--ink-3)' }}>
                  {m.level}
                </span>
                <span style={{ flex: 1, fontSize: 23, fontWeight: pt ? 700 : 500 }}>{m.term}</span>
                {m.code && (
                  <span className="mono tnum" style={{ fontSize: 18, color: 'var(--ink-2)' }}>
                    {m.code}
                  </span>
                )}
              </div>
            </In>
          );
        })}
      </div>
      <In t={3.8} style={{ marginTop: 18 }}>
        <span className="chip" style={{ fontSize: 18 }}>
          Taken for “fever” → PT Pyrexia · 10037660
        </span>
      </In>
    </Panel>
  );
}

function Assessment() {
  return (
    <Panel x={COL.x} y={230} w={COL.w}>
      <div className="label" style={{ fontSize: 17 }}>
        Seriousness
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 14 }}>
        {SERIOUSNESS.map((s, i) => (
          <In key={s} t={0.8 + i * 0.18} dy={8}>
            <span className="chip" style={{ fontSize: 17, padding: '6px 12px' }}>
              <CrossIcon size={14} color="var(--ink-3)" /> {s}
            </span>
          </In>
        ))}
      </div>
      <In t={2.2} style={{ marginTop: 14 }}>
        <span className="chip green" style={{ fontSize: 20 }}>
          Non-serious
        </span>
      </In>
      <div style={{ height: 1, background: 'var(--rule)', margin: '24px 0 20px' }} />
      <div className="label" style={{ fontSize: 17 }}>
        Causality
      </div>
      <In t={3.0} style={{ marginTop: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span className="chip" style={{ fontSize: 18 }}>1:00 PM tablet</span>
          <span style={{ flex: 1, height: 3, background: 'var(--rule)', borderRadius: 2 }} />
          <span className="mono" style={{ fontSize: 18, color: 'var(--ink-2)' }}>1 hour</span>
          <span style={{ flex: 1, height: 3, background: 'var(--rule)', borderRadius: 2 }} />
          <span className="chip red" style={{ fontSize: 18 }}>2:00 PM rash</span>
        </div>
      </In>
      <In t={3.8} style={{ marginTop: 16 }}>
        <div style={{ fontSize: 23, color: 'var(--ink-2)', lineHeight: 1.45 }}>The timing fits, but the viral fever could also cause a rash.</div>
      </In>
      <In t={4.6} style={{ marginTop: 16 }}>
        <span className="chip amber" style={{ fontSize: 20 }}>
          Possible · WHO-UMC scale
        </span>
      </In>
    </Panel>
  );
}

function Submit() {
  const inDb = useAt(2.2);
  return (
    <Panel x={COL.x} y={230} w={COL.w}>
      <div className="label" style={{ fontSize: 17 }}>
        Safety database
      </div>
      <div style={{ position: 'relative', height: 200, marginTop: 18, display: 'flex', alignItems: 'center', gap: 22 }}>
        <div style={{ position: 'relative', width: 340, padding: '18px 20px', borderRadius: 14, background: 'var(--surface-2)', border: '1px solid var(--rule)', flex: 'none' }}>
          <div className="mono" style={{ fontSize: 17, color: 'var(--green)' }}>
            ICSR · {CASE_ID}
          </div>
          <div style={{ fontSize: 22, marginTop: 8, lineHeight: 1.45, color: 'var(--ink-2)' }}>
            Paracetamol → Rash
            <br />
            Non-serious · Possible
          </div>
        </div>
        <div style={{ position: 'relative', flex: 1, height: 4 }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 0, borderTop: '4px dotted var(--rule)' }} />
          <motion.div
            initial={{ left: '0%', opacity: 0 }}
            animate={{ left: ['0%', '100%'], opacity: [0, 1, 1, 0] }}
            transition={{ delay: 0.9, duration: 1.3, ease: 'easeInOut', opacity: { delay: 0.9, duration: 1.3, times: [0, 0.15, 0.8, 1] } }}
            style={{ position: 'absolute', top: -26 }}
          >
            <div style={{ transform: 'translateX(-50%)' }}>
              <ReportGlyph size={40} />
            </div>
          </motion.div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, flex: 'none' }}>
          <motion.div
            animate={{ scale: inDb ? [1, 1.12, 1] : 1 }}
            transition={{ duration: 0.5 }}
            style={{ width: 150, height: 150, borderRadius: 28, background: inDb ? 'var(--green-dim)' : 'var(--surface-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.4s' }}
          >
            <DatabaseIcon size={84} color="var(--green)" />
          </motion.div>
          <In t={2.4} dy={6}>
            <span className="chip green" style={{ fontSize: 19 }}>
              <CheckIcon size={16} color="var(--green)" /> Submitted
            </span>
          </In>
        </div>
      </div>
      <In t={3.0} style={{ marginTop: 26 }}>
        <div className="mono" style={{ fontSize: 17, color: 'var(--ink-3)', marginBottom: 12 }}>
          Common safety databases
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {SAFETY_DBS.map((d) => (
            <span key={d} className="chip" style={{ fontSize: 20, alignSelf: 'flex-start', color: 'var(--ink)' }}>
              {d}
            </span>
          ))}
        </div>
      </In>
    </Panel>
  );
}

export const processing: SceneDef<Cast> = {
  id: 'case-processing',
  number: 7,
  act: ACT2,
  title: 'Case processing',
  beats: 4,
  headline: ['First: is this a valid case?', 'Next: enter the data and code it.', 'Is it serious? Did the drug cause it?', 'Last: submit it to the safety database.'],
  notes: [
    'Priya reads the source document and looks for the four minimum criteria: an identifiable patient, an identifiable reporter, a suspect drug and an adverse event. Without all four, it is not a valid case yet; she would follow up.',
    'She enters the case and codes the reported words into MedDRA, the standard medical dictionary. “Rash on both arms and face” becomes the Preferred Term Rash, under Skin and subcutaneous tissue disorders. The indication, fever, becomes Pyrexia.',
    'Triage and assessment. None of the six seriousness criteria apply, so it is non-serious. For causality, the timing fits, but a viral fever can also cause a rash, so on the WHO-UMC scale it is “possible”.',
    'She submits the case into the company’s safety database. Name the common ones: Oracle Argus Safety, ArisGlobal LifeSphere Safety, Veeva Vault Safety. From there it can be reported to regulators.',
  ],
  cast: (beat) =>
    withRest({
      camera: CAM.desk,
      dsa: { ...REST.dsa, pose: beat % 2 === 0 ? 'think' : 'point', mood: beat === 3 ? 'grin' : 'happy' },
    }),
  Layer: ({ beat }) => (
    <>
      <BeatPanel show={beat === 0} id="criteria">
        <Criteria />
      </BeatPanel>
      <BeatPanel show={beat === 1} id="coding">
        <Coding />
      </BeatPanel>
      <BeatPanel show={beat === 2} id="assess">
        <Assessment />
      </BeatPanel>
      <BeatPanel show={beat === 3} id="submit">
        <Submit />
      </BeatPanel>
    </>
  ),
};

/* ================================================================== */
/* Scene 8: Live demo in Connectoi Vigil                               */
/* ================================================================== */

export const liveDemo: SceneDef<Cast> = {
  id: 'connectoi-vigil',
  number: 8,
  act: ACT2,
  title: 'Live demo: Connectoi Vigil',
  beats: 2,
  headline: '',
  notes: [
    'The camera dives into Priya’s screen: this is Connectoi Vigil, our case-processing simulator. Watch it work Ravi’s case end to end.',
    'Switch to the live Vigil now and let a student drive. Come back with → when you are done.',
  ],
  cast: () => withRest({ camera: { ...CAM.monitor, dur: 1.8 }, dsa: { ...REST.dsa, pose: 'point' } }),
  Layer: ({ beat }) => <Vigil beat={beat} />,
};
