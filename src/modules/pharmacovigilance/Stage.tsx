import { AnimatePresence, motion } from 'framer-motion';
import { useAt } from '../../engine/clock';
import { Camera, lastShot, type Shot } from '../../engine/Camera';
import { NO_PAN, PanContext, panVariants, usePan, type PanDir } from '../../engine/pan';
import { perBeat, type StageProps } from '../../engine/types';
import { CITIZEN, Character, DOCTOR as DOCTOR_LOOK, DSA as DSA_LOOK, OFFICER as OFFICER_LOOK, RAVI, type Look } from '../../components/Character';
import { BrandBar, Headline, HeadlineScrim } from '../../components/StageChrome';
import type { Cast, Figure } from './cast';
import { Foreground, World } from './World';

const EASE = [0.16, 1, 0.3, 1] as const;
const BASE_H = 520;

/**
 * Which way overlays should travel when the camera moves: with the camera on a
 * pan, crossfade on a push-in / pull-back or a small nudge.
 */
function camDir(a: Shot, b: Shot): PanDir {
  const zMin = Math.min(a.z, b.z);
  if (Math.max(a.z, b.z) / zMin > 1.8) return NO_PAN;
  const dx = (b.cx - a.cx) * zMin;
  const dy = (b.cy - a.cy) * zMin;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 320) return NO_PAN;
  return Math.abs(dx) >= Math.abs(dy) ? { x: Math.sign(dx), y: 0 } : { x: 0, y: Math.sign(dy) };
}

function Person({ f, look }: { f: Figure; look: Look }) {
  const start = useAt(f.walk ? f.delay ?? 0 : undefined);
  const stop = useAt(f.walk ? (f.delay ?? 0) + (f.dur ?? 1.1) : undefined);
  return (
    <Character
      look={look}
      height={BASE_H}
      pose={f.pose}
      mood={f.mood}
      fever={f.fever}
      rash={f.rash}
      shiver={f.shiver}
      flip={f.flip}
      walking={!!f.walk && start && !stop}
    />
  );
}

/** A person who lives in the world and glides (or walks) between poses. Anchored at the feet. */
function PvFigure({ id, f, look }: { id: string; f?: Figure; look: Look }) {
  return (
    <AnimatePresence>
      {f && (
        <motion.div
          key={id}
          className="actor"
          style={{ originX: 0, originY: 0 }}
          initial={{ x: f.from?.x ?? f.x, y: f.from?.y ?? f.y, scale: f.scale ?? 1, rotate: f.rotate ?? 0, opacity: 0 }}
          animate={{ x: f.x, y: f.y, scale: f.scale ?? 1, rotate: f.rotate ?? 0, opacity: f.opacity ?? 1 }}
          exit={{ opacity: 0, transition: { duration: 0.5 } }}
          transition={
            f.walk
              ? {
                  // stand up / turn first (quick), then walk the distance
                  x: { duration: f.dur ?? 1.1, delay: f.delay ?? 0, ease: [0.45, 0, 0.55, 1] },
                  default: { duration: 0.8, ease: EASE },
                  opacity: { duration: 0.6 },
                }
              : { duration: f.dur ?? 1.1, delay: f.delay ?? 0, ease: f.ease ?? EASE, opacity: { duration: 0.6 } }
          }
        >
          {/* 95.4% = the soles of the shoes in the 200x480 drawing */}
          <div style={{ position: 'absolute', left: 0, top: 0, transform: 'translate(-50%, -95.4%)' }}>
            <Person f={f} look={look} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Round profile photo with a green ring and a name tag, LinkedIn style. */
function ProfileAvatar() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
      <div
        style={{
          position: 'relative',
          width: 160,
          height: 160,
          borderRadius: '50%',
          overflow: 'hidden',
          border: '7px solid var(--green)',
          background: 'var(--green-dim)',
          boxShadow: '0 0 0 6px var(--bg), var(--shadow)',
        }}
      >
        <div style={{ position: 'absolute', left: '50%', top: 16, transform: 'translateX(-50%)' }}>
          <Character look={DSA_LOOK} height={330} mood="happy" />
        </div>
      </div>
      <span className="chip" style={{ background: 'var(--surface)', color: 'var(--ink)', fontWeight: 700, fontSize: 20 }}>
        Priya
      </span>
    </div>
  );
}

/** A profile avatar that moves through the world, centred on its (x, y). */
function PvAvatar({ f }: { f?: Figure }) {
  return (
    <AnimatePresence>
      {f && (
        <motion.div
          key="avatar"
          className="actor"
          initial={{ x: f.from?.x ?? f.x, y: f.from?.y ?? f.y, opacity: 0 }}
          animate={{ x: f.x, y: f.y, opacity: f.opacity ?? 1 }}
          exit={{ opacity: 0, transition: { duration: 0.5 } }}
          transition={{ duration: f.dur ?? 1.1, delay: f.delay ?? 0, ease: f.ease ?? EASE, opacity: { duration: 0.6 } }}
        >
          <div style={{ position: 'absolute', left: 0, top: 0, transform: 'translate(-50%, -50%)' }}>
            <ProfileAvatar />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function PvStage({ scene, sceneIndex, beat, runId }: StageProps<Cast>) {
  const cast = scene.cast(beat);
  const { Layer, WorldLayer } = scene;
  const act = scene.act ? `ACT ${scene.act.n} · ${scene.act.title.toUpperCase()}` : undefined;
  const kicker = perBeat(scene.kicker, beat) ?? act;
  const headline = perBeat(scene.headline, beat);
  const layerKey = `${scene.id}:${runId}`;
  const dir = usePan(`${sceneIndex}:${beat}:${runId}`, lastShot(cast.camera), camDir);

  return (
    <PanContext.Provider value={dir}>
      {/* one world, one camera: every scene and beat is a camera move inside it */}
      <Camera width={1920} height={1080} shots={cast.camera}>
        <World />
        <PvFigure id="citizen" f={cast.citizen} look={CITIZEN} />
        <PvFigure id="officer" f={cast.officer} look={OFFICER_LOOK} />
        <PvFigure id="doctor" f={cast.doctor} look={DOCTOR_LOOK} />
        <PvFigure id="dsa" f={cast.dsa} look={DSA_LOOK} />
        <PvFigure id="ravi" f={cast.ravi} look={RAVI} />
        <PvAvatar f={cast.climber} />
        <PvFigure id="labDsa" f={cast.labDsa} look={DSA_LOOK} />
        <Foreground />
        <AnimatePresence>
          {WorldLayer && (
            <motion.div
              key={layerKey}
              style={{ position: 'absolute', left: 0, top: 0 }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: 0.5 } }}
              exit={{ opacity: 0, transition: { duration: 0.4 } }}
            >
              <WorldLayer beat={beat} runId={runId} />
            </motion.div>
          )}
        </AnimatePresence>
      </Camera>

      <HeadlineScrim show={!!headline} />
      <Headline kicker={headline ? kicker : undefined} text={headline} />
      <BrandBar show={scene.number !== 0 && !!headline} />

      <AnimatePresence custom={dir}>
        {Layer && (
          <motion.div key={layerKey} className="layer" style={{ zIndex: 10 }} custom={dir} variants={panVariants} initial="enter" animate="center" exit="exit">
            <Layer beat={beat} runId={runId} />
          </motion.div>
        )}
      </AnimatePresence>
    </PanContext.Provider>
  );
}
