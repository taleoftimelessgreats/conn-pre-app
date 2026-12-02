import { BeatPanel } from '../../../engine/pan';
import type { SceneDef } from '../../../engine/types';
import { HikesCard, LadderCards, TaskHandoff, ladderPlan } from '../../../components/CareerLadder';
import { Box, Reveal } from '../../../components/kit';
import { ArrowUpIcon } from '../../../components/icons';
import { CardStack } from '../../../components/story';
import { Wordmark } from '../../../components/Wordmark';
import type { Cast } from '../cast';
import { AI_TASKS, CERT_BUMP, CERTS, CODER_NAME, HIKES, HUMAN_CALLS, LADDER, TRACKS } from '../data';
import { FLOOR, P } from '../World';
import { ACT5, ACT6, CAM, In, Panel, withCoder } from './shared';

const PLAN = ladderPlan(P.ladderX, P.levels);

function SalaryNote() {
  return (
    <Box x={1100} y={1010} w={724} style={{ textAlign: 'right' }}>
      <span className="mono" style={{ fontSize: 16, color: 'var(--ink-3)', letterSpacing: '0.06em' }}>
        Indicative salary bands, India
      </span>
    </Box>
  );
}

/* ================================================================== */
/* Scene 16: Pay growth first, then the career ladder                  */
/* ================================================================== */

/** From Ravi's hospital, rise over the whole story, then settle on the ladder. */
const FLY_OVER = [
  { ...CAM.world, dur: 1.8 },
  { ...CAM.ladderAll, at: 1.8, dur: 1.8 },
];

export const careerLadder: SceneDef<Cast> = {
  id: 'career-ladder',
  number: 16,
  act: ACT5,
  title: 'Pay growth and the career ladder',
  beats: 4,
  headline: ['Pay grows in two ways.', 'Every coder starts as a trainee.', 'Then harder charts, then auditing others.', 'Then leading teams and accounts.'],
  notes: [
    'First, pay. A typical yearly appraisal is 5–10%. Switching companies usually brings a bigger jump, around 20–30%. These are indicative ranges for India; re-check them before each session. Behind the card is the ladder Anjali will climb.',
    'She starts as a trainee or junior coder on simple outpatient charts, around ₹2–3.5 LPA, with every chart reviewed. In a year or so she codes on her own as a Medical Coder.',
    'Next: Senior Coder on complex charts in one specialty, then QA or Auditor, checking other coders’ work.',
    'Then Team Lead (quality, productivity, client calls) and Manager at 10+ years, running client accounts, ₹12–20 LPA and up.',
  ],
  cast: (beat) => withCoder({ camera: PLAN.camera(beat, FLY_OVER), climber: PLAN.climber(beat) }),
  Layer: ({ beat }) => (
    <>
      <BeatPanel show={beat === 0} id="hikes">
        <HikesCard {...HIKES} delay={2.6} />
      </BeatPanel>
      {beat > 0 && <SalaryNote />}
    </>
  ),
  WorldLayer: ({ beat }) => <LadderCards beat={beat} rungs={LADDER} x={P.ladderX} levels={P.levels} />,
};

/* ================================================================== */
/* Scene 17: Specialist tracks and certifications                      */
/* ================================================================== */

function Certs() {
  return (
    <Panel x={1100} y={230} w={724}>
      <div className="label" style={{ fontSize: 17 }}>
        Certifications
      </div>
      {CERTS.map((c, i) => (
        <In key={c.name} t={0.7 + i * 0.5}>
          <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start', padding: '22px 0', borderTop: i ? '1px solid var(--rule-soft)' : 'none' }}>
            <span style={{ fontSize: 56, fontWeight: 820, color: 'var(--green)', letterSpacing: '-0.02em', lineHeight: 1, width: 130, flex: 'none' }}>{c.name}</span>
            <div>
              <div style={{ fontSize: 27, fontWeight: 720 }}>{c.full}</div>
              <div className="mono" style={{ fontSize: 16, color: 'var(--ink-3)', marginTop: 4 }}>
                {c.by}
              </div>
              <div style={{ fontSize: 21, color: 'var(--ink-2)', marginTop: 8, lineHeight: 1.4 }}>{c.for}</div>
            </div>
          </div>
        </In>
      ))}
      <In t={1.9} style={{ marginTop: 8 }}>
        <span className="chip amber" style={{ fontSize: 20 }}>
          <ArrowUpIcon size={16} color="var(--amber)" /> {CERT_BUMP}
        </span>
      </In>
    </Panel>
  );
}

export const tracksAndCerts: SceneDef<Cast> = {
  id: 'tracks-and-certifications',
  number: 17,
  act: ACT5,
  title: 'Specialist tracks and certifications',
  beats: 2,
  headline: ['Or go deep: specialist tracks.', 'Certifications raise your pay.'],
  notes: [
    'Not everyone climbs into management. Specialty coding (surgery, cardiology, oncology, inpatient DRG) pays more because the charts are harder. CDI specialists work with doctors so the chart is complete before it is coded. Denials management finds out why a claim was rejected, fixes it and appeals.',
    'CPC from AAPC is the credential most job posts ask for (outpatient and physician coding). CCS from AHIMA covers hospital coding. Certified freshers typically start higher (training providers claim 30–40%; we show a conservative range) and move up faster. Re-check before the session.',
  ],
  cast: () => withCoder({ camera: CAM.ladderAll, climber: PLAN.avatarAt(5) }),
  Layer: ({ beat }) => (
    <>
      <BeatPanel show={beat === 0} id="tracks">
        <CardStack items={TRACKS.map((t) => ({ k: t.name, v: t.what }))} />
      </BeatPanel>
      <BeatPanel show={beat === 1} id="certs">
        <Certs />
      </BeatPanel>
      <SalaryNote />
    </>
  ),
  WorldLayer: ({ beat }) => <LadderCards beat={beat} rungs={LADDER} x={P.ladderX} levels={P.levels} top />,
};

/* ================================================================== */
/* Scene 18: Will AI replace medical coders?                           */
/* ================================================================== */

function RoleShift() {
  return (
    <Panel x={1100} y={250} w={724}>
      <div className="label" style={{ fontSize: 17 }}>
        The role is changing
      </div>
      <In t={0.7}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginTop: 22 }}>
          <span className="chip" style={{ fontSize: 26, padding: '12px 22px', color: 'var(--ink-3)' }}>
            Coder
          </span>
          <span style={{ fontSize: 40, color: 'var(--green)' }}>→</span>
          <span style={{ fontSize: 40, fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.1 }}>Coding reviewer / auditor</span>
        </div>
      </In>
      <In t={1.4}>
        <div style={{ fontSize: 25, color: 'var(--ink-2)', lineHeight: 1.45, marginTop: 24 }}>Works alongside AI: checks its codes, handles the hard charts, signs off the claim.</div>
      </In>
      <In t={2.1} style={{ marginTop: 22 }}>
        <span className="chip green" style={{ fontSize: 20 }}>
          Learn the AI tools and you become more valuable
        </span>
      </In>
    </Panel>
  );
}

function EndCard() {
  return (
    <Box x={96} y={150} w={1500}>
      <Reveal t={2.4}>
        <h1 style={{ fontSize: 132, lineHeight: 0.98, letterSpacing: '-0.05em', fontWeight: 800, margin: 0 }}>
          AI suggests.
          <br />
          <span style={{ color: 'var(--green)' }}>Coders decide.</span>
        </h1>
      </Reveal>
      <Reveal t={3.0}>
        <p style={{ fontSize: 32, color: 'var(--ink-2)', margin: '30px 0 0' }}>From one fever to a career in medical coding.</p>
      </Reveal>
      <Reveal t={3.6} style={{ marginTop: 34 }}>
        <Wordmark size={40} />
      </Reveal>
    </Box>
  );
}

export const aiFuture: SceneDef<Cast> = {
  id: 'will-ai-replace-coders',
  number: 18,
  act: ACT6,
  title: 'Will AI replace medical coders?',
  beats: 4,
  headline: ['AI takes on the routine coding.', 'Humans are still essential.', 'The job is shifting, not disappearing.', ''],
  notes: [
    'Ask the room: will AI replace medical coders? AI tools already read charts, suggest codes, flag missing details, check claims against payer edits, and code simple routine visits on their own. That makes every coder faster.',
    `But three things still need people. Unclear documentation: remember “cerumen impaction”, but which ear? A coder asks the doctor instead of guessing. Payer rules and compliance: ICD-10-CM changes every October, CPT every January, and every payer has its own rules. And audits, accountability and denial appeals: a named person must explain and defend the coding.`,
    `So the role is moving from “coder” to “coding reviewer or auditor” who works alongside AI. ${CODER_NAME} checks the AI’s codes and takes the hard charts. Coders who learn these tools become more valuable, not less.`,
    'Close on the whole story, from Ravi’s four counters to the lab. AI suggests; coders decide.',
  ],
  cast: (beat) =>
    withCoder({
      camera: beat === 0 ? { ...CAM.aiLab, dur: 2.4 } : beat < 3 ? CAM.aiLabSide : { ...CAM.world, dur: 3.2 },
      climber: PLAN.avatarAt(5),
      labCoder: { x: P.labCoder, y: FLOOR, scale: 0.9, pose: beat === 0 ? 'point' : beat === 1 ? 'think' : beat === 2 ? 'laptop' : 'wave', mood: 'happy' },
    }),
  Layer: ({ beat }) => (
    <>
      <BeatPanel show={beat === 1} id="humans">
        <CardStack items={HUMAN_CALLS} />
      </BeatPanel>
      <BeatPanel show={beat === 2} id="role">
        <RoleShift />
      </BeatPanel>
      <BeatPanel show={beat === 3} id="end">
        <EndCard />
      </BeatPanel>
    </>
  ),
  WorldLayer: ({ beat }) => (beat === 0 ? <TaskHandoff tasks={AI_TASKS} from={14900} to={15620} /> : null),
};
