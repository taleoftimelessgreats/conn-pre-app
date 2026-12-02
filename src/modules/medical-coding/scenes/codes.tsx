import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { BeatPanel } from '../../../engine/pan';
import type { SceneDef } from '../../../engine/types';
import { Box } from '../../../components/kit';
import type { Cast } from '../cast';
import { CODE_LOOKUP, CODE_SETS, DEFINITION, PRODUCT, VISIT_CODES } from '../data';
import { FLOOR, P } from '../World';
import { ACT4, CAM, CodeChip, EASE, In, Panel, REST, RecordLine, SET_TONE, Tag, withCoder } from './shared';

/* ================================================================== */
/* Scene 13: The barcode                                               */
/* ================================================================== */

const SCAN_AT = 3.4;

/** A pack of dal riding the belt to the scanner. */
function Product() {
  return (
    <motion.div
      style={{ position: 'absolute', left: 0, top: 0 }}
      initial={{ x: 10820, y: 682, opacity: 0 }}
      animate={{ x: P.scanner.x, opacity: 1 }}
      transition={{ x: { delay: SCAN_AT - 0.9, duration: 0.9, ease: EASE }, opacity: { delay: SCAN_AT - 1.1, duration: 0.3 } }}
    >
      <div
        style={{
          position: 'absolute',
          transform: 'translate(-50%, -100%)',
          width: 96,
          height: 78,
          borderRadius: 10,
          background: '#f6d68e',
          border: '3px solid #cf9530',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 6,
          boxShadow: '0 6px 12px #0005',
        }}
      >
        <span className="mono" style={{ fontSize: 12, fontWeight: 800, color: '#5a3d0a', letterSpacing: '0.08em' }}>
          TOOR DAL
        </span>
        <Bars height={20} width={60} ink="#1d2420" />
      </div>
    </motion.div>
  );
}

/** Beep: the scanner's red line flashes and the till screen lights up. */
function ScanFlash() {
  const flash = { initial: { opacity: 0 }, animate: { opacity: [0, 1, 0] }, transition: { delay: SCAN_AT, duration: 0.6 } };
  return (
    <>
      <motion.div {...flash} style={{ position: 'absolute', left: P.scanner.x - 70, top: P.scanner.y - 90, width: 140, height: 90, borderRadius: '50% 50% 0 0', background: 'radial-gradient(ellipse at 50% 100%, #e0473caa, transparent 70%)' }} />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: SCAN_AT + 0.2, duration: 0.4 }}
        style={{ position: 'absolute', left: P.pos.x - 64, top: P.pos.y - 56, width: 128, height: 104, borderRadius: 5, boxShadow: '0 0 0 4px var(--amber), 0 0 40px var(--amber)', pointerEvents: 'none' }}
      />
    </>
  );
}

/** Deterministic barcode bars. */
function Bars({ width = 300, height = 70, ink = 'var(--ink)' }: { width?: number; height?: number; ink?: string }) {
  const widths = [3, 1, 2, 1, 1, 3, 2, 1, 1, 2, 3, 1, 1, 1, 2, 2, 1, 3, 1, 2, 1, 1, 3, 1, 2, 2, 1, 1, 3, 1, 1, 2, 1, 3, 2, 1, 1, 2, 1, 3];
  const total = widths.reduce((a, b) => a + b, 0) * 2;
  let x = 0;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${total} 10`} preserveAspectRatio="none" aria-hidden style={{ display: 'block' }}>
      {widths.map((w, i) => {
        const r = <rect key={i} x={x} y={0} width={w} height={10} fill={i % 2 ? 'transparent' : ink} />;
        x += w * 2;
        return r;
      })}
    </svg>
  );
}

function Lookup({ label, head, fields, t0, foot }: { label: string; head: ReactNode; fields: { k: string; v: string }[]; t0: number; foot?: ReactNode }) {
  return (
    <Panel y={250}>
      <div className="label" style={{ fontSize: 17 }}>
        {label}
      </div>
      <In t={t0} style={{ marginTop: 16 }}>
        {head}
      </In>
      <div style={{ height: 1, background: 'var(--rule)', margin: '20px 0 8px' }} />
      {fields.map((f, i) => (
        <RecordLine key={f.k} k={f.k} v={f.v} t={t0 + 0.5 + i * 0.2} size={24} kw={170} />
      ))}
      {foot && (
        <In t={t0 + 0.6 + fields.length * 0.2} style={{ marginTop: 18 }}>
          {foot}
        </In>
      )}
    </Panel>
  );
}

export const barcode: SceneDef<Cast> = {
  id: 'barcode',
  number: 13,
  act: ACT4,
  title: 'The barcode analogy',
  beats: 2,
  headline: ['Think of the billing counter at DMart.', 'A medical code works the same way.'],
  notes: [
    'Everyone has seen this: the cashier scans a barcode and the till instantly knows the product, its category, its price and who makes it. Nobody types “toor dal, one kilo”. The barcode is unique to that product.',
    'Medical codes work the same way: every diagnosis, procedure and service has its own unique standard code, letters and numbers, that any hospital, insurer or system reads the same way. E11.9 is type 2 diabetes mellitus without complications, everywhere.',
  ],
  cast: (beat) =>
    withCoder({
      camera: beat === 0 ? { ...CAM.market, dur: 2.6 } : CAM.market,
      cashier: REST.cashier,
    }),
  Layer: ({ beat }) => (
    <>
      <BeatPanel show={beat === 0} id="scan">
        <Lookup
          label="Scan the barcode"
          t0={SCAN_AT + 0.3}
          head={
            <div>
              <Bars />
              <div className="mono" style={{ fontSize: 24, letterSpacing: '0.18em', marginTop: 8 }}>
                {PRODUCT.barcode}
              </div>
            </div>
          }
          fields={PRODUCT.fields}
        />
      </BeatPanel>
      <BeatPanel show={beat === 1} id="code">
        <Lookup
          label="Look up the code"
          t0={0.6}
          head={
            <span className="chip blue" style={{ fontSize: 44, fontWeight: 800, letterSpacing: '0.08em', padding: '10px 24px' }}>
              {CODE_LOOKUP.code}
            </span>
          }
          fields={CODE_LOOKUP.fields}
          foot={
            <span className="chip green" style={{ fontSize: 19 }}>
              One code, one meaning, everywhere
            </span>
          }
        />
      </BeatPanel>
    </>
  ),
  WorldLayer: ({ beat }) =>
    beat === 0 ? (
      <>
        <Product />
        <ScanFlash />
      </>
    ) : null,
};

/* ================================================================== */
/* Scene 14: What medical coding is; the three code sets               */
/* ================================================================== */

function DefinitionCard() {
  return (
    <Box x={1180} y={280} w={644}>
      <In t={1.6}>
        <div className="card" style={{ padding: '34px 38px', borderLeft: '6px solid var(--green)' }}>
          <div className="label green" style={{ fontSize: 17 }}>
            Definition
          </div>
          <div style={{ fontSize: 38, fontWeight: 700, lineHeight: 1.3, marginTop: 14, letterSpacing: '-0.01em' }}>{DEFINITION}</div>
        </div>
      </In>
    </Box>
  );
}

function CodeSets() {
  return (
    <Box x={96} y={236} w={1728} style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24 }}>
      {CODE_SETS.map((c, i) => (
        <In key={c.name} t={1.2 + i * 0.4} style={{ display: 'flex' }}>
          <div className="card" style={{ flex: 1, padding: '24px 28px', borderTop: `6px solid var(--${c.tone})` }}>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 }}>
              <span style={{ fontSize: 38, fontWeight: 800, letterSpacing: '-0.02em', color: `var(--${c.tone})` }}>{c.name}</span>
              <span className="mono" style={{ fontSize: 17, color: 'var(--ink-3)' }}>
                {c.asks}
              </span>
            </div>
            <div style={{ fontSize: 28, fontWeight: 680, marginTop: 6 }}>{c.covers}</div>
            <div className="mono" style={{ fontSize: 17, color: 'var(--ink-2)', marginTop: 10 }}>
              {c.format}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 16 }}>
              <CodeChip code={c.ex} set={c.name} size={22} />
              <span style={{ fontSize: 20, color: 'var(--ink-2)' }}>{c.exMeans}</span>
            </div>
          </div>
        </In>
      ))}
    </Box>
  );
}

export const codeSets: SceneDef<Cast> = {
  id: 'what-is-coding',
  number: 14,
  act: ACT4,
  title: 'Medical coding and the code sets',
  beats: 2,
  headline: ['So, what is medical coding?', 'Three code sets cover a claim.'],
  notes: [
    'Read the definition: medical coding is analysing a patient’s chart and assigning the right standard codes to each diagnosis and procedure. That is Anjali’s whole job, chart after chart.',
    'ICD-10-CM codes diagnoses, what was wrong (H61.20, impacted ear wax). CPT codes procedures and services, what was done (69209, ear wax removal by irrigation). HCPCS Level II codes drugs, supplies, injections and equipment, what was used (A4253, glucose test strips). ICD-10-CM is maintained by the CDC, CPT by the American Medical Association, HCPCS Level II by CMS.',
  ],
  cast: (beat) =>
    withCoder({
      camera: beat === 0 ? { ...CAM.coding, dur: 2.4 } : { ...CAM.claimRoute, dur: 1.8 },
      coder: { x: P.coder, y: FLOOR, pose: beat === 0 ? 'laptop' : 'point', mood: 'happy' },
    }),
  Layer: ({ beat }) => (
    <>
      <BeatPanel show={beat === 0} id="def">
        <DefinitionCard />
      </BeatPanel>
      <BeatPanel show={beat === 1} id="sets">
        <CodeSets />
      </BeatPanel>
    </>
  ),
};

/* ================================================================== */
/* Scene 15: Ravi's hospital visit, coded                              */
/* ================================================================== */

const ROOM_X = {
  reg: (P.reg.x0 + P.reg.x1) / 2,
  consult: (P.consult.x0 + P.consult.x1) / 2,
  followup: (P.consult.x0 + P.consult.x1) / 2,
  lab: (P.lab.x0 + P.lab.x1) / 2,
  pharmacy: (P.pharmacy.x0 + P.pharmacy.x1) / 2,
};

const TAG_BASE = -210;
const TAG_STEP = 140;

/** Code tags float over the room where each thing happened, stacked upward. */
function VisitTags() {
  const used: Record<number, number> = {};
  return (
    <>
      {VISIT_CODES.map((c, i) => {
        const x = ROOM_X[c.at];
        const slot = used[x] ?? 0;
        used[x] = slot + 1;
        return (
          <Tag key={c.code} x={x} y={TAG_BASE - slot * TAG_STEP} at={2.8 + i * 0.45} tone={SET_TONE[c.set]} size={22}>
            <b style={{ letterSpacing: '0.06em' }}>{c.code}</b> {c.means}
          </Tag>
        );
      })}
      <Tag x={ROOM_X.reg} y={TAG_BASE} at={5.4} tone="" size={20}>
        Registration: no code
      </Tag>
      <Tag x={ROOM_X.pharmacy} y={TAG_BASE} at={5.7} tone="" size={20}>
        Pharmacy: billed separately
      </Tag>
    </>
  );
}

function SetKey() {
  return (
    <Box x={96} y={240} style={{ display: 'flex', gap: 14 }}>
      {[
        ['ICD-10-CM', 'what was wrong'],
        ['CPT', 'what was done'],
        ['HCPCS', 'what was used'],
      ].map(([set, what], i) => (
        <In key={set} t={2.4 + i * 0.15}>
          <span className={`chip ${SET_TONE[set]}`} style={{ fontSize: 20 }}>
            <b>{set}</b> · {what}
          </span>
        </In>
      ))}
    </Box>
  );
}

export const raviCoded: SceneDef<Cast> = {
  id: 'ravi-in-codes',
  number: 15,
  act: ACT4,
  title: 'Ravi’s visit, coded',
  beats: 1,
  headline: 'Ravi’s hospital visit, in codes.',
  notes:
    'Back to Ravi’s fever visit from Act 1, coded the way a US claim would be. Consultation, new patient: CPT 99203. Blood count: CPT 85025 (the dengue and malaria tests get their own lab codes). Diagnosis, viral fever: ICD-10-CM B34.9, viral infection, unspecified. The injection is two codes: CPT 96374 for giving an IV push, and HCPCS J0131 for the paracetamol itself, billed per 10 mg. Registration is not a medical service, so it has no code; take-home medicines are billed by the pharmacy with drug codes. Codes like these, not the doctor’s words, are what the insurer pays on.',
  cast: () => withCoder({ camera: { ...CAM.hospital, dur: 2.6 } }),
  Layer: SetKey,
  WorldLayer: VisitTags,
};
