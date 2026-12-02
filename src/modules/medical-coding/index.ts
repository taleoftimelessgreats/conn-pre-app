import type { ModuleDef } from '../../engine/types';
import type { Cast } from './cast';
import { McStage } from './Stage';
import { aiFuture, careerLadder, tracksAndCerts } from './scenes/career';
import { barcode, codeSets, raviCoded } from './scenes/codes';
import { claimsDesk, clinicalLanguage, insurerPays, insuredVisit, medicalCoder, rcm } from './scenes/insured';
import { consultation, cover, diagnostics, followUp, outOfPocket, pharmacy, registration } from './scenes/journey';

/**
 * Module 03: Medical Coding. One continuous world (World.tsx): Ravi pays at every
 * counter of an Indian hospital, then the same kind of visit in an insured country,
 * why insurers need codes, the barcode analogy, the code sets, the career, and AI.
 * Story data and indicative figures: data.ts.
 */
export const medicalCoding: ModuleDef<Cast> = {
  id: 'medical-coding',
  title: 'Medical Coding',
  subtitle: 'One visit, many codes: why insurers need medical coders, and the career behind it.',
  scenes: [
    cover,
    registration,
    consultation,
    diagnostics,
    followUp,
    pharmacy,
    outOfPocket,
    insuredVisit,
    insurerPays,
    rcm,
    clinicalLanguage,
    claimsDesk,
    medicalCoder,
    barcode,
    codeSets,
    raviCoded,
    careerLadder,
    tracksAndCerts,
    aiFuture,
  ],
  Stage: McStage,
};
