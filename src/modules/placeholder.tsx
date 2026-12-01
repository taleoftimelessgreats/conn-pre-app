import type { LayerProps, ModuleDef, SceneDef, StageProps } from '../engine/types';
import { Box, Reveal } from '../components/kit';
import { Wordmark } from '../components/Wordmark';

/**
 * A domain whose storyboard isn't written yet. It has a route and a cover so the
 * hub, URLs and navigation are already in place; replace it with a real module
 * (a folder like modules/pharmacovigilance) when the storyboard arrives.
 */
export function placeholderModule(id: string, number: string, title: string, subtitle: string): ModuleDef {
  function CoverLayer(_: LayerProps) {
    return (
      <>
        <Box x={96} y={100}>
          <Reveal t={0.1}>
            <Wordmark size={58} />
          </Reveal>
        </Box>
        <Box x={96} y={330} w={1500}>
          <Reveal t={0.3}>
            <div className="label green" style={{ fontSize: 22 }}>
              Module {number}
            </div>
          </Reveal>
          <Reveal t={0.45}>
            <h1 style={{ fontSize: 150, lineHeight: 0.95, letterSpacing: '-0.05em', fontWeight: 800, margin: '26px 0 0' }}>{title}</h1>
          </Reveal>
          <Reveal t={0.7}>
            <p style={{ fontSize: 34, color: 'var(--ink-2)', lineHeight: 1.38, margin: '40px 0 0', maxWidth: 1100 }}>{subtitle}</p>
          </Reveal>
          <Reveal t={1.0}>
            <div style={{ marginTop: 40 }}>
              <span className="chip amber" style={{ fontSize: 20 }}>
                Storyboard in progress
              </span>
            </div>
          </Reveal>
        </Box>
      </>
    );
  }

  const cover: SceneDef<null> = {
    id: 'cover',
    number: 0,
    title,
    beats: 1,
    headline: '',
    notes: 'This module has a route and a cover, but no scenes yet. Use the home button to pick another domain.',
    cast: () => null,
    Layer: CoverLayer,
  };

  function Stage({ scene, beat, runId }: StageProps<null>) {
    const Layer = scene.Layer;
    return <div className="layer">{Layer && <Layer beat={beat} runId={runId} />}</div>;
  }

  return { id, title, subtitle, scenes: [cover], Stage };
}
