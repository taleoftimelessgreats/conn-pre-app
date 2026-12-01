import type { ModuleDef } from '../engine/types';
import { dataEngineering } from './data-engineering';
import { pharmacovigilance } from './pharmacovigilance';
import { placeholderModule } from './placeholder';

/**
 * Every domain Connectoi teaches. The home page lists them in this order, and
 * each one lives at #/<id>. To add a domain: build a module folder (see
 * modules/pharmacovigilance), import it here, and add an entry.
 */
export interface Domain {
  id: string;
  /** two-digit display number */
  n: string;
  title: string;
  blurb: string;
  status: 'ready' | 'soon';
  motif: 'data' | 'pv' | 'coding' | 'compare';
  module: ModuleDef;
}

export const DOMAINS: Domain[] = [
  {
    id: dataEngineering.id,
    n: '01',
    title: 'Data Engineering',
    blurb: 'A missed interview, a ride-hailing startup, and the rows behind every tap. INSERT and UPDATE.',
    status: 'ready',
    motif: 'data',
    module: dataEngineering,
  },
  {
    id: pharmacovigilance.id,
    n: '02',
    title: 'Pharmacovigilance',
    blurb: 'One tablet, one rash, one report. How a drug safety case is built, and the career behind it.',
    status: 'ready',
    motif: 'pv',
    module: pharmacovigilance,
  },
  {
    id: 'medical-coding',
    n: '03',
    title: 'Medical Coding',
    blurb: 'How a doctor’s notes become standard codes that hospitals, insurers and regulators read.',
    status: 'soon',
    motif: 'coding',
    module: placeholderModule('medical-coding', '03', 'Medical Coding', 'How a doctor’s notes become standard codes that hospitals, insurers and regulators read.'),
  },
  {
    id: 'pharma-domains',
    n: '04',
    title: 'Pharma Domains Comparison',
    blurb: 'Pharmacovigilance, medical coding, clinical research and more, side by side. Which path fits you?',
    status: 'soon',
    motif: 'compare',
    module: placeholderModule('pharma-domains', '04', 'Pharma Domains', 'Pharmacovigilance, medical coding, clinical research and more, side by side. Which path fits you?'),
  },
];

export const findDomain = (id: string | null) => (id ? DOMAINS.find((d) => d.id === id) : undefined);
