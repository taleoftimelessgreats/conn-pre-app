import type { Mood, Pose as CharPose } from '../../components/Character';
import type { Shots } from '../../engine/Camera';

/** A person in the world. (x, y) is where their feet touch the floor, in world px. */
export interface Figure {
  x: number;
  y: number;
  /** 1 = 520 px tall. Rooms inside buildings use ~0.55. */
  scale?: number;
  /** degrees; -90 = lying down, head to the left */
  rotate?: number;
  pose?: CharPose;
  mood?: Mood;
  fever?: boolean;
  rash?: boolean;
  shiver?: boolean;
  flip?: boolean;
  /** walk cycle (legs + bob) while travelling to this pose */
  walk?: boolean;
  /** travel time and start delay, seconds (default 1.1 / 0) */
  dur?: number;
  delay?: number;
  /** easing for the move; pass CAMERA_EASE to travel in lockstep with a camera move */
  ease?: readonly [number, number, number, number];
  opacity?: number;
  /** where the figure starts when it first appears (default: at its pose) */
  from?: { x: number; y: number };
}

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
