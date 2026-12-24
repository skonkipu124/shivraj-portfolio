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
  /**
   * Shown on the home page card. `domain` and `brief` say who it is for and what it does (the brief
   * replaces the teaser on phones), `build` is how it is put together, `metrics` are three outcomes.
   */
  card: {
    role: string
    domain: string
    brief: string
    build: string[]
    stack: string[]
    metrics: { value: string; label: string }[]
  }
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
      domain: 'Retail pharmacy',
      brief: 'Puts the faxes, voicemails and prior auths for each prescription in one panel.',
      build: ['Fax, voicemail, PA', 'One card per Rx', 'React panel'],
      stack: ['Figma', 'React', 'TypeScript', 'Tailwind'],
      metrics: [
        { value: '4 → 1', label: 'Places to check' },
        { value: 'Flagged', label: 'Stalled prior auths' },
        { value: 'Matched', label: 'Faxes to each Rx' },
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
    title: 'Pharmacy Delivery Automation',
    teaser: 'Reads each order receipt and gets the delivery slip ready, so staff at four pharmacies no longer type every address by hand.',
    highlights: ['n8n workflows', 'AI-assisted build', '4 locations'],
    card: {
      role: 'UI/UX Designer & Product Engineer',
      domain: 'Pharmacy operations',
      brief: 'Reads order receipts, so staff at four pharmacies don’t type delivery slips by hand.',
      build: ['PDF receipts', 'n8n + JavaScript', 'Courier sheet'],
      stack: ['n8n', 'JavaScript', 'Python (Flask)', 'Google Sheets'],
      metrics: [
        { value: '1.5–3 hrs', label: 'Saved a day (est.)' },
        { value: '5 min', label: 'Per 100 receipts' },
        { value: '2 → 1', label: 'People per site' },
      ],
    },
    subtitle: 'Delivery slips without the typing',
    label: 'Live Production Workflow & Internal Tool',
    tag: 'HEALTHCARE OPS · WORKFLOW AUTOMATION · LIVE PRODUCTION',
    summary:
      'An automation, built in n8n, that reads pharmacy order receipts, gets the delivery slips made, and marks the deliveries complete. It runs at four pharmacy locations.',
    bullets: [
      'Reads the patient’s name, address and prescription number from each PDF receipt, so nobody has to type them',
      'Built with help from AI on made-up orders, then switched to plain JavaScript before using real ones',
      'Saves about 1.5 to 3 hours of typing a day at each location (estimate), with one person making the slips instead of two',
      'Role: UI/UX Designer & Product Engineer · n8n, JavaScript, Google Sheets',
    ],
    lede:
      'At each of this pharmacy’s four locations, two people copied addresses from receipts into the website of a courier, a delivery company like FedEx, one order at a time. I built an automation that reads the receipts for them, using n8n, a tool that connects apps and runs steps automatically. Now one person at each location prints the slips and bags the orders, and the rest of the team can get on with running the pharmacy.',
    meta: [
      { k: 'Role', v: 'UI/UX Designer & Product Engineer' },
      { k: 'Type', v: 'Live Production Workflow & Internal Tool' },
      { k: 'Stack', v: 'n8n · JavaScript · Python (Flask) · Google Sheets, Drive & Gmail' },
      { k: 'Works with', v: 'Nimble (pharmacy orders), Falcon (courier), Stamps (UPS labels)' },
      { k: 'Locations', v: 'Germantown, Baltimore, Annapolis, Columbia' },
    ],
    metrics: [
      { value: '2 → 1', label: 'People making slips, per location' },
      { value: '1.5–3 hrs', label: 'Typing saved a day, per location (estimate)' },
      { value: '60–100', label: 'Deliveries a day, per location' },
      { value: '4 Locations', label: 'Each with its own logins' },
    ],
    problems: [
      {
        kind: 'Cognitive Load',
        label: 'Staff time',
        title: 'Each slip took up to 2 minutes',
        body: 'Each location sends out 60 to 100 deliveries a day. Typing the slips kept two people at two computers.',
      },
      {
        kind: 'Compliance / Error Risk',
        label: 'Accuracy',
        title: 'Typing led to mistakes',
        body: 'Patients gave the right address, but it was sometimes typed wrong. The same happened with prescription numbers.',
      },
      {
        kind: 'System Fragmentation',
        label: 'Afternoon rush',
        title: 'Everything piled up at 3 p.m.',
        body: 'The courier comes around 3 or 4 p.m. Staff were still typing, printing and bagging when they arrived, and rushing led to more mistakes.',
      },
    ],
    legacy: [
      { title: 'Print the receipt', detail: 'Download each one from the order system' },
      { title: 'Open the courier’s site', detail: 'Each courier has its own website' },
      { title: 'Type the details', detail: 'About 1.5 to 2 minutes for each slip', pain: 'Typing mistakes' },
      { title: 'Print the slip', detail: 'Then start again with the next receipt', pain: 'Two people busy' },
      { title: 'Find and bag', detail: 'Match each slip to its medication', pain: 'Last-minute rush' },
    ],
    redesigned: [
      { title: 'Save the receipt', detail: 'Click a button and choose courier or UPS' },
      { title: 'Press Run', detail: 'One click handles every saved receipt' },
      { title: 'The code reads them', detail: 'It fills in the courier’s spreadsheet' },
      { title: 'Slips come back', detail: 'About 5 minutes for 100 receipts' },
      { title: 'Find and bag', detail: 'The same person packs the orders' },
    ],
    above: [],
    below: [],
    executionTitle: '',
    executionIntro: '',
    executionNotes: [
      { title: 'When a receipt can’t be read', body: 'It goes into a “not processed” folder. Staff also check that the number of slips matches the number of receipts, so they can tell if one is missing.' },
      { title: 'I asked the couriers first', body: 'They make the labels, so I needed to know what they could accept. They sent me their spreadsheet format, and the automation fills it in.' },
      { title: 'The same order isn’t sent twice', body: 'The automation keeps a list of order numbers it has already handled and skips them the next time it runs.' },
    ],
    outcomes: [
      { title: 'One person instead of two', body: 'Making slips used to take eight people across the four locations. Now it takes four. The same person also bags the orders, so everyone else can do other work the pharmacy needs.' },
      { title: 'About 1.5 to 3 hours saved a day', body: 'This is my estimate for each location: 60 to 100 slips a day, at 1.5 to 2 minutes each by hand. Now 100 receipts take about 5 minutes, and the slips are ready before the courier arrives.' },
      { title: 'No more retyping', body: 'Names, addresses and prescription numbers go straight from the receipt to the courier’s spreadsheet, so nobody has to copy them by hand.' },
    ],
    tradeoffs: [
      { title: 'Code instead of AI', body: 'Code follows the same rules every time, and patient data stays out of AI models. The downside is that if the receipt layout changes, I have to update the code.' },
      { title: 'Four copies instead of one', body: 'Each location’s logins stay separate. The downside is that I have to make every change four times.' },
    ],
    nextSteps: [],
    next: 'enlighten-me',
  },

  'enlighten-me': {
    slug: 'enlighten-me',
    index: '03',
    title: 'EnlightenME',
    teaser: 'For young adults who find counseling hard to reach: an AI buddy to talk to, plus mentors, peers and emergency help.',
    highlights: ['AI companion', 'Figma prototype', '11 interviews'],
    card: {
      role: 'Lead UX/UI Designer (solo, end to end)',
      domain: 'Mental health',
      brief: 'Young adults talk to an AI buddy and can reach mentors or emergency help.',
      build: ['11 interviews', 'Figma prototype', 'React screen'],
      stack: ['Figma', 'React', 'Illustrator', 'After Effects'],
      metrics: [
        { value: '1 Tap', label: 'Chat to urgent help' },
        { value: 'Clearer', label: 'In 2nd user test' },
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
