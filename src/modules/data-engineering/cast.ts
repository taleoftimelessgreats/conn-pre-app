import type { Mood, Pose as CharPose } from '../../components/Character';
import type { MapMode } from './CityMap';
import type { ScreenId } from './PhoneScreens';

/** Canvas-pixel placement of a persistent element (top-left origin). */
export interface Pose {
  x: number;
  y: number;
  scale?: number;
  opacity?: number;
  /** where it enters from / exits to, relative to its pose */
  from?: { dx?: number; dy?: number };
}

export interface CharCast extends Pose {
  pose?: CharPose;
  mood?: Mood;
  height?: number;
  cap?: boolean;
  capToss?: boolean;
  buzz?: boolean;
  flip?: boolean;
  tag?: string;
}

export type TableVariant =
  | 'students-build'
  | 'students-insert'
  | 'users-insert'
  | 'users-inserted'
  | 'rides-insert'
  | 'rides-question'
  | 'rides-updated'
  | 'rides-lifecycle';

export type SqlId = 'students-insert' | 'users-insert' | 'rides-insert' | 'rides-update' | 'rides-lifecycle';

export interface Cast {
  arjun?: CharCast;
  sneha?: CharCast;
  vikram?: CharCast;
  kiran?: CharCast;
  phone?: Pose & { screen: ScreenId };
  map?: Pose & { mode: MapMode; step?: number };
  table?: Pose & { variant: TableVariant };
  sql?: Pose & { id: SqlId; width: number; fontSize?: number; startAt?: number };
}
