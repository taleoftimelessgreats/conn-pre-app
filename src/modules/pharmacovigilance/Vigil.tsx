import { AnimatePresence, motion } from 'framer-motion';
import { useAt, useBeatTime, useTyped } from '../../engine/clock';
import { CheckIcon } from '../../components/icons';
import { Wordmark } from '../../components/Wordmark';
import { CASE_ID, DOCTOR, PATIENT, RX, VIGIL } from './data';

/**
 * Connectoi Vigil, as it appears on Priya's monitor. The camera zooms until the
 * monitor fills the frame, then this full-resolution screen fades in on top of
 * it, so the dive into the screen is continuous. Beat 1 plays a simulated run of
 * Ravi's case; beat 2 hands over to the live tool.
 *
 * Mock UI only: the real product may look different. Swap in screenshots or the
 * live URL (data.ts → VIGIL.url) as needed.
 */

const EASE = [0.16, 1, 0.3, 1] as const;
const IN_AT = 1.5; // camera lands at ~1.8 s

const STEPS = [
  { k: 'Source document', done: 3.4 },
  { k: 'Validity check', done: 4.4 },
  { k: 'Data entry', done: 6.2 },
  { k: 'MedDRA coding', done: 8.0 },
  { k: 'Assessment', done: 9.4 },
  { k: 'Narrative', done: 11.8 },
  { k: 'Submit', done: 12.4 },
];

const FIELDS = [
  { k: 'Patient', v: `${PATIENT.initials} · ${PATIENT.age} · M`, at: 4.6 },
  { k: 'Reporter', v: `${DOCTOR.name} · Physician`, at: 5.1 },
  { k: 'Suspect drug', v: `${RX.drug} · oral`, at: 5.6 },
  { k: 'Event (PT)', v: 'Rash · 10037844', at: 7.4, search: 'rash' },
  { k: 'Indication (PT)', v: 'Pyrexia · 10037660', at: 7.9 },
  { k: 'Seriousness', v: 'Non-serious', at: 8.6 },
  { k: 'Causality', v: 'Possible', at: 9.1 },
];

const NARRATIVE =
  'A 28-year-old man developed a rash on both arms and face about 1 hour after his first dose of paracetamol 500 mg, taken for a viral fever. Paracetamol was stopped. Reported by his physician.';
const NARRATIVE_AT = 9.5;

const SOURCE = [
  'Patient: R.T., 28 y, male. Viral fever, 102.4 °F.',
  'Prescribed paracetamol 500 mg tablet, 1 TDS × 3 days.',
  'First dose 1:00 PM. Rash on both arms and face at 2:00 PM.',
  'Paracetamol stopped. Reported by Dr. Meena Rao.',
];

function Shield({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <path d="M12 2 L20 5 V11 C20 16.5 16.5 20.5 12 22 C7.5 20.5 4 16.5 4 11 V5 Z" fill="var(--green)" />
      <path d="M8.5 12 L11 14.5 L15.5 9.5" fill="none" stroke="#000" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Timer() {
  const t = useBeatTime(4, 30);
  const s = 372 + Math.max(0, Math.floor(t - IN_AT));
  return (
    <span className="mono tnum" style={{ fontSize: 22, color: 'var(--ink)' }}>
      {String(Math.floor(s / 60)).padStart(2, '0')}:{String(s % 60).padStart(2, '0')}
    </span>
  );
}

function Field({ k, v, at, search }: { k: string; v: string; at: number; search?: string }) {
  const typedSearch = useTyped(search ?? '', at - 1.2, 8);
  const listOpen = useAt(search ? at - 0.7 : undefined);
  const picked = useAt(at);
  const showList = listOpen && !picked;
  const typed = useTyped(v, at, search ? 400 : 30);
  const active = useAt(search ? at - 1.3 : at - 0.05) && !typed.done;
  const done = typed.done;
  return (
    <div style={{ position: 'relative' }}>
      <div className="mono" style={{ fontSize: 15, color: 'var(--ink-3)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
        {k}
      </div>
      <div
        style={{
          marginTop: 6,
          height: 62,
          borderRadius: 12,
          padding: '0 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: 25,
          fontWeight: 600,
          background: 'var(--surface-2)',
          border: `2px solid ${active ? 'var(--green)' : 'var(--rule-soft)'}`,
          transition: 'border-color 0.25s',
        }}
      >
        <span>
          {search && !typed.value ? <span style={{ color: 'var(--ink-2)' }}>{typedSearch.value}</span> : typed.value}
          {active && <span style={{ display: 'inline-block', width: 10, height: 22, background: 'var(--green)', verticalAlign: -3, marginLeft: 2 }} />}
        </span>
        {done && <CheckIcon size={22} color="var(--green)" />}
      </div>
      <AnimatePresence>
        {search && showList && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            style={{ position: 'absolute', left: 0, right: 0, top: 96, zIndex: 3, borderRadius: 12, background: 'var(--surface-3)', border: '1px solid var(--rule)', padding: 8, boxShadow: 'var(--shadow)' }}
          >
            {['Rash', 'Rash generalised', 'Rash macular'].map((s, i) => (
              <div key={s} style={{ padding: '8px 12px', borderRadius: 8, fontSize: 20, background: i === 0 ? 'var(--green-dim)' : 'transparent', display: 'flex', justifyContent: 'space-between' }}>
                <span>{s}</span>
                <span className="mono" style={{ fontSize: 15, color: 'var(--ink-3)' }}>
                  PT
                </span>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function StepRow({ k, done, i }: { k: string; done: number; i: number }) {
  const isDone = useAt(done);
  const isActive = useAt(i === 0 ? IN_AT : STEPS[i - 1].done) && !isDone;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '13px 16px', borderRadius: 12, background: isActive ? 'var(--green-ghost)' : 'transparent' }}>
      <span
        style={{
          width: 30,
          height: 30,
          borderRadius: 15,
          border: `2px solid ${isDone || isActive ? 'var(--green)' : 'var(--rule)'}`,
          background: isDone ? 'var(--green)' : 'transparent',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flex: 'none',
          transition: 'background 0.3s, border-color 0.3s',
        }}
      >
        {isDone ? <CheckIcon size={18} color="var(--on-green)" /> : <span className="mono" style={{ fontSize: 14, color: 'var(--ink-3)' }}>{i + 1}</span>}
      </span>
      <span style={{ fontSize: 21, fontWeight: isActive ? 700 : 500, color: isDone || isActive ? 'var(--ink)' : 'var(--ink-3)' }}>{k}</span>
    </div>
  );
}

function SourceLine({ text, at }: { text: string; at: number }) {
  const on = useAt(at);
  return (
    <div style={{ position: 'relative', padding: '12px 14px', fontSize: 25, lineHeight: 1.45, color: '#1d2420' }}>
      <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: on ? 1 : 0 }} transition={{ duration: 0.5, ease: EASE }} style={{ position: 'absolute', inset: 3, borderRadius: 6, background: '#0dcf7638', originX: 0 }} />
      <span style={{ position: 'relative' }}>{text}</span>
    </div>
  );
}

function Narrative() {
  const typed = useTyped(NARRATIVE, NARRATIVE_AT, 90);
  const on = useAt(NARRATIVE_AT - 0.4);
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: on ? 1 : 0 }} transition={{ duration: 0.4 }} style={{ marginTop: 34 }}>
      <div className="mono" style={{ fontSize: 15, color: 'var(--ink-3)', letterSpacing: '0.14em' }}>
        CASE NARRATIVE
      </div>
      <div style={{ marginTop: 12, minHeight: 210, borderRadius: 16, padding: '18px 22px', background: 'var(--surface-2)', border: `2px solid ${typed.active ? 'var(--green)' : 'var(--rule-soft)'}`, fontSize: 24, lineHeight: 1.5, color: 'var(--ink)' }}>
        {typed.value}
        {typed.active && <span style={{ display: 'inline-block', width: 10, height: 24, background: 'var(--green)', verticalAlign: -4, marginLeft: 2 }} />}
      </div>
    </motion.div>
  );
}

function Simulation() {
  const submitted = useAt(12.4);
  const pressing = useAt(12.1);
  return (
    <>
      {/* sidebar */}
      <div style={{ position: 'absolute', left: 0, top: 86, bottom: 0, width: 320, borderRight: '1px solid var(--rule)', padding: '26px 18px', background: 'var(--bg-2)' }}>
        <div className="mono" style={{ fontSize: 15, color: 'var(--ink-3)', letterSpacing: '0.14em', padding: '0 16px 12px' }}>
          CASE WORKFLOW
        </div>
        {STEPS.map((s, i) => (
          <StepRow key={s.k} k={s.k} done={s.done} i={i} />
        ))}
      </div>
      {/* source document */}
      <div style={{ position: 'absolute', left: 360, top: 120, width: 640 }}>
        <div className="mono" style={{ fontSize: 15, color: 'var(--ink-3)', letterSpacing: '0.14em' }}>
          SOURCE DOCUMENT
        </div>
        <div style={{ marginTop: 12, borderRadius: 16, background: '#f5f7f4', padding: '20px 16px' }}>
          <div className="mono" style={{ fontSize: 15, color: '#5d6961', padding: '0 12px 8px', letterSpacing: '0.1em' }}>
            SPONTANEOUS REPORT · {DOCTOR.clinic.toUpperCase()}
          </div>
          {SOURCE.map((s, i) => (
            <SourceLine key={s} text={s} at={2.0 + i * 0.35} />
          ))}
        </div>
        <Narrative />
      </div>
      {/* case form */}
      <div style={{ position: 'absolute', left: 1040, top: 120, width: 840 }}>
        <div className="mono" style={{ fontSize: 15, color: 'var(--ink-3)', letterSpacing: '0.14em' }}>
          CASE FORM
        </div>
        <div style={{ marginTop: 14, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '26px 24px' }}>
          {FIELDS.map((f) => (
            <Field key={f.k} {...f} />
          ))}
        </div>
        <div style={{ marginTop: 40, display: 'flex', alignItems: 'center', gap: 18 }}>
          <motion.div
            animate={{ scale: pressing && !submitted ? 0.94 : 1 }}
            style={{ padding: '16px 34px', borderRadius: 12, background: 'var(--green)', color: 'var(--on-green)', fontWeight: 750, fontSize: 22 }}
          >
            Submit case
          </motion.div>
          <AnimatePresence>
            {submitted && (
              <motion.span initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }} className="chip green" style={{ fontSize: 20 }}>
                <CheckIcon size={18} color="var(--green)" /> 7 of 7 fields correct
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>
    </>
  );
}

function YourTurn() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      style={{ position: 'absolute', inset: 0, background: 'color-mix(in srgb, var(--bg) 82%, transparent)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
    >
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, ease: EASE, delay: 0.2 }}
        className="card"
        style={{ width: 1120, padding: '56px 64px', borderColor: 'var(--green)' }}
      >
        <div style={{ fontSize: 110, fontWeight: 800, letterSpacing: '-0.05em', lineHeight: 1 }}>Your turn.</div>
        <div style={{ fontSize: 34, color: 'var(--ink-2)', marginTop: 22, lineHeight: 1.4 }}>Open Connectoi Vigil and process Ravi’s case yourself.</div>
        {VIGIL.url && (
          <div className="mono" style={{ fontSize: 34, color: 'var(--green)', marginTop: 26, fontWeight: 700 }}>
            {VIGIL.url}
          </div>
        )}
        <div style={{ display: 'flex', gap: 12, marginTop: 34, flexWrap: 'wrap' }}>
          {['Real case formats', 'Feedback on every field', 'Timed practice'].map((c) => (
            <span key={c} className="chip green" style={{ fontSize: 21 }}>
              {c}
            </span>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}

export function Vigil({ beat }: { beat: number }) {
  const on = useAt(beat === 0 ? IN_AT : 0);
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: on ? 1 : 0 }}
      transition={{ duration: 0.5 }}
      style={{ position: 'absolute', inset: 0, background: 'var(--bg)' }}
    >
      {/* top bar */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 86, borderBottom: '1px solid var(--rule)', display: 'flex', alignItems: 'center', padding: '0 34px', gap: 16, background: 'var(--surface)' }}>
        <Shield />
        <span style={{ fontSize: 30, fontWeight: 800, letterSpacing: '-0.02em' }}>Vigil</span>
        <span style={{ color: 'var(--ink-3)', fontSize: 18 }}>by</span>
        <Wordmark size={22} />
        <span style={{ flex: 1 }} />
        <span className="mono" style={{ fontSize: 19, color: 'var(--ink-2)' }}>
          Case {CASE_ID}
        </span>
        <span className="chip" style={{ fontSize: 16 }}>
          Practice mode
        </span>
        <Timer />
      </div>
      {beat === 0 ? <Simulation key="sim" /> : <SimulationDone />}
      <AnimatePresence>{beat === 1 && <YourTurn key="turn" />}</AnimatePresence>
    </motion.div>
  );
}

/** Beat 2 background: the finished run, static, under the "Your turn" card. */
function SimulationDone() {
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 86, bottom: 0, opacity: 0.6 }}>
      <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 320, borderRight: '1px solid var(--rule)', background: 'var(--bg-2)' }} />
    </div>
  );
}
