import type { ModuleDef } from '../../engine/types';
import type { Cast } from './cast';
import { PvStage } from './Stage';
import { adverse, consultation, cover, intro, reporting, toManufacturer } from './scenes/act1';
import { caseCreation, liveDemo, processing } from './scenes/act2';
import { aiFuture, ladder, scope } from './scenes/act3';

/**
 * Module 02: Pharmacovigilance. One continuous world (World.tsx); every scene and
 * beat is a camera move inside it, plus screen-space cards (Layer) and props that
 * live in the world (WorldLayer). Story data and indicative figures: data.ts.
 */
export const pharmacovigilance: ModuleDef<Cast> = {
  id: 'pharmacovigilance',
  title: 'Pharmacovigilance',
  subtitle: 'One tablet, one rash, one report: how a drug safety case is built, and the career behind it.',
  scenes: [cover, intro, consultation, adverse, reporting, toManufacturer, caseCreation, processing, liveDemo, scope, ladder, aiFuture],
  Stage: PvStage,
};
