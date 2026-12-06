export type Kind = 'fax' | 'voicemail' | 'pa'

export const STAGES = ['Claim rejected', 'PA submitted', 'Payer review', 'Info requested', 'Determination'] as const

export interface Patient {
  name: string
  dob: string
  rx: string
  drug: string
  qty: string
  sig: string
  prescriber: string
  plan: string
  claim: { ok: boolean; text: string }
}

export interface InboxItem {
  id: string
  kind: Kind
  patientKey: keyof typeof PATIENTS
  title: string
  meta: string
  summary: string
  stage?: number
  urgent?: boolean
  nextAction?: string
}

// All data below is synthetic and does not describe real people.
export const PATIENTS = {
  maya: {
    name: 'Maya Lin',
    dob: '04/12/1984',
    rx: '884920',
    drug: 'Humira 40mg/0.4mL Pen',
    qty: '2 pens · 28 days',
    sig: 'Inject 40mg subcutaneously every other week',
    prescriber: 'Dr. R. Patel, MD',
    plan: 'Commercial PBM · BIN 6XXXXX',
    claim: { ok: false, text: 'Rejected · 75 — Prior Authorization Required' },
  },
  priya: {
    name: 'Priya Raman',
    dob: '11/02/1990',
    rx: '884951',
    drug: 'Ozempic 0.5mg Pen',
    qty: '1 pen · 28 days',
    sig: 'Inject 0.5mg subcutaneously once weekly',
    prescriber: 'Dr. L. Moreno, DO',
    plan: 'Commercial PBM · BIN 0XXXXX',
    claim: { ok: false, text: 'Rejected · 75 — Prior Authorization Required' },
  },
  jordan: {
    name: 'Jordan Alvarez',
    dob: '07/19/1966',
    rx: '884877',
    drug: 'Dupixent 300mg/2mL Pen',
    qty: '2 pens · 28 days',
    sig: 'Inject 300mg subcutaneously every 2 weeks',
    prescriber: 'Dr. S. Kim, MD',
    plan: 'Medicare Part D · BIN 0XXXXX',
    claim: { ok: true, text: 'Paid · PA on file through 12/2027' },
  },
  daniel: {
    name: 'Daniel Cho',
    dob: '09/30/1971',
    rx: 'Pending entry',
    drug: 'Eliquis 5mg Tablet',
    qty: '60 tablets · 30 days',
    sig: 'Take 1 tablet by mouth twice daily',
    prescriber: 'Dr. A. Okafor, MD',
    plan: 'Commercial PBM · BIN 6XXXXX',
    claim: { ok: true, text: 'Not yet submitted' },
  },
} satisfies Record<string, Patient>

export const INBOX: InboxItem[] = [
  {
    id: 'pa-maya',
    kind: 'pa',
    patientKey: 'maya',
    title: 'PA · Humira 40mg',
    meta: 'Day 3 · Payer asked for chart notes',
    summary: 'Payer requested recent chart notes and prior DMARD trial history before review continues.',
    stage: 3,
    urgent: true,
    nextAction: 'Mark chart notes sent',
  },
  {
    id: 'vm-patel',
    kind: 'voicemail',
    patientKey: 'maya',
    title: 'Voicemail · Dr. Patel’s office',
    meta: '0:48 · 10:14 AM',
    summary: '“Calling about Maya Lin’s Humira PA. We’ll fax the chart notes over by 2 PM today.”',
  },
  {
    id: 'pa-priya',
    kind: 'pa',
    patientKey: 'priya',
    title: 'PA · Ozempic 0.5mg',
    meta: 'Day 2 · Awaiting payer',
    summary: 'Submitted with A1C and diagnosis codes. Typical payer response window: 72 hours.',
    stage: 2,
    nextAction: 'Log payer status check',
  },
  {
    id: 'fax-cho',
    kind: 'fax',
    patientKey: 'daniel',
    title: 'Fax · New Rx',
    meta: '2 pages · 9:42 AM',
    summary: 'New prescription from Dr. Okafor. Matched to patient by name + DOB. Needs Rx entry.',
  },
  {
    id: 'fax-alvarez',
    kind: 'fax',
    patientKey: 'jordan',
    title: 'Fax · PA approved',
    meta: '1 page · 8:15 AM',
    summary: 'Determination letter: approved for 12 months. Claim re-submitted and paid.',
    stage: 4,
  },
  {
    id: 'vm-cho',
    kind: 'voicemail',
    patientKey: 'daniel',
    title: 'Voicemail · Patient',
    meta: '0:32 · 11:02 AM',
    summary: '“Hi, this is Daniel. Just checking when my new prescription will be ready.”',
  },
]
