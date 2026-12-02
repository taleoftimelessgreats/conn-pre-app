import { BeatPanel } from '../../../engine/pan';
import type { LayerProps, SceneDef } from '../../../engine/types';
import { HikesCard, LadderCards, TaskHandoff, ladderPlan } from '../../../components/CareerLadder';
import { Box, Count, Reveal, StatTile } from '../../../components/kit';
import { ArrowUpIcon } from '../../../components/icons';
import { Wordmark } from '../../../components/Wordmark';
import type { Cast } from '../cast';
import { AI_TASKS, EMPLOYERS, HIKES, HUMAN_CALLS, LADDER, SCOPE } from '../data';
import { FLOOR, P, TOWERS, towerWindows } from '../World';
import { CardStack } from '../../../components/story';
import { ACT3, CAM, In, REST, RAVI_HOME_WELL } from './shared';

const withRest = (c: Cast): Cast => ({ ...REST, ravi: RAVI_HOME_WELL, ...c });

/* ================================================================== */
/* Scene 9: Scope of PV                                                */
/* ================================================================== */

/** When the camera has nearly settled on the skyline. */
const SETTLE = 2.2;

/**
 * Deterministic ~45% of tower windows light up green: the jobs. One fade per
 * tower, sweeping left to right (a few animations instead of one per window).
 */
function LitWindows({ instant }: { instant: boolean }) {
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1}>
      {TOWERS.map((t, ti) => (
        <g key={ti} className="pv-lit" style={{ animationDelay: `${instant ? 0 : SETTLE + ti * 0.15}s` }}>
          {towerWindows(t).map((w, wi) =>
            (wi * 7 + ti * 3) % 9 < 4 ? <rect key={wi} x={w.x} y={w.y} width={20} height={24} rx={3} fill="var(--green)" opacity={0.85} /> : null,
          )}
        </g>
      ))}
    </svg>
  );
}

function ScopeStats() {
  return (
    <Box x={96} y={220} style={{ display: 'flex', gap: 24 }}>
      <StatTile
        t={SETTLE - 0.2}
        width={560}
        label="Global PV market by 2030"
        value={
          <>
            $<Count to={SCOPE.market2030} start={SETTLE + 0.1} duration={1.6} />B
          </>
        }
        chip={
          <span className="chip green" style={{ fontSize: 18 }}>
            <ArrowUpIcon size={16} color="var(--green)" /> from ${SCOPE.market2024}B in 2024 · {SCOPE.cagr} a year
          </span>
        }
      />
      <StatTile
        t={SETTLE + 0.1}
        width={560}
        label="Reports in the FDA’s database"
        value={
          <>
            <Count to={SCOPE.faersMillions} start={SETTLE + 0.4} duration={1.6} />M+
          </>
        }
        chip={
          <span className="chip" style={{ fontSize: 18 }}>
            and more every day
          </span>
        }
      />
      <StatTile
        t={SETTLE + 0.4}
        width={560}
        label="Medicines that need watching"
        value="All of them"
        chip={
          <span className="chip" style={{ fontSize: 18 }}>
            for as long as they are sold
          </span>
        }
      />
    </Box>
  );
}

function Employers() {
  return (
    <Box x={96} y={230} w={1728} style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
      {EMPLOYERS.map((e, i) => (
        <In key={e} t={0.8 + i * 0.2}>
          <div className="card" style={{ padding: '26px 30px', display: 'flex', alignItems: 'center', gap: 18 }}>
            <span className="dot" style={{ color: 'var(--green)', width: 14, height: 14 }} />
            <span style={{ fontSize: 30, fontWeight: 650 }}>{e}</span>
          </div>
        </In>
      ))}
    </Box>
  );
}

export const scope: SceneDef<Cast> = {
  id: 'scope-of-pv',
  number: 9,
  act: ACT3,
  title: 'Scope of PV',
  beats: 2,
  headline: ['Drug safety is a growing field.', 'Who hires for it?'],
  notes: [
    'The camera pulls out of Priya’s screen, past her company, to a whole skyline of safety teams. One estimate puts the global PV market at about $8.3B in 2024, growing roughly 14% a year to about $18B by 2030 (estimates vary by firm, from $11B to $25B). The FDA’s adverse event database alone holds over 32 million reports. Every medicine is monitored for as long as it is on the market.',
    'Who hires: pharma companies (the MAHs), CROs and PV service companies, IT and consulting firms that run safety operations, regulators such as CDSCO and PvPI, hospital ADR monitoring centres, and safety software vendors.',
  ],
  cast: () => withRest({ camera: { ...CAM.scope, dur: 2.6 } }),
  Layer: ({ beat }) => (
    <>
      <BeatPanel show={beat === 0} id="stats">
        <ScopeStats />
      </BeatPanel>
      <BeatPanel show={beat === 1} id="employers">
        <Employers />
      </BeatPanel>
    </>
  ),
  WorldLayer: ({ beat }) => <LitWindows instant={beat > 0} />,
};

/* ================================================================== */
/* Scene 10: Pay growth first, then the career ladder                  */
/* ================================================================== */

const LADDER_PLAN = ladderPlan(P.ladderX, P.levels);

export const ladder: SceneDef<Cast> = {
  id: 'pay-and-career-ladder',
  number: 10,
  act: ACT3,
  title: 'Pay growth and the career ladder',
  beats: 4,
  headline: ['Pay grows in two ways.', 'Every PV career starts with case processing.', 'Then quality, then people.', 'Up to running drug safety.'],
  notes: [
    'First, pay. A typical yearly appraisal is 7–12%. Switching companies usually brings a bigger jump, around 20–40%. These are indicative ranges for India; re-check them before each session. Behind the card is the whole ladder Priya will climb.',
    'She starts as a Drug Safety Associate, around ₹3–4.5 LPA for freshers, and in about two years becomes a Senior DSA.',
    'Next: Safety Specialist or QC Reviewer, then Team Lead, owning a team’s quality and timelines.',
    'Then PV Manager (signals, audits, clients) and Associate Director or Head of PV at 12+ years, ₹25–40 LPA and up.',
  ],
  cast: (beat) => withRest({ camera: LADDER_PLAN.camera(beat, CAM.ladderAll), climber: LADDER_PLAN.climber(beat) }),
  Layer: ({ beat }) => (
    <>
      <BeatPanel show={beat === 0} id="hikes">
        <HikesCard {...HIKES} />
      </BeatPanel>
      {beat > 0 && (
        <Box x={1100} y={1010} w={724} style={{ textAlign: 'right' }}>
          <span className="mono" style={{ fontSize: 16, color: 'var(--ink-3)', letterSpacing: '0.06em' }}>
            Indicative salary bands, India
          </span>
        </Box>
      )}
    </>
  ),
  WorldLayer: ({ beat }) => <LadderCards beat={beat} rungs={LADDER} x={P.ladderX} levels={P.levels} />,
};

/* ================================================================== */
/* Scene 11: AI and the future of PV                                   */
/* ================================================================== */

function EndCard() {
  return (
    <Box x={96} y={150} w={1500}>
      <Reveal t={2.4}>
        <h1 style={{ fontSize: 132, lineHeight: 0.98, letterSpacing: '-0.05em', fontWeight: 800, margin: 0 }}>
          AI augments.
          <br />
          <span style={{ color: 'var(--green)' }}>Humans decide.</span>
        </h1>
      </Reveal>
      <Reveal t={3.0}>
        <p style={{ fontSize: 32, color: 'var(--ink-2)', margin: '30px 0 0' }}>From one rash to a career in drug safety.</p>
      </Reveal>
      <Reveal t={3.6} style={{ marginTop: 34 }}>
        <Wordmark size={40} />
      </Reveal>
    </Box>
  );
}

export const aiFuture: SceneDef<Cast> = {
  id: 'ai-and-the-future',
  number: 11,
  act: ACT3,
  title: 'AI and the future of PV',
  beats: 3,
  headline: ['AI takes on the repetitive work.', 'People keep the decisions.', ''],
  notes: [
    'AI already helps: it reads source documents, flags duplicates, suggests MedDRA codes, drafts narratives and screens literature. That makes each DSA faster.',
    'But four things stay human. Medical judgment: was it the drug or the fever? Causality: a reasoned call someone must defend. Accountability: regulators hold named people responsible. Oversight: every AI suggestion is reviewed by a trained person. So AI changes the job; it does not remove it.',
    'Close on the whole story, from Ravi’s bedroom to the lab. AI augments; humans decide.',
  ],
  cast: (beat) =>
    withRest({
      camera: beat === 0 ? { ...CAM.lab, dur: 2.0 } : beat === 1 ? CAM.labSide : { ...CAM.world, dur: 3.2 },
      climber: LADDER_PLAN.avatarAt(5),
      labDsa: { x: P.labDsa.x, y: FLOOR, scale: 0.9, pose: beat === 1 ? 'think' : beat === 2 ? 'wave' : 'point', mood: 'happy' },
    }),
  Layer: ({ beat }: LayerProps) => (
    <>
      <BeatPanel show={beat === 1} id="humans">
        <CardStack items={HUMAN_CALLS} />
      </BeatPanel>
      <BeatPanel show={beat === 2} id="end">
        <EndCard />
      </BeatPanel>
    </>
  ),
  WorldLayer: ({ beat }) => (beat === 0 ? <TaskHandoff tasks={AI_TASKS} from={12700} to={13420} /> : null),
};
