/** The on-page resume. It says the same as the PDF at SITE.resumeUrl, so change the two together. */
type ResumeEntry = { title: string; meta: string; notes: string[]; caseStudy?: { label: string; to: string } }

export const RESUME: {
  headline: string
  location: string
  summary: string
  skills: { title: string; items: string }[]
  experience: ResumeEntry[]
  projects: ResumeEntry[]
  education: { degree: string; school: string }[]
} = {
  headline: 'Product Designer, Healthcare',
  location: 'Gaithersburg, MD · Open to remote, hybrid or relocation',
  summary:
    'Product designer for healthcare operations, with an M.S. in UX/UI & Interaction Design and 5+ years across design, motion and graphics QA. Designed and built a live delivery automation for a four-location pharmacy group that cut a 60-delivery batch from 60–90 minutes to about 12, and refill tracking that cut medication status calls 64%. Turns observed staff workflows into accessible interfaces and working prototypes, using Figma, React and n8n.',
  skills: [
    { title: 'Product design', items: 'User flows, wireframes, prototyping, information architecture, design systems, Figma' },
    { title: 'Research and accessibility', items: 'Workflow mapping, user interviews, usability testing, WCAG 2.1 AA' },
    { title: 'Healthcare', items: 'Pharmacy operations, prior authorization workflows, HIPAA-aware UX, Nimble' },
    { title: 'Build and automation', items: 'React, TypeScript, Tailwind CSS, JavaScript, n8n, AI-assisted prototyping' },
  ],
  experience: [
    {
      title: 'UX/UI Designer & Automation Engineer',
      meta: 'Ultra Care Pharmacy (Falls Rx LLC) · Aug 2025 – Present',
      notes: [
        'Designed and launched a delivery-slip automation at four pharmacy locations, cutting a 60-delivery batch from 60–90 minutes to about 12, with 7 hands-on.',
        'Replaced address retyping with a save, run and print flow, reducing slip preparation from eight people to four; missing-delivery calls fell 11%, based on call logs.',
        'Designed and shipped self-service refill tracking that cut “where is my medication” calls 64%, based on call logs, while storing no patient-identifying data.',
        'Protected patient data by replacing an AI step with rule-based code before live use; unreadable receipts go to a separate folder for staff.',
        'Built leadership dashboards combining prescriber outreach, prescription intake and medication sales, with threshold-based exceptions.',
      ],
      caseStudy: { label: 'Delivery automation case study', to: '/work/pharmacy-automation' },
    },
    {
      title: 'UX/UI & Motion Designer',
      meta: 'Rebecca Everlene Trust Company · Mar 2025 – Jul 2025',
      notes: ['Led UX for internal web applications from discovery research through wireframes, prototypes and stakeholder iteration.'],
    },
    {
      title: 'Graduate Assistant, UX/UI & Interaction Design',
      meta: 'Touro University · 2023 – 2024',
      notes: ['Supported coursework, critiques and prototyping labs.'],
    },
    {
      title: 'Contract Product & Motion Designer',
      meta: 'Deloitte & Adstermonk · 2020 – 2022',
      notes: ['Designed internal HR tools at Deloitte, plus product UI and motion for digital products.'],
    },
    {
      title: 'Graphics QA Tester',
      meta: 'AMD · 2019 – 2020',
      notes: ['Tested graphics drivers and rendering for visual quality and regressions.'],
    },
  ],
  projects: [
    {
      title: 'AuthCare: Prior Authorization Workspace',
      meta: 'Independent concept prototype · 2026',
      notes: [
        'Designed a workspace that brings four information sources into one, comparing 11 design options across six versions.',
        'Directed AI coding agents to build the React prototype and its small design system.',
      ],
      caseStudy: { label: 'AuthCare case study', to: '/work/authcare' },
    },
    {
      title: 'EnlightenME: Wellbeing Web App',
      meta: 'Graduate project, Touro University · 2023',
      notes: [
        'Took the app from 11 interviews to a high-fidelity Figma prototype in four weeks, revising the visual style and adding a community page after the first of two usability rounds.',
      ],
      caseStudy: { label: 'EnlightenME case study', to: '/work/enlighten-me' },
    },
    {
      title: 'CommuniCare: Personal Safety App',
      meta: 'Graduate project',
      notes: ['Co-designed an app that became a New York Business Plan Competition finalist.'],
    },
  ],
  education: [
    { degree: 'M.S., UX/UI & Interaction Design', school: 'Touro University · 2024' },
    { degree: 'B.S., Animation Design', school: 'Loyola Academy, Hyderabad · 2017' },
  ],
}

/** Tools and domains on the About page. */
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
