import { AnimatePresence, motion } from 'framer-motion';
import { useAt } from '../engine/clock';
import { Character, type Look, type Mood, type Pose } from './Character';
import { EASE } from './kit';

/** A person in a camera world. (x, y) is where their feet touch the floor, in world px. */
export interface Figure {
  x: number;
  y: number;
  /** 1 = 520 px tall. Rooms inside buildings use ~0.55. */
  scale?: number;
  /** degrees; -90 = lying down, head to the left */
  rotate?: number;
  pose?: Pose;
  mood?: Mood;
  fever?: boolean;
  rash?: boolean;
  shiver?: boolean;
  /** walk cycle (legs + bob) while travelling to this pose */
  walk?: boolean;
  /** travel time and start delay, seconds (default 1.1 / 0) */
  dur?: number;
  delay?: number;
  /** easing for the move; pass CAMERA_EASE to travel in lockstep with a camera move */
  ease?: readonly [number, number, number, number];
  opacity?: number;
}

const BASE_H = 520;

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
      walking={!!f.walk && start && !stop}
    />
  );
}

/** A person who lives in the world and glides (or walks) between poses. Anchored at the feet. */
export function WorldFigure({ id, f, look }: { id: string; f?: Figure; look: Look }) {
  return (
    <AnimatePresence>
      {f && (
        <motion.div
          key={id}
          className="actor"
          style={{ originX: 0, originY: 0 }}
          initial={{ x: f.x, y: f.y, scale: f.scale ?? 1, rotate: f.rotate ?? 0, opacity: 0 }}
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
export function ProfileAvatar({ look, name }: { look: Look; name: string }) {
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
          boxShadow: '0 0 0 6px var(--bg), var(--shadow-world)',
        }}
      >
        <div style={{ position: 'absolute', left: '50%', top: 16, transform: 'translateX(-50%)' }}>
          <Character look={look} height={330} mood="happy" />
        </div>
      </div>
      <span className="chip" style={{ background: 'var(--surface)', color: 'var(--ink)', fontWeight: 700, fontSize: 20 }}>
        {name}
      </span>
    </div>
  );
}

/** A profile avatar that moves through the world, centred on its (x, y) (the career ladder). */
export function WorldAvatar({ f, look, name }: { f?: Figure; look: Look; name: string }) {
  return (
    <AnimatePresence>
      {f && (
        <motion.div
          key="avatar"
          className="actor"
          initial={{ x: f.x, y: f.y, opacity: 0 }}
          animate={{ x: f.x, y: f.y, opacity: f.opacity ?? 1 }}
          exit={{ opacity: 0, transition: { duration: 0.5 } }}
          transition={{ duration: f.dur ?? 1.1, delay: f.delay ?? 0, ease: f.ease ?? EASE, opacity: { duration: 0.6 } }}
        >
          <div style={{ position: 'absolute', left: 0, top: 0, transform: 'translate(-50%, -50%)' }}>
            <ProfileAvatar look={look} name={name} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
