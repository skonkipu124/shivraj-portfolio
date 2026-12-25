import v01 from '../assets/authcare/v01-first-build.webp'
import v02 from '../assets/authcare/v02-dark-sidebar.webp'
import v03 from '../assets/authcare/v03-one-panel.webp'
import v05 from '../assets/authcare/v05-three-areas.webp'
import v06 from '../assets/authcare/v06-patients-first.webp'
import v07 from '../assets/authcare/v07-one-flow.webp'
import v08 from '../assets/authcare/v08-color-levels.webp'
import v09 from '../assets/authcare/v09-final.webp'
import ideaThreeCards from '../assets/authcare/idea-three-cards.webp'
import colorTeal from '../assets/authcare/color-teal.webp'
import colorLightBlue from '../assets/authcare/color-light-blue.webp'
import colorNavyCream from '../assets/authcare/color-navy-cream.webp'
import colorFinal from '../assets/authcare/color-blue-green-orange.webp'
import panelButton from '../assets/authcare/panel-button.webp'
import panelBar from '../assets/authcare/panel-bar.webp'
import panelStrip from '../assets/authcare/panel-strip.webp'
import stepMissing from '../assets/authcare/step-missing.webp'
import stepCompare from '../assets/authcare/step-compare.webp'
import stepSign from '../assets/authcare/step-sign.webp'
import stepPending from '../assets/authcare/step-pending.webp'
import stepDenied from '../assets/authcare/step-denied.webp'
import stepAppeal from '../assets/authcare/step-appeal.webp'
import phoneMissing from '../assets/authcare/phone-missing.webp'
import phoneCompare from '../assets/authcare/phone-compare.webp'
import phoneSign from '../assets/authcare/phone-sign.webp'
import phonePending from '../assets/authcare/phone-pending.webp'
import phoneDenied from '../assets/authcare/phone-denied.webp'
import phoneAppeal from '../assets/authcare/phone-appeal.webp'

/** The public demo and its source. Every screen on the page was captured from this repository. */
export const AUTHCARE_DEMO = 'https://authcare.vercel.app'
export const AUTHCARE_REPO = 'https://github.com/skonkipu124/authcare'

/** Shared size of the full app screenshots. */
export const SHOT = { width: 1920, height: 1200 }

export interface Stage {
  name: string
  verdict: 'Start' | 'Kept' | 'Final'
  tried: string
  learned: string
  image: string
  alt: string
}

/** The versions that led to the final app, rebuilt from its commit history. Dropped directions are in IDEAS. */
export const STAGES: Stage[] = [
  {
    name: 'First build',
    verdict: 'Start',
    tried: 'Two panels around a stand-in for the software a team already uses: faxes on the left, the request on the right.',
    learned: 'It worked, but everything had the same weight. The one missing lab result sat among badges, codes and filters.',
    image: v01,
    alt: 'First build of AuthCare: a fax list, a patient chart and a request panel side by side, each full of small badges and codes.',
  },
  {
    name: 'Three clear areas',
    verdict: 'Kept',
    tried: 'I brought the winning ideas together: folding side panels, blue for faxes, green for prior authorization, white for the patient.',
    learned: 'The tint says which area you’re in before you read a word, and either side can close.',
    image: v05,
    alt: 'AuthCare with a pale blue Faxes panel, a white patient area and a pale green Prior authorization panel.',
  },
  {
    name: 'Patients first',
    verdict: 'Kept',
    tried: 'I tried a calmer start: a list of patients, with both panels closed to tall strips you can click anywhere.',
    learned: 'The two panels aren’t alike. Faxes belong to the team’s fax machine, so they stay put. A prior authorization belongs to a patient, so it follows whoever is open.',
    image: v06,
    alt: 'AuthCare opening on a simple list of eight patients, with the two side panels closed to narrow strips.',
  },
  {
    name: 'One connected flow',
    verdict: 'Kept',
    tried: 'Sending a request opens its fax. The reply arrives there, and attaching it takes you back to the request.',
    learned: 'The panels had been two separate tools. I also settled on one main user: a hospital’s prior authorization specialist.',
    image: v07,
    alt: 'AuthCare with a lab report open in the Faxes panel and a button to attach it to the prior authorization.',
  },
  {
    name: 'Color for each level',
    verdict: 'Kept',
    tried: 'A color bar marks every patient: red for urgent, blue for ready, orange for needs work, gray for waiting, green for done.',
    learned: 'The colors exposed a bigger problem. Marcus’s answer was due today, but he sat second, below less urgent work.',
    image: v08,
    alt: 'AuthCare patient list with a color bar beside each name. A red urgent patient is second in the list.',
  },
  {
    name: 'Final version',
    verdict: 'Final',
    tried: 'Two tough product reviews turned up 15 issues. I chose to fix all of them, from how patients are sorted to how appeals work.',
    learned: 'Most were about the work, not the look: who signs, what’s late, what happens after a “no”. One fix undid my own request for smaller text.',
    image: v09,
    alt: 'Final AuthCare: patients sorted by urgency in the middle and every open request, in order of priority, on the right.',
  },
]

export interface Idea {
  question: string
  answer: string
  size: { width: number; height: number }
  options: { name: string; note: string; image: string; alt: string; chosen?: boolean }[]
}

/** Directions compared before settling on one. Every image is a working version from the app's branches. */
export const IDEAS: Idea[] = [
  {
    question: 'How should the work be laid out?',
    answer: 'The first build felt overwhelming, so I explored four ways to give it room.',
    size: SHOT,
    options: [
      { name: 'Dark sidebar', note: 'Roomier lists, but it added a fourth column and still felt crowded.', image: v02, alt: 'AuthCare with a dark icon sidebar added on the left, making four columns.' },
      { name: 'One panel at a time', note: 'Much calmer, but the faxes were out of sight. I kept its folded criteria.', image: v03, alt: 'AuthCare with only the chart and the request panel showing. Finished criteria are folded to one line each.' },
      { name: 'Three separate cards', note: 'Clear edges, but all three competed for attention.', image: ideaThreeCards, alt: 'AuthCare with Faxes, Patients and Prior authorization as three white cards with black headers.' },
      { name: 'Folding side panels', note: 'The patient stays in the center, and either side folds away.', image: v05, alt: 'AuthCare with a pale blue Faxes panel, a white patient area and a pale green Prior authorization panel.', chosen: true },
    ],
  },
  {
    question: 'What should color do?',
    answer: 'I put four palettes on the same screen, so color was the only thing changing.',
    size: { width: 1280, height: 800 },
    options: [
      { name: 'Teal', note: 'My starting point: dark teal headers with light blue panels.', image: colorTeal, alt: 'The AuthCare screen with dark teal headers.' },
      { name: 'Light blue', note: 'Brighter and softer, with pink and red for warnings.', image: colorLightBlue, alt: 'The AuthCare screen with mid-blue headers and pink warnings.' },
      { name: 'Navy and cream', note: 'Warmer, with navy headers and coral warnings on a cream page.', image: colorNavyCream, alt: 'The AuthCare screen with navy headers on cream, with coral warnings.' },
      { name: 'Blue, green and orange', note: 'Each color got one job: blue to act, green for done, orange for needs work.', image: colorFinal, alt: 'The AuthCare screen with deep blue headers, green checks and orange warnings.', chosen: true },
    ],
  },
  {
    question: 'How should a panel open and close?',
    answer: 'Folding panels only help if people notice they fold. The way to do it got bigger each time.',
    size: { width: 760, height: 880 },
    options: [
      { name: 'Small arrow button', note: 'Tidy, but easy to miss and a small thing to hit.', image: panelButton, alt: 'The Faxes panel with a small arrow button in its header.' },
      { name: 'Full-height bar', note: 'Easy to click, but a plain bar doesn’t say what it opens.', image: panelBar, alt: 'The Faxes panel with a blue bar and an arrow running down its right edge.' },
      { name: 'Named strip', note: 'The closed panel shows its name and count, and you can click anywhere on it.', image: panelStrip, alt: 'The closed Faxes panel as a tall striped strip with its name written vertically, beside the patient list.', chosen: true },
    ],
  },
]

/** One request from start to finish, in the final app. `phone` is a close-up, since a full screen is too small to read there. */
export const WALKTHROUGH = [
  {
    title: 'See what’s missing',
    body: 'Two of the insurer’s criteria are already met from the chart. The third isn’t: Maya’s last HbA1c, a blood sugar test, is 177 days old and the limit is 90.',
    image: stepMissing,
    phone: { src: phoneMissing, width: 552, height: 549 },
    alt: 'Maya Alvarez’s request showing 2 of 4 criteria met and a button to request a new HbA1c from the lab.',
  },
  {
    title: 'Check the reply against the rule',
    body: 'The lab’s fax opens beside the criterion it answers. The patient list shrinks to names to make room.',
    image: stepCompare,
    phone: { src: phoneCompare, width: 728, height: 550 },
    alt: 'The faxed lab report on the left and the matching criterion on the right, with one Attach button.',
  },
  {
    title: 'Ask the provider once',
    body: 'Dr. Okafor gets one page with the evidence, chooses the clinical reason and signs, or sends it back.',
    image: stepSign,
    phone: { src: phoneSign, width: 740, height: 408 },
    alt: 'The provider view: three criteria with their evidence, a choice of two clinical reasons and a sign button.',
  },
  {
    title: 'Submit and keep track',
    body: 'The request shows when a decision is expected. If that date passes, the next step becomes “Call the payer”.',
    image: stepPending,
    phone: { src: phonePending, width: 552, height: 610 },
    alt: 'The submitted request, with all 4 criteria met and a decision expected on December 15.',
  },
  {
    title: 'If it’s denied, see why',
    body: 'The denial points to the exact criterion the insurer turned down, with the deadline to appeal.',
    image: stepDenied,
    phone: { src: phoneDenied, width: 552, height: 572 },
    alt: 'The denied request. The metformin criterion is marked Not accepted, with the insurer’s reason and an appeal deadline.',
  },
  {
    title: 'Send an appeal that answers it',
    body: 'The letter is drafted around that reason, and the records it cites are already selected.',
    image: stepAppeal,
    phone: { src: phoneAppeal, width: 552, height: 630 },
    alt: 'The appeal workspace, with two records selected to enclose and a drafted letter to the insurer.',
  },
]

/** The same labels in three versions of the app. */
export const WORDING = [
  { first: 'Formulary criteria', plain: 'What the insurer needs', final: 'Payer criteria' },
  { first: 'Clinical rationale & attestation', plain: 'Prescriber’s reason and signature', final: 'Provider attestation' },
  { first: 'Submit PA', plain: 'Submit to insurer', final: 'Submit to payer' },
  { first: 'Intake Triage', plain: 'Faxes', final: 'Faxes' },
]
