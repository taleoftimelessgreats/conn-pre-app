import type { Shots } from '../../engine/Camera';
import type { Figure } from '../../components/WorldFigure';

export type { Figure };

/** The running "paid so far" meter (top right, Acts 1–2). It counts to `total` at `at` seconds. */
export interface Paid {
  total: number;
  at?: number;
  label?: string;
}

export interface Cast {
  /** where the camera looks for this beat (one shot, or timed shots) */
  camera: Shots;
  ravi?: Figure;
  /** City Hospital: the doctor and the three counters */
  doctor?: Figure;
  clerk?: Figure;
  labTech?: Figure;
  pharmacist?: Figure;
  /** the insured clinic abroad */
  docAbroad?: Figure;
  /** claims processor at the insurer */
  claims?: Figure;
  /** Anjali, the medical coder (from Act 3) */
  coder?: Figure;
  cashier?: Figure;
  /** Anjali as a profile avatar on the career ladder (Act 5) */
  climber?: Figure;
  /** Anjali in the AI lab (Act 6) */
  labCoder?: Figure;
  paid?: Paid;
  /** the billing & coding office has its lights on (Act 3 onwards) */
  lit?: boolean;
}
