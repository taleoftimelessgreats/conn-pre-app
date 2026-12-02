import { AnimatePresence, motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { Camera, shotList, type Shots } from './Camera';
import { PanContext, cameraPan, panVariants, usePan } from './pan';
import { perBeat, type StageProps } from './types';
import { BrandBar, Headline, HeadlineScrim } from '../components/StageChrome';

/**
 * The stage shared by camera-driven modules: one world, one camera, every scene
 * and beat a camera move inside it. The module passes what lives in its world
 * (backdrop, people, foreground); the scene's WorldLayer is drawn on top of that,
 * and its Layer (screen-space cards) slides with the camera.
 */
export function WorldStage({
  scene,
  sceneIndex,
  beat,
  runId,
  camera,
  world,
  hud,
}: StageProps<any> & { camera: Shots; world: ReactNode; hud?: ReactNode }) {
  const { Layer, WorldLayer } = scene;
  const act = scene.act ? `ACT ${scene.act.n} · ${scene.act.title.toUpperCase()}` : undefined;
  const kicker = perBeat(scene.kicker, beat) ?? act;
  const headline = perBeat(scene.headline, beat);
  const layerKey = `${scene.id}:${runId}`;
  const dir = usePan(`${sceneIndex}:${beat}:${runId}`, shotList(camera), cameraPan);

  return (
    <PanContext.Provider value={dir}>
      <Camera width={1920} height={1080} shots={camera}>
        {world}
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
      {hud}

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
