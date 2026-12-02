import type { StageProps } from '../../engine/types';
import { WorldStage } from '../../engine/WorldStage';
import { CITIZEN, DOCTOR as DOCTOR_LOOK, DSA as DSA_LOOK, OFFICER as OFFICER_LOOK, RAVI } from '../../components/Character';
import { WorldAvatar, WorldFigure } from '../../components/WorldFigure';
import type { Cast } from './cast';
import { Foreground, World } from './World';

export function PvStage(props: StageProps<Cast>) {
  const cast = props.scene.cast(props.beat);
  return (
    <WorldStage
      {...props}
      camera={cast.camera}
      world={
        <>
          <World />
          <WorldFigure id="citizen" f={cast.citizen} look={CITIZEN} />
          <WorldFigure id="officer" f={cast.officer} look={OFFICER_LOOK} />
          <WorldFigure id="doctor" f={cast.doctor} look={DOCTOR_LOOK} />
          <WorldFigure id="dsa" f={cast.dsa} look={DSA_LOOK} />
          <WorldFigure id="ravi" f={cast.ravi} look={RAVI} />
          {/* Priya again, as a round profile avatar climbing the career ladder (Scene 10) */}
          <WorldAvatar f={cast.climber} look={DSA_LOOK} name="Priya" />
          <WorldFigure id="labDsa" f={cast.labDsa} look={DSA_LOOK} />
          <Foreground />
        </>
      }
    />
  );
}
