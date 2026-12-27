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
  /** Shown near the top of the case study. `to` is the id of the part of the page that explains it. */
  decisions: { title: string; body: string; to: string }[]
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
}

export const CASES: Record<Slug, CaseStudy> = {
  authcare: {
    slug: 'authcare',
    index: '01',
    title: 'AuthCare',
    teaser: 'Shows hospital staff what an insurer still needs before it will approve a treatment, and which patient to help first.',
    highlights: ['Prior authorization', 'Working React app', 'Live demo'],
    card: {
      role: 'Product Designer & UX Engineer',
      domain: 'Hospital prior authorization',
      brief: 'Shows hospital staff what an insurer still needs, and which patient to help first.',
      build: ['Product brief', '11 options', 'Live React app'],
      stack: ['React', 'Tailwind', 'Agentic AI', 'Playwright'],
      metrics: [
        { value: '4 → 1', label: 'Places to check' },
        { value: 'Once', label: 'Provider is asked' },
        { value: '107', label: 'Automated tests' },
      ],
    },
    subtitle: 'Prior Authorization Workspace for Hospitals',
    label: 'Product Concept & Interactive Prototype',
    tag: 'CLINICAL WORKFLOW · B2B WEB APP · PRODUCT CONCEPT & PROTOTYPE',
    summary:
      'A working web app that brings faxes, patient records and insurer rules together, so hospital staff can see what a prior authorization is missing and fix it.',
    bullets: [
      'Checks each insurer rule against the chart and faxes, and links every match to its source',
      'Sorts patients by urgency and gives each one a next step',
      'Covers the whole path: missing records, provider signature, decision, appeal and renewal',
      'Role: Product Designer & UX Engineer · React, Tailwind CSS, Playwright',
    ],
    lede:
      'A working app for the hospital staff who chase insurance approvals. It shows what each request is missing, where the proof is, and which patient to help first.',
    decisions: [
      { title: 'Keep the clinical terms', body: 'I tried everyday words, then changed them back. Specialists already know “payer criteria”, and the simpler version was vaguer.', to: 'decision-words' },
      { title: 'Color says how urgent', body: 'Each level of work has one color, always with words beside it. Red means an insurer needs an answer today.', to: 'decision-color' },
      { title: 'A denial starts the next task', body: 'It names the rule the insurer turned down, the reason, and the last day to appeal.', to: 'decision-denial' },
    ],
    meta: [
      { k: 'Role', v: 'Product Designer & UX Engineer' },
      { k: 'Type', v: 'Product Concept & Interactive Prototype' },
      { k: 'Stack', v: 'React · Tailwind CSS · Playwright' },
      { k: 'Process', v: 'Agentic AI workflow, human-in-the-loop design' },
      { k: 'Users', v: 'Prior authorization specialists & ordering providers' },
    ],
    metrics: [
      { value: '4 → 1', label: 'Rules, chart, refills & faxes in one place' },
      { value: 'Once', label: 'Provider asked, when the rest is ready' },
      { value: '15 Requests', label: 'Sample cases, from draft to appeal' },
      { value: '107 Tests', label: 'Run against the rules and screens' },
    ],
    problems: [],
    legacy: [
      { title: 'Read the rules', detail: 'Find what this insurer wants for this drug' },
      { title: 'Search the chart', detail: 'Look for the diagnosis, results and refills', pain: 'Easy to miss' },
      { title: 'Chase the lab', detail: 'Call or fax, then watch for the reply', pain: 'Silent wait' },
      { title: 'Ask the doctor', detail: 'And ask again if something else is missing', pain: 'Asked twice' },
      { title: 'Submit and wait', detail: 'Remember to check on the decision', pain: 'Late decisions' },
    ],
    redesigned: [
      { title: 'Open the patient', detail: 'The most urgent one is at the top' },
      { title: 'See the gap', detail: 'Each rule is matched to its proof' },
      { title: 'Request it', detail: 'The reply opens beside the rule it answers' },
      { title: 'One signature', detail: 'The doctor gets a finished request' },
      { title: 'Submit', detail: 'Late decisions become a task to call' },
    ],
    above: [],
    below: [],
    executionTitle: '',
    executionIntro: '',
    executionNotes: [],
    outcomes: [
      { title: 'A complete path, not one screen', body: 'The demo runs from a missing lab to an approval, or through a denial, an appeal and the final answer. Medications, scans, an infusion and a surgery all work.' },
      { title: 'The next step is always named', body: 'Every open request says what to do now: submit, call the insurer, remind the provider, or appeal by a date.' },
      { title: 'Refining beat restarting', body: 'The full redesign is the version I threw out. The final app still has the three areas it started with. What changed is what you see first.' },
    ],
    tradeoffs: [
      { title: 'Depth over real connections', body: 'I spent the time on the workflow. Faxes, scanning and insurer replies are simulated, so connecting to real systems is still ahead.' },
      { title: 'Its own app, not an add-on', body: 'The first version wrapped around a team’s existing software. A full workspace tells a clearer story, but a hospital would have to adopt one more tool.' },
      { title: 'Sample rules', body: 'Most of the insurer criteria are invented for the demo. Real ones differ by plan and change often, so they’d need a source that stays current.' },
    ],
    nextSteps: [
      'Watch prior authorization specialists use it. No one in that job has tested it yet',
      'Measure how long it takes to find what’s missing, with and without AuthCare',
      'Connect one real fax inbox or insurer system',
    ],
    disclaimer: 'Product concept. Every patient, insurer and document is made up.',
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
        { value: '~12 min', label: 'Down from 60–90' },
        { value: '~7 min', label: 'Of that hands-on' },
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
      'Cuts a daily batch of 60 deliveries from 60–90 minutes to about 12, with one person making the slips instead of two',
      'Role: UI/UX Designer & Product Engineer · n8n, JavaScript, Google Sheets',
    ],
    lede:
      'At each of this pharmacy’s four locations, two people copied addresses from receipts into the website of a courier, a delivery company like FedEx, one order at a time. I built an automation that reads the receipts for them, using n8n, a tool that connects apps and runs steps automatically. Now one person at each location prints the slips and bags the orders, and the rest of the team can get on with running the pharmacy.',
    decisions: [
      { title: 'Code reads receipts, not AI', body: 'No patient data goes to an AI model. The trade-off is that I update the code if the receipt layout changes.', to: 'decisions' },
      { title: 'One copy for each location', body: 'Every location keeps its own logins. The trade-off is that I make each change four times.', to: 'decision-copies' },
      { title: 'Ask the couriers first', body: 'They make the labels, so I built around the spreadsheet format they already accept.', to: 'decision-couriers' },
    ],
    meta: [
      { k: 'Role', v: 'UI/UX Designer & Product Engineer' },
      { k: 'Type', v: 'Live Production Workflow & Internal Tool' },
      { k: 'Stack', v: 'n8n · JavaScript · Python (Flask) · Google Sheets, Drive & Gmail' },
      { k: 'Works with', v: 'Nimble (pharmacy orders), Falcon (courier), Stamps (UPS labels)' },
      { k: 'Locations', v: 'Germantown, Baltimore, Annapolis, Columbia' },
    ],
    metrics: [
      { value: '2 → 1', label: 'People making slips, per location' },
      { value: '~12 min', label: 'For 60 deliveries, down from 60–90' },
      { value: '60–100', label: 'Deliveries a day, per location' },
      { value: '4 Locations', label: 'Each with its own logins' },
    ],
    problems: [
      {
        kind: 'Cognitive Load',
        label: 'Staff time',
        title: 'Slips took 60 to 90 minutes a day',
        body: 'That was for a batch of 60 deliveries, and each location sends out 60 to 100 a day. Typing the slips kept two people at two computers.',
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
      { title: 'Type the details', detail: '60 to 90 minutes a day for 60 deliveries', pain: 'Typing mistakes' },
      { title: 'Print the slip', detail: 'Then start again with the next receipt', pain: 'Two people busy' },
      { title: 'Find and bag', detail: 'Match each slip to its medication', pain: 'Last-minute rush' },
    ],
    redesigned: [
      { title: 'Save the receipt', detail: 'Click a button and choose courier or UPS' },
      { title: 'Press Run', detail: 'One click handles every saved receipt' },
      { title: 'The code reads them', detail: 'It fills in the courier’s spreadsheet' },
      { title: 'Slips come back', detail: 'About 12 minutes in all for 60 deliveries' },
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
      { title: 'From 60–90 minutes to about 12', body: 'That is for a daily batch of 60 deliveries. Only about 7 of those minutes are hands-on: saving the PDFs, running the automation and clicking print. The slips are ready before the courier arrives.' },
      { title: 'No more retyping', body: 'Names, addresses and prescription numbers go straight from the receipt to the courier’s spreadsheet, so nobody has to copy them by hand.' },
    ],
    tradeoffs: [
      { title: 'Code instead of AI', body: 'Code follows the same rules every time, and patient data stays out of AI models. The downside is that if the receipt layout changes, I have to update the code.' },
      { title: 'Four copies instead of one', body: 'Each location’s logins stay separate. The downside is that I have to make every change four times.' },
    ],
    nextSteps: [],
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
    decisions: [
      { title: 'A buddy you shape yourself', body: 'No single chatbot personality fits everyone. A real version would limit how far the traits can go, so the buddy stays supportive.', to: 'solution' },
      { title: 'A new look after testing', body: 'Round one surfaced tone and layout issues, so I replaced the black and cyan style and added a Community page.', to: 'process' },
      { title: 'Emergency in every chat', body: 'The first prototype only had the button. For this case study I designed what happens after someone taps it.', to: 'safety' },
    ],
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
  },
}

export const CASE_ORDER: Slug[] = ['authcare', 'pharmacy-automation', 'enlighten-me']

/** The class that gives a card or panel its case study's color. The site's own pages stay blue. */
export const CASE_ACCENT: Record<Slug, string> = {
  authcare: 'accent-authcare',
  'pharmacy-automation': 'accent-automation',
  'enlighten-me': 'accent-enlighten',
}

/** The same for any page, by its address. */
export const pageAccent = (pathname: string) => CASE_ACCENT[pathname.split('/')[2] as Slug] ?? 'accent-site'
