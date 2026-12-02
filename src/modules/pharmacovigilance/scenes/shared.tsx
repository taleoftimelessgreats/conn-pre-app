import type { View } from '../../../engine/Camera';
import type { Figure } from '../cast';
import { FLOOR, MONITOR_CENTER, P } from '../World';

export { EASE } from '../../../components/kit';
export { In, Panel, RecordLine, Say, Step, Tag, arc } from '../../../components/story';

export const ACT1 = { n: 1, title: 'The Patient' };
export const ACT2 = { n: 2, title: 'The Case' };
export const ACT3 = { n: 3, title: 'The Career' };

/**
 * Every camera position in the module. The comments say what sits where on
 * screen, which is why the overlay cards can live on the right-hand side.
 */
export const CAM = {
  /** the whole story strip along the bottom of the screen */
  world: { cx: 7000, cy: -2507, z: 0.135 },
  /** bedroom; the right third is free for a card */
  homeWide: { cx: 1160, cy: 540, z: 1 },
  /** close on Ravi's face in bed */
  homeFace: { cx: 900, cy: 640, z: 2 },
  /** bedroom seen from the table side, for coming home */
  homeRight: { cx: 1650, cy: 540, z: 1 },
  /** close on Ravi standing by the table */
  homeStand: { cx: 1520, cy: 560, z: 1.9 },
  clinic: { cx: 3840, cy: 540, z: 1 },
  /** Ravi + doctor on the left half, card space on the right */
  clinicTalk: { cx: 4300, cy: 470, z: 1.1 },
  /** clinic → MAH tower next door, buildings along the bottom, sky free for cards; stops short of the police station */
  report: { cx: 5100, cy: 158, z: 0.62 },
  police: { cx: 7533, cy: 640, z: 1.15 },
  safety: { cx: 5803, cy: 600, z: 1.15 },
  /** Priya's desk on the left half */
  desk: { cx: 5645, cy: 550, z: 2 },
  /** the monitor exactly fills the frame (192 x 108 world px at 10x) */
  monitor: { cx: MONITOR_CENTER.x, cy: MONITOR_CENTER.y, z: 10 },
  /** MAH, the rest of the city and the industry skyline along the bottom */
  scope: { cx: 7450, cy: -323, z: 0.376 },
  ladder: (cy: number): View => ({ cx: 10940, cy, z: 1 }),
  /** the whole ladder on the left, card space on the right */
  ladderAll: { cx: 12168, cy: -540, z: 0.347 },
  lab: { cx: 13000, cy: 560, z: 1 },
  labSide: { cx: 13300, cy: 560, z: 1 },
} satisfies Record<string, View | ((cy: number) => View)>;

/** Where everyone stands when a scene isn't about them. */
export const REST = {
  doctor: { x: P.doctor.x, y: FLOOR, mood: 'happy' } as Figure,
  officer: { x: P.officer.x, y: FLOOR, scale: 0.55, mood: 'neutral' } as Figure,
  citizen: { x: P.citizen.x, y: FLOOR, scale: 0.55, mood: 'neutral' } as Figure,
  dsa: { x: P.dsa.x, y: P.dsa.y, scale: 0.55, mood: 'happy' } as Figure,
};

export const RAVI_BED: Figure = { x: P.bedFeet.x, y: P.bedFeet.y, rotate: -90, pose: 'lie', mood: 'worried', fever: true, shiver: true };
export const RAVI_CLINIC: Figure = { x: P.clinicPatient.x, y: FLOOR };
/** after the story moves on, Ravi recovers at home (visible in the wide shots) */
export const RAVI_HOME_WELL: Figure = { x: P.homeStand.x, y: FLOOR, mood: 'happy', dur: 0.6 };

/** A sheet-of-paper glyph (the report), drawn around (0,0). */
export function ReportGlyph({ size = 64, tone = 'var(--green)' }: { size?: number; tone?: string }) {
  return (
    <svg width={size} height={size * 1.25} viewBox="0 0 40 50" style={{ display: 'block', filter: 'drop-shadow(0 8px 18px #0008)' }} aria-hidden>
      <path d="M2 2 H28 L38 12 V48 H2 Z" fill="#f5f7f4" stroke={tone} strokeWidth={2.5} strokeLinejoin="round" />
      <path d="M28 2 V12 H38" fill="none" stroke={tone} strokeWidth={2.5} strokeLinejoin="round" />
      <path d="M9 22 H31 M9 29 H31 M9 36 H24" stroke="#a3a3a3" strokeWidth={2.5} strokeLinecap="round" />
      <circle cx={12} cy={13} r={4} fill={tone} />
    </svg>
  );
}
