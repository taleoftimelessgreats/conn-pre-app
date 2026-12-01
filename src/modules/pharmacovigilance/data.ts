/**
 * Story data for the Pharmacovigilance module. People, the clinic and the company
 * are fictional. Case IDs and the report are illustrative, shaped like a real
 * spontaneous ICSR. MedDRA terms are real (PT Rash 10037844, PT Pyrexia 10037660,
 * SOC Skin and subcutaneous tissue disorders 10040785).
 *
 * Market, salary and hike figures are INDICATIVE ranges for India gathered from
 * public estimates in late 2026 (see the notes on each). Re-check them before a
 * session and update them here: every scene reads from this file.
 */

export const PATIENT = { name: 'Ravi Teja', initials: 'R.T.', age: 28, sex: 'Male', job: 'Accountant', area: 'Kukatpally, Hyderabad' };
export const DOCTOR = { name: 'Dr. Meena Rao', role: 'General Physician', clinic: 'City Care Clinic' };
export const DSA = { name: 'Priya', role: 'Drug Safety Associate' };
export const OFFICER = { name: 'SI Prakash', role: 'Sub-Inspector' };
export const MAH = { name: 'Pharma Co.', long: 'Marketing Authorization Holder' };

export const TEMP_F = 102.4;

export const RX = {
  diagnosis: 'Viral fever',
  drug: 'Paracetamol 500 mg',
  form: 'Tablet, by mouth',
  dose: '1 tablet, 3 times a day, after food',
  days: '3 days',
};

export const EVENT = {
  /** kept plain so it codes cleanly to LLT/PT "Rash" (an "itchy" rash would code to PT "Rash pruritic") */
  verbatim: 'Rash on both arms and face',
  onset: '1 hour after first dose',
  action: 'Paracetamol stopped',
};

export const CASE_ID = 'IN-2026-004182';
export const FIR_NO = 'FIR No. 418/2026';

/** Fields of the doctor's report (Scene 5), typed in order. */
export const REPORT_FIELDS = [
  { k: 'Patient', v: `${PATIENT.initials} · ${PATIENT.age} y · ${PATIENT.sex}` },
  { k: 'Suspect drug', v: `${RX.drug} tablet` },
  { k: 'Taken for', v: 'Fever' },
  { k: 'Reaction', v: EVENT.verbatim },
  { k: 'Onset', v: EVENT.onset },
  { k: 'Action', v: EVENT.action },
  { k: 'Reporter', v: `${DOCTOR.name}, physician` },
];

/** The four things a case cannot be valid without (Scene 7). */
export const MIN_CRITERIA = [
  { k: 'Identifiable patient', v: `${PATIENT.initials} · ${PATIENT.age} y · ${PATIENT.sex}` },
  { k: 'Identifiable reporter', v: `${DOCTOR.name} · physician` },
  { k: 'Suspect drug', v: RX.drug },
  { k: 'Adverse event', v: 'Rash' },
];

/** MedDRA hierarchy for the reported term, top (SOC) to bottom (LLT). */
export const MEDDRA = [
  { level: 'SOC', term: 'Skin and subcutaneous tissue disorders', code: '10040785' },
  { level: 'HLGT', term: 'Epidermal and dermal conditions' },
  { level: 'HLT', term: 'Rashes, eruptions and exanthems NEC' },
  { level: 'PT', term: 'Rash', code: '10037844' },
  { level: 'LLT', term: 'Rash', code: '10037844' },
];

export const SERIOUSNESS = ['Death', 'Life-threatening', 'Hospitalisation', 'Disability', 'Birth defect', 'Medically important'];

export const SAFETY_DBS = ['Oracle Argus Safety', 'ArisGlobal LifeSphere Safety', 'Veeva Vault Safety'];

/**
 * Connectoi Vigil, the in-house practice tool (Scene 8). Put the live URL here to
 * show it on screen; leave it empty and the scene shows only the product name.
 */
export const VIGIL = { url: '' };

/* ------------------------------------------------------------------ */
/* Scope (Scene 9)                                                     */
/* ------------------------------------------------------------------ */

export const SCOPE = {
  /** Global PV market, USD bn. P&S Intelligence / Prescient estimate: 8.34 (2024) → 18.03 (2030), ~13.9% CAGR. Other firms range 11–25 bn for 2030. */
  market2024: 8.3,
  market2030: 18,
  cagr: '~14%',
  /** FDA adverse event database (FAERS, now AEMS) held ~32.8M reports by early 2026 (cumulative). */
  faersMillions: 32,
};

export const EMPLOYERS = [
  'Pharma companies (MAHs)',
  'CROs and PV service companies',
  'IT and consulting firms',
  'Regulators · CDSCO, PvPI',
  'Hospital ADR monitoring centres',
  'Safety software vendors',
];

/* ------------------------------------------------------------------ */
/* Career ladder (Scene 10)                                            */
/* ------------------------------------------------------------------ */

/**
 * India, case-processing track. Indicative bands from self-reported data
 * (AmbitionBox, Glassdoor, PayScale) and published career guides, late 2026.
 * They vary a lot by employer type (CRO vs product company), city and skills.
 */
export const LADDER = [
  { role: 'Drug Safety Associate', yrs: '0–2 yrs', pay: '₹3–4.5 LPA', work: 'Case intake, data entry, coding' },
  { role: 'Senior Drug Safety Associate', yrs: '2–4 yrs', pay: '₹4.5–7 LPA', work: 'Complex and serious cases' },
  { role: 'Safety Specialist / QC Reviewer', yrs: '4–6 yrs', pay: '₹7–10 LPA', work: 'Quality review, mentoring' },
  { role: 'Team Lead', yrs: '6–9 yrs', pay: '₹10–15 LPA', work: 'Team delivery, timelines' },
  { role: 'PV Manager', yrs: '9–12 yrs', pay: '₹15–25 LPA', work: 'Signals, audits, clients' },
  { role: 'Associate Director / Head of PV', yrs: '12+ yrs', pay: '₹25–40+ LPA', work: 'PV strategy and compliance' },
];

export const HIKES = { appraisal: '7–12%', switching: '20–40%' };

/* ------------------------------------------------------------------ */
/* AI (Scene 11)                                                       */
/* ------------------------------------------------------------------ */

export const AI_TASKS = ['Reads source documents', 'Flags duplicate cases', 'Suggests MedDRA codes', 'Drafts case narratives', 'Screens medical literature'];

export const HUMAN_CALLS = [
  { k: 'Medical judgment', v: 'Rash from the drug, or from the viral fever itself? That takes clinical context.' },
  { k: 'Causality assessment', v: 'Timing, dechallenge, other causes: a reasoned call someone must defend.' },
  { k: 'Regulatory accountability', v: 'Regulators hold named people responsible. An algorithm cannot sign off.' },
  { k: 'Human oversight', v: 'Every AI suggestion is checked, corrected and approved by a trained person.' },
];
