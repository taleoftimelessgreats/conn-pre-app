import type { Shots } from '../../engine/Camera';
import type { Figure } from '../../components/WorldFigure';

export type { Figure };

export interface Cast {
  /** where the camera looks for this beat (one shot, or timed shots) */
  camera: Shots;
  ravi?: Figure;
  doctor?: Figure;
  dsa?: Figure;
  officer?: Figure;
  citizen?: Figure;
  /** Priya again, as a round profile avatar climbing the career ladder (Scene 10) */
  climber?: Figure;
  /** Priya again, in the AI lab (Scene 11) */
  labDsa?: Figure;
}
