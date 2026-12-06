export type Slug = 'authcare' | 'pharmacy-automation' | 'enlighten-me'

export interface FlowStep {
  title: string
  detail: string
  pain?: string
}

export interface CaseStudy {
  slug: Slug
  index: string
  title: string
  subtitle: string
  label: 'Product Concept & Interactive Prototype' | 'Live Production Workflow & Internal Tool'
  tag: string
  summary: string
  bullets: string[]
  lede: string
  meta: { k: string; v: string }[]
  metrics: { value: string; label: string }[]
  problems: { kind: 'Cognitive Load' | 'System Fragmentation' | 'Compliance / Error Risk'; title: string; body: string }[]
  legacy: FlowStep[]
  redesigned: FlowStep[]
  above: string[]
  below: string[]
  executionTitle: string
  executionIntro: string
  executionNotes: { title: string; body: string }[]
  outcomes: { title: string; body: string }[]
  tradeoffs: { title: string; body: string }[]
  nextSteps: string[]
  next: Slug
}

export const CASES: Record<Slug, CaseStudy> = {
  authcare: {
    slug: 'authcare',
    index: '01',
    title: 'Authcare',
    subtitle: 'Prior Authorization & Clinical Intake Companion',
    label: 'Product Concept & Interactive Prototype',
    tag: 'CLINICAL WORKFLOW · B2B WEB APP · PRODUCT CONCEPT & PROTOTYPE',
    summary:
      'Unified web companion designed to eliminate multi-tab chaos across fax intake, prescriber voicemails, and insurance prior authorizations inside retail pharmacy software.',
    bullets: [
      'Consolidated fragmented fax, voicemail, and audit alerts into a single contextual side-panel',
      'Engineered non-intrusive left/right screen docking with an Alt-key transparency peek',
      'Designed progressive Prior Authorization status tracking to prevent silent claim delays',
      'Role: Product Engineer & UX Designer · Figma, React, TypeScript, Tailwind CSS',
    ],
    lede:
      'Retail pharmacy staff resolve prior authorizations by hopping between the dispensing system, an e-fax inbox, a voicemail line, and payer portals. Authcare is a docked companion panel that gathers those signals around the prescription already on screen, so nothing about a stuck claim lives only in someone’s memory.',
    meta: [
      { k: 'Role', v: 'Product Engineer & UX Designer' },
      { k: 'Type', v: 'Product Concept & Interactive Prototype' },
      { k: 'Stack', v: 'Figma · React · TypeScript · Tailwind CSS' },
      { k: 'Users', v: 'Pharmacy technicians & pharmacists' },
    ],
    metrics: [
      { value: '4 → 1', label: 'Intake channels unified in one panel' },
      { value: '2-Side', label: 'Left / right screen docking' },
      { value: 'Alt', label: 'Single-key transparency peek' },
      { value: '5 Stages', label: 'Visible PA lifecycle per prescription' },
    ],
    problems: [
      {
        kind: 'Cognitive Load',
        title: 'Status lives in people’s heads',
        body: 'A technician mid-rush has to remember which PA was faxed, which prescriber called back, and which claim is still rejected. Nothing on screen holds that context.',
      },
      {
        kind: 'System Fragmentation',
        title: 'Four inboxes, zero linkage',
        body: 'Fax intake, voicemail, payer portals, and the dispensing system each show one slice of the same prescription. Matching them is manual and happens in a different window every time.',
      },
      {
        kind: 'Compliance / Error Risk',
        title: 'Silent claim delays',
        body: 'A PA stuck at “more info requested” can sit unnoticed for days. Patients learn about it at pickup, and therapy for chronic conditions is interrupted.',
      },
    ],
    legacy: [
      { title: 'Claim rejects (PA required)', detail: 'Rejection code appears in the dispensing system', pain: 'No follow-up owner assigned' },
      { title: 'Switch to e-fax inbox', detail: 'Search by patient name across unsorted faxes', pain: 'Context switch #1' },
      { title: 'Check voicemail line', detail: 'Listen for prescriber callbacks, write notes on paper', pain: 'Context switch #2' },
      { title: 'Open payer portal', detail: 'Log in, re-key patient & drug details', pain: 'Duplicate data entry' },
      { title: 'Back to dispensing screen', detail: 'Hope someone remembers to re-submit', pain: 'Silent delay risk' },
    ],
    redesigned: [
      { title: 'Claim rejects (PA required)', detail: 'Authcare auto-opens a PA card linked to the Rx #' },
      { title: 'Signals attach to the Rx', detail: 'Matching faxes and voicemails appear on the same card' },
      { title: 'Progressive PA tracker', detail: 'Submitted → Payer review → Info requested → Determination' },
      { title: 'Due-date nudges', detail: 'Cards surface when a stage exceeds its expected window' },
      { title: 'Resolve in context', detail: 'Panel docks beside the Rx screen; Alt peeks through it' },
    ],
    above: [
      'A slim docked panel with one card per active prescription',
      'Filter chips: Fax · Voicemail · Prior Auth',
      'Stage tracker with a plain-language next action',
      'Alt-key peek to read the dispensing screen underneath',
    ],
    below: [
      'Rx-number + DOB matching to attach faxes and voicemails to the right patient',
      'Stage timers that escalate a PA when payer response windows lapse',
      'Minimum-necessary display: identifiers masked until a card is opened',
      'Audit trail of who viewed or advanced each PA stage',
    ],
    executionTitle: 'Authcare Companion Sandbox',
    executionIntro:
      'Try it: dock the panel left or right, hold Alt (or use the Peek toggle) to see through it, filter the unified inbox, and open a card to inspect the synthetic patient record.',
    executionNotes: [
      { title: 'Dock to the quiet edge', body: 'The panel snaps to whichever side of the dispensing screen a workstation uses least, so active Rx entry fields stay clear.' },
      { title: 'Peek over toggle-off', body: 'Hiding the panel loses context. Dropping it to 25% opacity keeps position and state while revealing the screen beneath.' },
      { title: 'One card, many channels', body: 'Fax, voicemail, and PA events share one card model keyed to the Rx, so filters change the view, not the data.' },
    ],
    outcomes: [
      { title: 'One place to look', body: 'Every signal about a prescription’s authorization sits on a single card next to the work it affects.' },
      { title: 'Delays become visible', body: 'Stage timers turn “we forgot” into a surfaced card before the patient arrives for pickup.' },
      { title: 'Low-disruption adoption', body: 'A companion panel layers over existing software instead of asking a pharmacy to replace its dispensing system.' },
    ],
    tradeoffs: [
      { title: 'Companion vs. integration', body: 'A side panel ships without vendor API access, but relies on matching rules that must be tuned per pharmacy.' },
      { title: 'Density vs. calm', body: 'Cards show only stage + next action by default; full fax and voicemail detail stays one click away.' },
    ],
    nextSteps: [
      'Moderated usability sessions with technicians during peak hours',
      'Explore read-only integration with e-fax and payer status APIs',
      'Keyboard-first navigation for the entire panel',
    ],
    next: 'pharmacy-automation',
  },

  'pharmacy-automation': {
    slug: 'pharmacy-automation',
    index: '02',
    title: 'Pharmacy Delivery & Supply Chain AI Automation',
    subtitle: 'Intake pipeline & operator exception dashboard',
    label: 'Live Production Workflow & Internal Tool',
    tag: 'HEALTHCARE OPS · AI WORKFLOW · LIVE PRODUCTION',
    summary:
      'End-to-end automated data pipeline and operator monitoring dashboard streamlining patient deliveries and medical supply ordering across a multi-location pharmacy.',
    bullets: [
      'Automated extraction of patient delivery records from PDF intake into shipping label workflows',
      'Designed an operator exception dashboard flagging missing Rx fields, address errors, and reorder thresholds',
      'Eliminated repetitive manual data entry across daily fulfillment and supply ordering cycles',
      'Role: UI/UX Designer & Product Engineer · n8n, JavaScript, PrimeRx/Nimble/Falcon, Web UI',
    ],
    lede:
      'Every day, delivery manifests arrived as PDFs and staff re-typed each patient, address, and Rx into shipping and tracking sheets, while supply levels were tracked by eye. I designed and built an n8n pipeline that extracts, validates, and routes those records, plus the operator dashboard where people only handle the exceptions.',
    meta: [
      { k: 'Role', v: 'UI/UX Designer & Product Engineer' },
      { k: 'Type', v: 'Live Production Workflow & Internal Tool' },
      { k: 'Stack', v: 'n8n · JavaScript · PrimeRx · Nimble · Falcon · Web UI' },
      { k: 'Scope', v: 'Multi-location pharmacy (4 sites)' },
    ],
    metrics: [
      { value: '4 Sites', label: 'Locations served by one pipeline' },
      { value: '3 Systems', label: 'Nimble → n8n → Sheets / Falcon' },
      { value: 'Exceptions', label: 'Humans review flags, not every row' },
      { value: 'Daily', label: 'Fulfillment & supply cycles automated' },
    ],
    problems: [
      {
        kind: 'Cognitive Load',
        title: 'Re-typing the same record three times',
        body: 'Patient, address, and Rx details were copied by hand from a PDF into a tracking sheet and again into the shipping tool, every single delivery.',
      },
      {
        kind: 'System Fragmentation',
        title: 'Delivery, shipping, and supply in separate silos',
        body: 'Nimble, Falcon, and inventory counts didn’t talk to each other, so a stock-out was usually discovered when an order couldn’t be filled.',
      },
      {
        kind: 'Compliance / Error Risk',
        title: 'Typos become missed deliveries',
        body: 'A transposed ZIP code or missing Rx field meant a returned package, a delayed medication, and PHI travelling further than it needed to.',
      },
    ],
    legacy: [
      { title: 'PDF manifest arrives', detail: 'Delivery records exported per location', pain: 'Unstructured input' },
      { title: 'Manual transcription', detail: 'Staff re-key each row into a tracking sheet', pain: 'Repetitive entry' },
      { title: 'Re-key into shipping', detail: 'Same data typed again to create labels', pain: 'Typos compound' },
      { title: 'Eyeball supply levels', detail: 'Reorders triggered by memory or shortage', pain: 'Reactive stock-outs' },
      { title: 'Errors found at the door', detail: 'Bad addresses surface as returned packages', pain: 'Delayed therapy' },
    ],
    redesigned: [
      { title: 'Nimble PDF intake', detail: 'Manifests captured automatically per location' },
      { title: 'n8n extraction', detail: 'Fields parsed with a confidence score per value' },
      { title: 'Validation engine', detail: 'Address normalization, required Rx fields, duplicates' },
      { title: 'Route by confidence', detail: 'Clean rows → Sheets + Falcon labels; low-confidence → queue' },
      { title: 'Operator dashboard', detail: 'Humans verify exceptions and supply reorder alerts' },
    ],
    above: [
      'Pipeline health strip with counts per stage',
      'Exception queue sorted by severity and delivery cutoff',
      'Field-level inspector highlighting exactly what failed',
      'Supply alerts comparing on-hand counts to reorder points',
    ],
    below: [
      'Per-field extraction confidence with a human-review threshold',
      'Address normalization + ZIP/city cross-checks before label creation',
      'Required-field rules (Rx #, patient ID, signature flag) per delivery type',
      'PHI kept to minimum necessary fields in shipping payloads',
    ],
    executionTitle: 'Pipeline & Exception Queue Explorer',
    executionIntro:
      'Follow records from PDF intake through validation. Click any row in the queue to see which fields were flagged and why, then approve or return it. Switch tabs to see supply reorder alerts.',
    executionNotes: [
      { title: 'Confidence, not certainty', body: 'Each extracted field carries a score. Anything under the threshold is routed to a person, never auto-shipped.' },
      { title: 'Explain the flag', body: 'The inspector names the rule that fired and the exact value, so review takes seconds instead of a re-read of the PDF.' },
      { title: 'Same queue, two jobs', body: 'Delivery exceptions and supply alerts share one dashboard pattern so operators learn a single workflow.' },
    ],
    outcomes: [
      { title: 'Manual entry removed', body: 'Validated records move from PDF intake to tracking sheets and shipping labels without being re-typed.' },
      { title: 'Attention where it matters', body: 'Operators review a short exception queue instead of every row of every manifest.' },
      { title: 'Proactive reordering', body: 'Supply items surface before they hit zero, based on reorder thresholds rather than memory.' },
    ],
    tradeoffs: [
      { title: 'Low-code orchestration', body: 'n8n made the pipeline fast to iterate and readable by non-engineers, at the cost of custom JavaScript nodes for edge cases.' },
      { title: 'Conservative thresholds', body: 'The confidence bar was set high on purpose: a few more human reviews is cheaper than one mis-shipped medication.' },
    ],
    nextSteps: [
      'Per-location trend reporting on exception types',
      'Automatic vendor PO drafts from supply alerts',
      'Role-based views for drivers vs. pharmacy operators',
    ],
    next: 'enlighten-me',
  },

  'enlighten-me': {
    slug: 'enlighten-me',
    index: '03',
    title: 'Enlighten Me',
    subtitle: 'Guided Mental Health & Care Navigation Web App',
    label: 'Product Concept & Interactive Prototype',
    tag: 'DIGITAL HEALTH · PATIENT EXPERIENCE · PRODUCT CONCEPT & PROTOTYPE',
    summary:
      'Accessible, low-friction web platform helping patients navigate mental health screening, provider matching, and daily symptom check-ins without clinical overwhelm.',
    bullets: [
      'Simplified multi-step mental health intake into a calm, self-paced progressive disclosure flow',
      'Designed WCAG 2.1 AA mood tracking and care-plan dashboards for high emotional clarity',
      'Validated information architecture to reduce drop-off during first-time care discovery',
      'Role: Lead UX/UI Designer · User Research, Design System, Interactive Prototyping',
    ],
    lede:
      'People looking for mental health care often meet a long clinical questionnaire before they meet a human. Enlighten Me reframes intake as a short, self-paced conversation, then turns daily check-ins into a care plan they can actually read.',
    meta: [
      { k: 'Role', v: 'Lead UX/UI Designer' },
      { k: 'Type', v: 'Product Concept & Interactive Prototype' },
      { k: 'Methods', v: 'User Research · Design System · Prototyping' },
      { k: 'Standard', v: 'WCAG 2.1 AA' },
    ],
    metrics: [
      { value: '3 Steps', label: 'Intake → check-in → care plan' },
      { value: 'WCAG AA', label: 'Contrast, focus, and labels throughout' },
      { value: 'Skippable', label: 'Every question can be deferred' },
      { value: '1 Screen', label: 'Care plan summary, no jargon' },
    ],
    problems: [
      {
        kind: 'Cognitive Load',
        title: 'Forty questions before any help',
        body: 'Standard intake front-loads screening instruments. For someone already struggling, a wall of clinical questions reads as a reason to close the tab.',
      },
      {
        kind: 'System Fragmentation',
        title: 'Screening, matching, and tracking are separate apps',
        body: 'Patients repeat their story to a screener, a directory, and a tracking app, and none of them share what was learned.',
      },
      {
        kind: 'Compliance / Error Risk',
        title: 'Missing the moment that matters',
        body: 'Overwhelming flows cause drop-off precisely among people who need care most, and crisis resources are often buried in a footer.',
      },
    ],
    legacy: [
      { title: 'Long screening form', detail: 'All questions on one scrolling page', pain: 'Early drop-off' },
      { title: 'Clinical scoring', detail: 'Results shown as numbers and codes', pain: 'Anxiety-inducing' },
      { title: 'Generic directory', detail: 'Filter hundreds of providers manually', pain: 'Decision fatigue' },
      { title: 'Separate mood app', detail: 'Check-ins disconnected from care', pain: 'Data goes nowhere' },
      { title: 'Crisis info in footer', detail: 'Hard to find when needed', pain: 'Safety gap' },
    ],
    redesigned: [
      { title: 'One question at a time', detail: 'Plain language, every step skippable' },
      { title: 'Preferences, not scores', detail: 'Format, timing, and focus areas the patient chooses' },
      { title: 'Matched shortlist', detail: 'A few explained matches instead of a directory' },
      { title: 'Gentle daily check-in', detail: 'One slider and an optional note' },
      { title: 'Readable care plan', detail: 'Next session, small actions, and support always visible' },
    ],
    above: [
      'One calm question per screen with visible progress',
      'A five-point mood slider with words, not just numbers',
      'A care-plan card that explains why a provider was matched',
      '988 crisis support visible on every step',
    ],
    below: [
      'Progressive disclosure that defers formal screening until rapport exists',
      'Accessible range input with aria-valuetext and full keyboard support',
      'Matching rules on modality, availability, and focus areas',
      'Consent-gated sharing of check-in trends with a provider',
    ],
    executionTitle: 'Progressive Triage & Check-In Demo',
    executionIntro:
      'Walk through the three steps a first-time patient sees: choose what brings you here, log a check-in, and read the matched care-plan summary. Every control works with a keyboard.',
    executionNotes: [
      { title: 'Defer, don’t demand', body: 'Nothing is required to continue. Skipped answers are simply asked again later, in context.' },
      { title: 'Words beside numbers', body: 'The slider announces “Okay” or “Struggling” to screen readers, not just “3 of 5”.' },
      { title: 'Explain the match', body: 'Each matched provider lists the reasons, so the choice feels like the patient’s, not the algorithm’s.' },
    ],
    outcomes: [
      { title: 'Shorter path to a person', body: 'Intake asks only what is needed to suggest a first match; deeper screening happens with a clinician.' },
      { title: 'Clearer information architecture', body: 'The three-step IA was validated to reduce drop-off during first-time care discovery, with screening deferred until after a first match.' },
      { title: 'Accessible by default', body: 'Tokens, focus states, and components were built against WCAG 2.1 AA from the first frame.' },
    ],
    tradeoffs: [
      { title: 'Less data up front', body: 'Deferring screening means the first match is coarser; the plan sharpens after the first session.' },
      { title: 'Warmth vs. clinical clarity', body: 'Language stays plain and kind, while clinical terms remain available in an expandable detail view.' },
    ],
    nextSteps: [
      'Test check-in cadence options with returning users',
      'Provider-side view of consented check-in trends',
      'Localized content for Spanish-speaking patients',
    ],
    next: 'authcare',
  },
}

export const CASE_ORDER: Slug[] = ['authcare', 'pharmacy-automation', 'enlighten-me']
