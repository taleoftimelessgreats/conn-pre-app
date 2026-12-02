import { motion } from 'framer-motion';
import { Fragment } from 'react';
import { useAt } from '../../../engine/clock';
import { BeatPanel } from '../../../engine/pan';
import type { SceneDef } from '../../../engine/types';
import { Box } from '../../../components/kit';
import type { Cast } from '../cast';
import { CHART_CODES, CHART_LINE, CLINICAL_TERMS, CODER_NAME } from '../data';
import { FLOOR, P } from '../World';
import {
  ACT2,
  ACT3,
  CAM,
  ChartGlyph,
  CodeChip,
  EASE,
  Fly,
  In,
  Panel,
  PaymentChip,
  RAVI_OUTSIDE,
  REST,
  Say,
  Tag,
  Trail,
  withCoder,
  withRest,
} from './shared';

/* where the chart leaves the clinic, and where things land at the insurer */
const CLINIC_OUT = { x: 6560, y: 600 };
const INSURER_IN = { x: P.claimsDesk.x, y: 650 };
const CODING_DESK = { x: P.coderDesk.x, y: 650 };
/** payments land on the clinic's reception desk / in the billing office */
const RECEPTION = { x: 6075, y: 570 };
const BILLING = { x: P.annex.x0 + 150, y: 640 };
const ROUTE_LIFT = 900;

/** Act 2 onwards: Ravi is well again; the coding office stays dark until Scene 12. */
const insured = (c: Cast): Cast => withRest({ ravi: RAVI_OUTSIDE, ...c });

/* ================================================================== */
/* Scene 7: The same visit, insured                                    */
/* ================================================================== */

const TO_CLINIC = { delay: 0.4, dur: 3.6 };
const WALK_OUT = { delay: 0.5, dur: 2.0 };

function WhoPays() {
  return (
    <Box x={1180} y={330} w={644}>
      <In t={WALK_OUT.delay + WALK_OUT.dur}>
        <div className="card" style={{ padding: '40px 40px', borderLeft: '6px solid var(--green)' }}>
          <div style={{ fontSize: 56, fontWeight: 780, lineHeight: 1.1, letterSpacing: '-0.02em' }}>So who pays the bill?</div>
        </div>
      </In>
    </Box>
  );
}

export const insuredVisit: SceneDef<Cast> = {
  id: 'insured-visit',
  number: 7,
  act: ACT2,
  title: 'The insured visit',
  beats: 2,
  headline: ['Now the same visit in the US, UK or Japan.', 'He walks out. Nothing to pay at the counter.'],
  notes: [
    'Cross the border on the signpost: countries where most people have health insurance. Ravi’s ear feels blocked, so he visits a clinic. The doctor treats him.',
    'And he simply walks out: no registration fee, no lab counter, no bill at the door. (Some plans charge a small co-pay; the bulk of the bill goes elsewhere.) Ask the room the question on screen and take a few answers before moving on.',
  ],
  cast: (beat) =>
    withRest({
      camera: beat === 0 ? { ...CAM.clinic, at: TO_CLINIC.delay, dur: TO_CLINIC.dur } : CAM.clinicDoor,
      ravi:
        beat === 0
          ? { x: P.abroadPatient, y: FLOOR, walk: true, ...TO_CLINIC, mood: 'neutral' }
          : { x: P.outside, y: FLOOR, walk: true, ...WALK_OUT, mood: 'happy' },
      // b1: the doctor walks Ravi to the door
      docAbroad: beat === 0 ? { ...REST.docAbroad, pose: 'point' } : { x: 6260, y: FLOOR, walk: true, delay: 0.6, dur: 1.6, pose: 'wave', mood: 'happy' },
      paid: beat === 1 ? { total: 0 } : undefined,
    }),
  Layer: ({ beat }) => (
    <BeatPanel show={beat === 1} id="who">
      <WhoPays />
    </BeatPanel>
  ),
  WorldLayer: ({ beat }) =>
    beat === 0 ? (
      <>
        <Say x={P.abroadPatient} y={360} ax={0.7} at={4.3} width={340}>
          My ear feels blocked.
        </Say>
        <Say x={P.docAbroad} y={360} ax={0.3} at={5.3} width={320}>
          Let’s clear that up.
        </Say>
      </>
    ) : null,
};

/* ================================================================== */
/* Scene 8: The insurer pays                                           */
/* ================================================================== */

const CHART_FLY = { at: 2.4, dur: 2.0 };
const PAY_BACK = { at: 1.8, dur: 1.8 };

function Definition({ term, body, t = 0.8 }: { term: string; body: string; t?: number }) {
  return (
    <Box x={96} y={240} w={900}>
      <In t={t}>
        <div className="card" style={{ padding: '28px 34px' }}>
          <div className="label green" style={{ fontSize: 18 }}>
            {term}
          </div>
          <div style={{ fontSize: 30, lineHeight: 1.4, marginTop: 12 }}>{body}</div>
        </div>
      </In>
    </Box>
  );
}

function RouteTags({ at = [0, 0] }: { at?: [number, number] }) {
  return (
    <>
      <Tag x={6360} y={-190} at={at[0]} tone="blue" size={26}>
        Hospital
      </Tag>
      <Tag x={(P.tower.x0 + P.tower.x1) / 2} y={P.tower.top - 50} at={at[1]} tone="blue" size={26}>
        Insurer
      </Tag>
    </>
  );
}

export const insurerPays: SceneDef<Cast> = {
  id: 'insurer-pays',
  number: 8,
  act: ACT2,
  title: 'The insurer pays',
  beats: 2,
  headline: ['The answer: his health insurer.', 'It reviews the chart, then pays the hospital.'],
  notes: [
    'After treatment, the hospital sends Ravi’s medical record of the visit, the chart, to his insurer. (In the UK most care is paid by the NHS and in Japan by national health insurance: the payer differs, the paperwork works the same way.)',
    'The insurer’s claims team reviews the chart and settles the claim: the payment goes to the hospital, not to Ravi.',
  ],
  cast: (beat) =>
    insured({
      camera: beat === 0 ? { ...CAM.claimRoute, dur: 2.2 } : CAM.claimRoute,
      docAbroad: beat === 0 ? { ...REST.docAbroad, walk: true, delay: 0.4, dur: 1.4 } : REST.docAbroad,
      claims: { ...REST.claims, pose: beat === 1 ? 'laptop' : 'stand' },
    }),
  Layer: ({ beat }) => (
    <>
      <BeatPanel show={beat === 0} id="chart">
        <Definition term="The chart" body="The patient’s medical record of the visit: what was wrong, and what was done." t={CHART_FLY.at + CHART_FLY.dur} />
      </BeatPanel>
      <BeatPanel show={beat === 1} id="claim">
        <Definition term="The claim" body="The hospital’s request to the insurer to pay for that visit." t={0.6} />
      </BeatPanel>
    </>
  ),
  WorldLayer: ({ beat }) =>
    beat === 0 ? (
      <>
        <RouteTags at={[1.6, CHART_FLY.at + CHART_FLY.dur]} />
        <Trail from={CLINIC_OUT} to={INSURER_IN} lift={ROUTE_LIFT} at={CHART_FLY.at} />
        <Fly from={CLINIC_OUT} to={INSURER_IN} lift={ROUTE_LIFT} at={CHART_FLY.at} dur={CHART_FLY.dur} scale={2.6}>
          <ChartGlyph size={44} />
        </Fly>
      </>
    ) : (
      <>
        <RouteTags />
        <div style={{ position: 'absolute', left: INSURER_IN.x - 40, top: INSURER_IN.y - 140 }}>
          <ChartGlyph size={80} />
        </div>
        <Trail from={INSURER_IN} to={RECEPTION} lift={ROUTE_LIFT} at={PAY_BACK.at} tone="var(--amber)" />
        <Fly from={INSURER_IN} to={RECEPTION} lift={ROUTE_LIFT} at={PAY_BACK.at} dur={PAY_BACK.dur} scale={2.4}>
          <PaymentChip />
        </Fly>
      </>
    ),
};

/* ================================================================== */
/* Scene 9: Every visit: Revenue Cycle Management                       */
/* ================================================================== */

const RCM_STEPS = [
  { k: 'Treat', v: 'the patient' },
  { k: 'Document', v: 'care in the chart' },
  { k: 'Code', v: 'every diagnosis and procedure', coding: true },
  { k: 'Submit', v: 'the claim' },
  { k: 'Collect', v: 'the payment' },
];

/** The revenue cycle as one row; with `coding`, the new Code step slots in, highlighted. */
function RcmCycle({ coding = false, t0 = 0.6, label }: { coding?: boolean; t0?: number; label: string }) {
  const steps = RCM_STEPS.filter((s) => coding || !s.coding);
  return (
    <Box x={96} y={240} w={1728}>
      <In t={t0}>
        <div className="card" style={{ padding: '26px 34px 30px' }}>
          <div className="label green" style={{ fontSize: 18 }}>
            {label}
          </div>
          <div style={{ display: 'flex', alignItems: 'stretch', gap: 14, marginTop: 20 }}>
            {steps.map((s, i) => (
              <Fragment key={s.k}>
                {i > 0 && (
                  <In t={t0 + 0.2 + i * 0.25} style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ fontSize: 34, color: 'var(--ink-3)' }}>→</span>
                  </In>
                )}
                <In t={t0 + 0.2 + i * 0.25} style={{ flex: 1, display: 'flex' }}>
                  <div
                    style={{
                      flex: 1,
                      borderRadius: 16,
                      padding: '16px 20px',
                      background: s.coding ? 'var(--green-dim)' : 'var(--surface-2)',
                      border: `2px solid ${s.coding ? 'var(--green)' : 'transparent'}`,
                    }}
                  >
                    <div style={{ fontSize: 32, fontWeight: 760, color: s.coding ? 'var(--green-3)' : 'var(--ink)' }}>{s.k}</div>
                    <div style={{ fontSize: 20, color: 'var(--ink-2)', marginTop: 4, lineHeight: 1.3 }}>{s.v}</div>
                  </div>
                </In>
              </Fragment>
            ))}
            <In t={t0 + 0.2 + steps.length * 0.25} style={{ display: 'flex', alignItems: 'center' }}>
              <span style={{ fontSize: 40, color: 'var(--green)' }}>↺</span>
            </In>
          </div>
        </div>
      </In>
    </Box>
  );
}

/** Charts keep flowing to the insurer and payments keep coming back. */
function Stream() {
  return (
    <>
      <Trail from={CLINIC_OUT} to={INSURER_IN} lift={ROUTE_LIFT} at={0} />
      {[0, 1, 2].map((i) => (
        <Fragment key={i}>
          <Fly from={CLINIC_OUT} to={INSURER_IN} lift={ROUTE_LIFT} at={0.4 + i * 1.1} dur={2.2} loop={3.3} fade scale={2.2}>
            <ChartGlyph size={44} />
          </Fly>
          <Fly from={INSURER_IN} to={RECEPTION} lift={ROUTE_LIFT - 260} at={1.6 + i * 1.1} dur={2.2} loop={3.3} fade scale={2}>
            <PaymentChip />
          </Fly>
        </Fragment>
      ))}
    </>
  );
}

export const rcm: SceneDef<Cast> = {
  id: 'revenue-cycle',
  number: 9,
  act: ACT2,
  title: 'Revenue Cycle Management',
  beats: 2,
  headline: ['Every patient. Every visit. Every day.', 'This whole loop has a name.'],
  notes: [
    'This happens for every patient and every visit: millions of charts going to insurers, and payments coming back.',
    'Revenue Cycle Management, RCM: the end-to-end process of documenting care, submitting claims and collecting payment. Hospitals run whole departments for it, and much of the work is outsourced to RCM companies in India.',
  ],
  cast: () => insured({ camera: CAM.claimRoute, claims: { ...REST.claims, pose: 'laptop' } }),
  Layer: ({ beat }) => (
    <BeatPanel show={beat === 1} id="rcm">
      <RcmCycle label="RCM · Revenue Cycle Management" />
    </BeatPanel>
  ),
  WorldLayer: () => (
    <>
      <RouteTags />
      <Stream />
    </>
  ),
};

/* ================================================================== */
/* Scene 10: Clinical language                                         */
/* ================================================================== */

function TermsCard() {
  return (
    <Panel y={250}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.3fr', columnGap: 24 }}>
        <div className="label" style={{ fontSize: 16 }}>
          We say
        </div>
        <div className="label green" style={{ fontSize: 16 }}>
          The chart says
        </div>
        {CLINICAL_TERMS.map((r, i) => (
          <Fragment key={r.plain}>
            <In t={0.8 + i * 0.5} style={{ padding: '18px 0', borderTop: '1px solid var(--rule-soft)', marginTop: i ? 0 : 12 }}>
              <span style={{ fontSize: 28, color: 'var(--ink-2)' }}>{r.plain}</span>
            </In>
            <In t={1.0 + i * 0.5} style={{ padding: '18px 0', borderTop: '1px solid var(--rule-soft)', marginTop: i ? 0 : 12 }}>
              <span style={{ fontSize: 28, fontWeight: 720 }}>{r.chart}</span>
            </In>
          </Fragment>
        ))}
      </div>
    </Panel>
  );
}

function ChartPaper({ mark = 1.6 }: { mark?: number }) {
  const on = useAt(mark);
  return (
    <Panel y={280}>
      <div className="label" style={{ fontSize: 16 }}>
        Chart · Lakeside Medical
      </div>
      <In t={0.6}>
        <div style={{ marginTop: 18, borderRadius: 14, background: '#f5f7f4', color: '#1d2420', padding: '26px 28px', fontSize: 32, lineHeight: 1.5, fontWeight: 560 }}>
          {CHART_LINE.map((p, i) =>
            p.term ? (
              <span key={i} style={{ position: 'relative', fontWeight: 760, whiteSpace: 'nowrap' }}>
                <motion.span
                  initial={false}
                  animate={{ scaleX: on ? 1 : 0 }}
                  transition={{ duration: 0.5, ease: EASE }}
                  style={{ position: 'absolute', left: -4, right: -4, bottom: 2, height: 14, borderRadius: 4, background: '#f2b54466', originX: 0, zIndex: 0 }}
                />
                <span style={{ position: 'relative' }}>{p.text}</span>
              </span>
            ) : (
              <span key={i}>{p.text}</span>
            ),
          )}
        </div>
      </In>
    </Panel>
  );
}

export const clinicalLanguage: SceneDef<Cast> = {
  id: 'clinical-language',
  number: 10,
  act: ACT3,
  title: 'Clinical language',
  beats: 2,
  headline: ['Doctors write in clinical language.', 'A line from Ravi’s chart.'],
  notes: [
    'Doctors are trained to write precisely, in medical terms: “diabetes mellitus”, not “sugar”; “cerumen impaction”, not “ear wax blockage”.',
    'Read the line. Ask the room: what is cerumen impaction? It is simply ear wax blocking the ear, and ear irrigation is washing it out. Now imagine reading thousands of lines like this every day without medical training.',
  ],
  cast: () => insured({ camera: { ...CAM.clinic, dur: 2.4 }, docAbroad: { ...REST.docAbroad, pose: 'laptop', mood: 'neutral' } }),
  Layer: ({ beat }) => (
    <>
      <BeatPanel show={beat === 0} id="terms">
        <TermsCard />
      </BeatPanel>
      <BeatPanel show={beat === 1} id="line">
        <ChartPaper />
      </BeatPanel>
    </>
  ),
};

/* ================================================================== */
/* Scene 11: The claims desk                                           */
/* ================================================================== */

const PROBLEMS = [
  { k: 'Slow', v: 'Every free-text chart has to be read word by word.' },
  { k: 'Easy to get wrong', v: 'One misread term means a wrong payment or a denied claim.' },
];

export const claimsDesk: SceneDef<Cast> = {
  id: 'claims-desk',
  number: 11,
  act: ACT3,
  title: 'The claims desk',
  beats: 1,
  headline: 'Claims staff aren’t trained clinicians.',
  notes:
    'At the insurer, the people settling claims usually have no clinical training. Free-text charts are slow for them to read and easy to misread: a wrong payment, or a denied claim the hospital has to chase.',
  cast: () => insured({ camera: { ...CAM.claimsDesk, dur: 2.4 }, claims: { ...REST.claims, pose: 'think', mood: 'worried' } }),
  Layer: () => (
    <Box x={1180} y={260} w={644} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {PROBLEMS.map((p, i) => (
        <In key={p.k} t={3.6 + i * 0.5}>
          <div className="card" style={{ padding: '22px 28px', borderLeft: '5px solid var(--red)' }}>
            <div style={{ fontSize: 32, fontWeight: 760 }}>{p.k}</div>
            <div style={{ fontSize: 23, color: 'var(--ink-2)', marginTop: 6, lineHeight: 1.4 }}>{p.v}</div>
          </div>
        </In>
      ))}
    </Box>
  ),
  WorldLayer: () => (
    <>
      <div style={{ position: 'absolute', left: INSURER_IN.x - 40, top: INSURER_IN.y - 140 }}>
        <ChartGlyph size={80} />
      </div>
      <Say x={P.claims} y={360} ax={0.3} at={2.6} width={420}>
        Cerumen impaction? Is that even covered?
      </Say>
    </>
  ),
};

/* ================================================================== */
/* Scene 12: The medical coder                                         */
/* ================================================================== */

const TO_CODER = { at: 2.4, dur: 1.1 };
const CODES_FLY = { at: 2.0, dur: 1.8 };

function ChartToCodes() {
  const t0 = TO_CODER.at + TO_CODER.dur + 0.4;
  return (
    <Panel y={260}>
      <div className="label" style={{ fontSize: 17 }}>
        Chart in, codes out
      </div>
      {CHART_CODES.map((c, i) => (
        <In key={c.code} t={t0 + i * 0.8}>
          <div style={{ padding: '20px 0', borderTop: i ? '1px solid var(--rule-soft)' : 'none', marginTop: i ? 0 : 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <span style={{ fontSize: 28, fontWeight: 650, color: 'var(--ink-2)' }}>“{c.term}”</span>
              <span style={{ fontSize: 28, color: 'var(--ink-3)' }}>→</span>
              <CodeChip code={c.code} set={c.set} size={26} />
            </div>
            <div className="mono" style={{ fontSize: 17, color: 'var(--ink-3)', marginTop: 10 }}>
              {c.set} · {c.means}
            </div>
          </div>
        </In>
      ))}
    </Panel>
  );
}

export const medicalCoder: SceneDef<Cast> = {
  id: 'medical-coder',
  number: 12,
  act: ACT3,
  title: 'Enter the medical coder',
  beats: 2,
  headline: ['So RCM added a role: the medical coder.', 'Codes go to the insurer. The claim settles.'],
  notes: [
    `The fix is a dedicated RCM role. Meet ${CODER_NAME}, a medical coder. She reads the chart and turns every diagnosis and procedure into a standard code: cerumen impaction becomes H61.20, ear irrigation becomes 69209. (The chart doesn’t say which ear, so it gets the “ear not specified” code. Hold that thought for the AI section.)`,
    'The codes, not the free text, go to the insurer. Claims staff and their systems read codes instantly, so the claim is filed and settled quickly. Coding is now a step in the revenue cycle.',
  ],
  cast: (beat) =>
    withCoder({
      camera: beat === 0 ? { ...CAM.coding, dur: 2.4 } : { ...CAM.claimRoute, dur: 1.8 },
      coder: { x: P.coder, y: FLOOR, pose: beat === 0 ? 'laptop' : 'point', mood: 'happy' },
      claims: { ...REST.claims, pose: beat === 1 ? 'laptop' : 'stand', mood: beat === 1 ? 'happy' : 'neutral' },
    }),
  Layer: ({ beat }) => (
    <>
      <BeatPanel show={beat === 0} id="codes">
        <ChartToCodes />
      </BeatPanel>
      <BeatPanel show={beat === 1} id="cycle">
        <RcmCycle coding label="RCM, with coding" t0={0.5} />
      </BeatPanel>
    </>
  ),
  WorldLayer: ({ beat }) =>
    beat === 0 ? (
      <>
        <Tag x={P.coder} y={330} at={1.8}>
          {CODER_NAME} · medical coder
        </Tag>
        <Fly from={CLINIC_OUT} to={CODING_DESK} lift={260} at={TO_CODER.at} dur={TO_CODER.dur} scale={1.8}>
          <ChartGlyph size={44} />
        </Fly>
      </>
    ) : (
      <>
        <RouteTags />
        <Trail from={{ x: P.coder, y: 560 }} to={{ x: 9060, y: 640 }} lift={600} at={CODES_FLY.at} />
        {CHART_CODES.map((c, i) => (
          <Fly key={c.code} from={{ x: P.coder, y: 560 }} to={{ x: 9060, y: 640 - i * 60 }} lift={600} at={CODES_FLY.at + i * 0.25} dur={CODES_FLY.dur} scale={1.6}>
            <CodeChip code={c.code} set={c.set} />
          </Fly>
        ))}
        <Fly from={INSURER_IN} to={BILLING} lift={500} at={CODES_FLY.at + CODES_FLY.dur + 0.8} dur={1.6} scale={2.2}>
          <PaymentChip />
        </Fly>
      </>
    ),
};
