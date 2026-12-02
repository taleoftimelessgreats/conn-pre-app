/**
 * Story data for the Medical Coding module. People, the hospital, the clinic, the
 * insurer and the products are fictional; fees are illustrative.
 *
 * The codes are real US code sets (ICD-10-CM, CPT, HCPCS Level II), checked for
 * late 2026. Code descriptions are shortened for the screen; CPT descriptors are
 * paraphrased (the full text is AMA copyright).
 *
 * Salary and hike figures are INDICATIVE ranges for India from public estimates in
 * late 2026 (AmbitionBox, PayScale, career guides). Sources disagree a lot (the
 * same level can differ 2x by city, employer and specialty), so the bands here are
 * conservative. Re-check them before a session; every scene reads from this file.
 */

export const PATIENT = { name: 'Ravi Teja', age: 24, sex: 'Male', complaint: 'Fever, body ache', since: '2 days' };
export const HOSPITAL = { name: 'City Hospital', doctor: 'Dr. Kavitha', dept: 'General Medicine' };
export const CODER_NAME = 'Anjali';

/* ------------------------------------------------------------------ */
/* Act 1: pay at every step                                            */
/* ------------------------------------------------------------------ */

export const FEES = { registration: 100, tests: 2000, consultation: 1000, pharmacy: 1000 };
export const TOTAL_PAID = FEES.registration + FEES.tests + FEES.consultation + FEES.pharmacy;

export const OP_SLIP = [
  { k: 'OP no.', v: 'OP-26-11873' },
  { k: 'Patient', v: `${PATIENT.name} · ${PATIENT.age} · M` },
  { k: 'Dept', v: HOSPITAL.dept },
  { k: 'Doctor', v: HOSPITAL.doctor },
];

export const TEMP_F = 101.8;

/** Tests ordered at the consultation, and what each costs at the lab counter (sum = FEES.tests). */
export const TESTS = [
  { name: 'Complete blood count (CBC)', fee: 400, result: 'Normal' },
  { name: 'Dengue NS1 antigen', fee: 900, result: 'Negative' },
  { name: 'Malaria antigen', fee: 700, result: 'Negative' },
];

export const RX = [
  { drug: 'Paracetamol 650 mg', how: '1 tablet, 3 times a day · 5 days' },
  { drug: 'ORS sachets', how: '2 a day, with plenty of fluids' },
  { drug: 'Multivitamin', how: '1 a day · 10 days' },
];

/* ------------------------------------------------------------------ */
/* Act 3: clinical language                                            */
/* ------------------------------------------------------------------ */

/** What people say → what the chart says. */
export const CLINICAL_TERMS = [
  { plain: 'Sugar', chart: 'Diabetes mellitus' },
  { plain: 'Ear wax blockage', chart: 'Cerumen impaction' },
  { plain: 'High BP', chart: 'Hypertension' },
  { plain: 'Heart attack', chart: 'Myocardial infarction' },
];

/** The chart line, split so the clinical terms can be highlighted. */
export const CHART_LINE = [
  { text: '24-year-old male, Ravi Teja, presented with ' },
  { text: 'cerumen impaction', term: true },
  { text: '; treated with ' },
  { text: 'ear irrigation', term: true },
  { text: '.' },
];

/**
 * The chart line in codes. The chart does not say which ear, so the diagnosis is
 * the "unspecified ear" code (Act 6 comes back to this).
 */
export const CHART_CODES = [
  { term: 'cerumen impaction', set: 'ICD-10-CM', code: 'H61.20', means: 'Impacted ear wax, ear not specified' },
  { term: 'ear irrigation', set: 'CPT', code: '69209', means: 'Ear wax removal by irrigation, one ear' },
];

/* ------------------------------------------------------------------ */
/* Act 4: barcodes and code sets                                       */
/* ------------------------------------------------------------------ */

/** 890 is the GS1 prefix for India; the rest is made up. */
export const PRODUCT = {
  barcode: '8 901234 567890',
  fields: [
    { k: 'Product', v: 'Toor Dal, 1 kg' },
    { k: 'Category', v: 'Pulses' },
    { k: 'Price', v: '₹165' },
    { k: 'Maker', v: 'Sunfield Foods' },
  ],
};

/** A medical code pulls up its details the same way. */
export const CODE_LOOKUP = {
  code: 'E11.9',
  fields: [
    { k: 'Condition', v: 'Type 2 diabetes mellitus' },
    { k: 'Detail', v: 'Without complications' },
    { k: 'Chapter', v: 'Endocrine diseases' },
    { k: 'Code set', v: 'ICD-10-CM' },
  ],
};

export const DEFINITION = 'Medical coding is analysing a patient’s chart and assigning the right standard codes to each diagnosis and procedure.';

export const CODE_SETS = [
  {
    name: 'ICD-10-CM',
    covers: 'Diagnoses',
    asks: 'What was wrong?',
    format: '3–7 characters, starts with a letter',
    ex: 'H61.20',
    exMeans: 'Impacted ear wax',
    tone: 'blue' as const,
  },
  {
    name: 'CPT',
    covers: 'Procedures and services',
    asks: 'What was done?',
    format: '5 digits',
    ex: '69209',
    exMeans: 'Ear wax removal by irrigation',
    tone: 'green' as const,
  },
  {
    name: 'HCPCS Level II',
    covers: 'Drugs, supplies, injections',
    asks: 'What was used?',
    format: 'A letter + 4 digits',
    ex: 'A4253',
    exMeans: 'Glucose test strips, box of 50',
    tone: 'amber' as const,
  },
];

/**
 * Ravi's Act 1 visit as a coder would code it for a US claim. Registration has no
 * code (it is not a medical service), and take-home pharmacy medicines are billed
 * separately with drug codes (NDC), so neither appears.
 */
export const VISIT_CODES = [
  { at: 'consult', set: 'CPT', code: '99203', means: 'New-patient visit' },
  { at: 'lab', set: 'CPT', code: '85025', means: 'Blood count (CBC)' },
  { at: 'followup', set: 'ICD-10-CM', code: 'B34.9', means: 'Viral infection' },
  { at: 'followup', set: 'CPT', code: '96374', means: 'IV injection, first drug' },
  { at: 'followup', set: 'HCPCS', code: 'J0131', means: 'Paracetamol injection, 10 mg' },
] as const;

/* ------------------------------------------------------------------ */
/* Act 5: careers                                                      */
/* ------------------------------------------------------------------ */

export const LADDER = [
  { role: 'Trainee / Junior Coder', yrs: '0–1 yr', pay: '₹2–3.5 LPA', work: 'Simple outpatient charts, every chart reviewed' },
  { role: 'Medical Coder', yrs: '1–3 yrs', pay: '₹3–5 LPA', work: 'Codes on their own, hits accuracy targets' },
  { role: 'Senior Coder', yrs: '3–5 yrs', pay: '₹5–7 LPA', work: 'Complex charts in one specialty' },
  { role: 'QA / Auditor', yrs: '5–7 yrs', pay: '₹6–9 LPA', work: 'Audits other coders’ work, gives feedback' },
  { role: 'Team Lead', yrs: '7–10 yrs', pay: '₹8–12 LPA', work: 'Team quality, productivity, client calls' },
  { role: 'Manager', yrs: '10+ yrs', pay: '₹12–20+ LPA', work: 'Client accounts, delivery, hiring' },
];

export const HIKES = { appraisal: '5–10%', switching: '20–30%' };

export const TRACKS = [
  { name: 'Specialty coding', what: 'Surgery, cardiology, oncology, inpatient (DRG): harder charts, higher pay.' },
  { name: 'CDI', what: 'Clinical Documentation Integrity: work with doctors so the chart is complete before it is coded.' },
  { name: 'Denials management', what: 'Find out why a claim was rejected, fix it, and appeal.' },
];

export const CERTS = [
  { name: 'CPC', full: 'Certified Professional Coder', by: 'AAPC', for: 'Outpatient and physician coding. The one most job posts ask for.' },
  { name: 'CCS', full: 'Certified Coding Specialist', by: 'AHIMA', for: 'Hospital coding, inpatient and outpatient.' },
];

/** Training-provider estimates run to 30–40%; this stays conservative. */
export const CERT_BUMP = '~20–30% higher starting pay';

/* ------------------------------------------------------------------ */
/* Act 6: AI                                                           */
/* ------------------------------------------------------------------ */

export const AI_TASKS = ['Reads the chart', 'Suggests codes', 'Flags missing details', 'Checks payer edits', 'Codes routine visits'];

export const HUMAN_CALLS = [
  { k: 'Unclear documentation', v: 'Cerumen impaction, but which ear? A coder asks the doctor instead of guessing.' },
  { k: 'Payer rules and compliance', v: 'ICD-10-CM changes every October, CPT every January, and each payer has its own rules.' },
  { k: 'Audits, accountability, appeals', v: 'When a claim is audited or denied, a named person explains and defends the coding.' },
];
