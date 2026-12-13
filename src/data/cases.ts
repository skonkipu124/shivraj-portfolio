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
  /** One-line pitch and three short tags for the home page card. */
  teaser: string
  highlights: string[]
  /** Role, stack and three headline numbers shown on the home page card. */
  card: { role: string; stack: string[]; metrics: { value: string; label: string }[] }
  bullets: string[]
  lede: string
  meta: { k: string; v: string }[]
  metrics: { value: string; label: string }[]
  problems: { kind: 'Cognitive Load' | 'System Fragmentation' | 'Compliance / Error Risk'; label?: string; title: string; body: string }[]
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
  /** Overrides the default HIPAA notice at the top of the case study. */
  disclaimer?: string
  /** Optional link to the original design prototype (e.g. Figma). */
  prototypeUrl?: string
  next: Slug
}

export const CASES: Record<Slug, CaseStudy> = {
  authcare: {
    slug: 'authcare',
    index: '01',
    title: 'Authcare',
    teaser: 'One docked panel that replaces juggling fax, voicemail, and prior-auth inboxes inside retail pharmacy software.',
    highlights: ['Prior authorization', 'Clinical intake', 'Interactive sandbox'],
    card: {
      role: 'Product Engineer & UX Designer',
      stack: ['Figma', 'React', 'TypeScript', 'Tailwind'],
      metrics: [
        { value: '4 → 1', label: 'Intake channels unified' },
        { value: '5 Stages', label: 'Visible PA lifecycle' },
        { value: '2 Roles', label: 'Techs & pharmacists' },
      ],
    },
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
    teaser: 'Automated intake pipeline and exception dashboard for patient deliveries and supply orders across a multi-location pharmacy.',
    highlights: ['AI data pipeline', 'Exception dashboard', 'Multi-location'],
    card: {
      role: 'UI/UX Designer & Product Engineer',
      stack: ['n8n', 'JavaScript', 'PrimeRx', 'Web UI'],
      metrics: [
        { value: '4 Sites', label: 'Served by one pipeline' },
        { value: '3 Systems', label: 'Integrated end to end' },
        { value: 'Daily', label: 'Fulfillment cycles automated' },
      ],
    },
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
    title: 'EnlightenME',
    teaser: 'A web platform where young adults build an AI buddy, talk things through, and reach real people when it matters.',
    highlights: ['AI companion', 'Figma prototype', '11 interviews'],
    card: {
      role: 'Lead UX/UI Designer (solo, end to end)',
      stack: ['Figma', 'Illustrator', 'After Effects'],
      metrics: [
        { value: '11', label: 'User interviews' },
        { value: '2 Rounds', label: 'Usability testing' },
        { value: '4 Weeks', label: 'Research to hi-fi' },
      ],
    },
    subtitle: 'AI Companion Web Platform for Mental & Emotional Wellbeing',
    label: 'Product Concept & Interactive Prototype',
    tag: 'DIGITAL HEALTH · AI COMPANION · PRODUCT CONCEPT & PROTOTYPE',
    summary:
      'Concept web platform where young adults build a personal AI buddy, talk through what they are carrying, and reach real mentors and peers when a conversation needs a human.',
    bullets: [
      'Led the project end to end, from 11 interviews (8 peers, 3 teachers) and competitive analysis to a high-fidelity Figma prototype in 4 weeks',
      'Designed a customizable AI buddy: choose an avatar, tune its personality traits, and give it a name',
      'Designed the companion chat with saved conversation history and an always-visible Emergency option',
      'Role: Lead UX/UI Designer · Figma, Illustrator, Photoshop, After Effects',
    ],
    lede:
      'EnlightenME is a concept web platform for mental and emotional wellbeing. Instead of a clinical intake, people meet an AI buddy they design themselves, talk to it in a private chat, and can step into a community of mentors and peers when they want human support. I led it from research through high-fidelity prototyping, designing for trust, comfort, and a clear path to help.',
    meta: [
      { k: 'Role', v: 'Lead UX/UI Designer (solo, end to end)' },
      { k: 'Context', v: 'UX/UI curriculum · Touro University · 2023' },
      { k: 'Duration', v: '4 weeks' },
      { k: 'Tools', v: 'Figma · Illustrator · Photoshop · After Effects' },
    ],
    metrics: [
      { value: '4 Weeks', label: 'Research to high-fidelity prototype' },
      { value: '2 Rounds', label: 'Usability testing and iteration' },
      { value: '4 Core Flows', label: 'Home · AI buddy · Chat · Community' },
      { value: '11 Interviews', label: '8 peers · 3 teachers' },
    ],
    problems: [
      {
        kind: 'Cognitive Load',
        label: 'The first step',
        title: 'Asking for help feels like filling out a form',
        body: 'Most competing products open with clinical questionnaires or generic wellness content. For someone who is already struggling, that first step feels heavy and impersonal, so many never take it.',
      },
      {
        kind: 'System Fragmentation',
        label: 'Scattered support',
        title: 'AI chat and human support live in different places',
        body: 'Meditation apps like Calm and Headspace, chatbot apps, counseling services, and peer communities each cover one slice. Nothing lets a person start with a low-pressure conversation and move to a real human when they are ready.',
      },
      {
        kind: 'Compliance / Error Risk',
        label: 'Safety',
        title: 'An AI in a vulnerable moment needs a way out',
        body: 'Some moments are bigger than a conversation: thoughts of suicide or self-harm, or physical warning signs like chest pain. The design had to feel safe enough to open up to, while never leaving someone alone with a bot when the situation turns serious.',
      },
    ],
    legacy: [
      { title: 'Clinical sign-up', detail: 'Intake-style questions before any support', pain: 'Cold first step' },
      { title: 'Generic chatbot', detail: 'Same faceless voice for everyone', pain: 'Hard to trust' },
      { title: 'Conversations vanish', detail: 'No easy way to pick up where you left off', pain: 'Starts from zero' },
      { title: 'No clear escalation', detail: 'Unclear where to go when it gets serious', pain: 'Safety gap' },
      { title: 'Separate community apps', detail: 'Human support lives somewhere else', pain: 'Fragmented help' },
    ],
    redesigned: [
      { title: 'Warm homepage', detail: 'One question and one action: Chat Now' },
      { title: 'Build your AI buddy', detail: 'Pick an avatar, tune traits, give it a name' },
      { title: 'Companion chat', detail: 'Topic-based chat history you can return to' },
      { title: 'Always-visible Emergency', detail: 'One tap from chat to emergency response' },
      { title: 'Mentors & community', detail: 'Book time with mentors, read peer stories' },
    ],
    above: [
      'A homepage that asks one gentle question and offers one action',
      'An avatar picker and trait sliders that let people shape their buddy',
      'A chat where the buddy stays visible beside the conversation',
      'A community page with mentor cards and peer stories',
    ],
    below: [
      'Buddy profile linking avatar, name, and personality traits',
      'Trait values (like Empathy and Love) that set the tone of the buddy’s replies',
      'Conversation history grouped by topic, with dates',
      'Emergency path for crisis or medical warning signs, one tap from every chat',
    ],
    executionTitle: 'EnlightenME Interactive Prototype',
    executionIntro:
      'The original high-fidelity Figma prototype used in usability testing. Click through the homepage, customize your AI buddy, chat with it, and explore the community of mentors and peers.',
    executionNotes: [
      { title: 'A buddy, not a bot', body: 'Everyone has their own likes and dislikes, so no single chatbot personality fits all. Choosing the avatar, name, and temperament makes the buddy feel like theirs, and makes it easier to open up.' },
      { title: 'The buddy stays in the room', body: 'During a chat the buddy’s avatar stays on screen beside the conversation, so it feels like talking to someone rather than typing into a box.' },
      { title: 'Pick up where you left off', body: 'Past chats are saved by topic and date, like “Issue with a bully” or “Medical issue”, so nobody has to retell their story from the start.' },
    ],
    outcomes: [
      { title: 'Clearer, calmer second round', body: 'In the second usability round, users reported improved clarity, smoother navigation, and stronger emotional engagement.' },
      { title: 'One path from AI to humans', body: 'Connecting the AI buddy, an Emergency option, and a mentor community in one product sets EnlightenME apart from standalone chatbots and generic wellness apps.' },
      { title: 'Designing with emotional intelligence', body: 'The project shaped how I approach inclusive UX for people who find traditional counseling hard to reach.' },
    ],
    tradeoffs: [
      { title: 'Personality control vs. safety', body: 'Trait sliders give people real control over their buddy. A production version would cap how far traits can push the tone, so the buddy always stays supportive.' },
      { title: 'Simulated vs. real AI', body: 'The prototype simulates the buddy’s replies. A real model would need safety guardrails, crisis detection, and a tested escalation path before speaking to users.' },
      { title: 'Desktop first vs. mobile', body: 'I designed EnlightenME for desktop only. Young adults are far more likely to reach for their phone in a hard moment, so a mobile-first version is the most important gap to close.' },
      { title: 'Speed vs. depth of research', body: 'A 4-week timeline meant interviewing 8 classmates and 3 teachers rather than running a formal study with the target audience. Two testing rounds helped offset that.' },
    ],
    nextSteps: [
      'Mobile-first version of every flow, starting with chat and Emergency',
      'Structured usability study with young adults from the target communities',
      'Test the new Emergency flow with users and a mental-health professional, and localize crisis lines outside the US',
      'Mentor vetting and moderation rules for community stories',
      'Accessibility audit against WCAG 2.1 AA',
    ],
    disclaimer: 'Concept project with sample content only. Not a clinical or medical service.',
    prototypeUrl:
      'https://www.figma.com/proto/tsGFRnbhxLJ1M3O9zkUXQn/EnlightenME-Final--Copy-?page-id=599%3A890&node-id=599-1460&starting-point-node-id=599%3A1460',
    next: 'authcare',
  },
}

export const CASE_ORDER: Slug[] = ['authcare', 'pharmacy-automation', 'enlighten-me']
