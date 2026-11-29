import type { ComponentType } from 'react';

/**
 * A scene is one story beat-group. It owns:
 *  - `beats`: how many presenter clicks it takes (Next advances a beat, then the scene)
 *  - `cast(beat)`: where every PERSISTENT element sits for that beat. Elements that
 *    appear in consecutive scenes are never remounted; they glide to the new pose.
 *  - `Layer`: transient, scene-only visuals (captions, callouts, flying chips).
 */
export interface SceneDef<Cast = unknown> {
  /** URL slug, e.g. `insert-in-action` */
  id: string;
  /** Display number. 0 = cover. */
  number: number;
  act?: ActInfo;
  /** Short title for the scene index */
  title: string;
  beats: number;
  /** One headline per beat (or one for all beats). Empty string hides it. */
  headline: string | string[];
  /** Small label above the headline. Defaults to the act label. */
  kicker?: string | string[];
  /** Speaker notes, one per beat (or one for all beats). Press N to show. */
  notes?: string | string[];
  cast: (beat: number) => Cast;
  Layer?: ComponentType<LayerProps>;
  /** Rendered beneath the persistent cast (backdrops). */
  Backdrop?: ComponentType<LayerProps>;
}

export interface ActInfo {
  n: number;
  title: string;
}

export interface LayerProps {
  beat: number;
  runId: number;
}

export interface StageProps<Cast> {
  scene: SceneDef<Cast>;
  sceneIndex: number;
  beat: number;
  runId: number;
}

export interface ModuleDef<Cast = any> {
  id: string;
  title: string;
  subtitle: string;
  scenes: SceneDef<Cast>[];
  Stage: ComponentType<StageProps<Cast>>;
}

export function perBeat<T>(value: T | T[] | undefined, beat: number): T | undefined {
  if (value === undefined) return undefined;
  if (Array.isArray(value)) return value[Math.min(beat, value.length - 1)];
  return value;
}
