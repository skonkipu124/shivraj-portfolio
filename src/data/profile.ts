/** Resume. Titles, companies and dates are the official ones. */
export const EXPERIENCE: { role: string; org: string; dates: string; notes: string[] }[] = [
  {
    role: 'UX/UI Designer & Automation Engineer',
    org: 'Ultra Care Pharmacy (Falls Rx LLC / Riddhi Rx)',
    dates: '2025 – Present',
    notes: [
      'Design healthcare software and build working versions of it for a four-location pharmacy group, around live prior auths, claims, audits, and deliveries.',
      'Cut a daily batch of 60 delivery receipts from 60–90 minutes to about 12 with an n8n automation, with only about 7 minutes of hands-on work.',
    ],
  },
  {
    role: 'UX/UI & Motion Designer',
    org: 'Rebecca Everlene Trust Company',
    dates: '2025',
    notes: ['Interface design and motion systems for web experiences.'],
  },
  {
    role: 'Graduate Assistant (UX/UI & Interaction Design)',
    org: 'Touro University, New York',
    dates: '2023 – 2024',
    notes: ['Supported UX/UI and interaction design coursework, critiques, and prototyping labs.'],
  },
  {
    role: 'Contract Product & Motion Designer',
    org: 'Deloitte & Adstermonk',
    dates: '2020 – 2022',
    notes: ['Designed internal HR tools at Deloitte, plus product UI and motion design for digital products.'],
  },
  {
    role: 'Graphics QA Tester',
    org: 'AMD',
    dates: '2019 – 2020',
    notes: ['Graphics and motion QA: checked graphics drivers and rendering for visual quality and regressions.'],
  },
]

/** Tools and domains on the About page and the resume. */
export const SKILLS: { title: string; items: string[]; note?: string }[] = [
  {
    title: 'Product & UX',
    items: ['Workflow Mapping', 'Information Architecture', 'Design Systems', 'WCAG 2.1 AA', 'Usability Testing'],
  },
  {
    title: 'Design & Motion',
    items: ['Figma', 'Framer', 'Rive', 'Lottie', 'Interactive State Prototyping'],
  },
  {
    title: 'Building & Automation',
    items: ['n8n', 'Agentic AI Workflows', 'React', 'TypeScript', 'Tailwind CSS', 'HTML/CSS'],
  },
  {
    title: 'Healthcare',
    items: ['Prior Authorizations', 'Claims & Audits', 'HIPAA-aware UX', 'PrimeRx, CoverMyMeds, Nimble'],
    note: 'Also learning HL7 FHIR R4, Da Vinci PAS, NCPDP D.0, and RxNorm.',
  },
]

/** Building skills that only the resume lists. */
export const RESUME_EXTRA: Record<string, string[]> = { 'Building & Automation': ['JavaScript', 'REST APIs'] }
