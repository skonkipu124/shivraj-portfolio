import type { Slug } from './cases'
import enHome from '../assets/enlighten-me/01-homepage.webp'
import enBuddy from '../assets/enlighten-me/02-ai-buddy.webp'
import enChat from '../assets/enlighten-me/03-chat.webp'
import enCommunity from '../assets/enlighten-me/04-community.webp'
import pMood from '../assets/enlighten-me/p1-moodboard.webp'
import pFirst from '../assets/enlighten-me/p2-first-iteration.webp'
import pComponents from '../assets/enlighten-me/p3-components.webp'
import pStyles from '../assets/enlighten-me/p4-style-guides.webp'

export interface MediaItem {
  type: 'image' | 'video'
  src: string
  caption: string
}

/**
 * Screens and motion clips from the original design files, shown under each case study's
 * interactive demo. Drop files into src/assets/<slug>/ and import them here.
 */
export const CASE_MEDIA: Partial<Record<Slug, MediaItem[]>> = {
  'enlighten-me': [
    { type: 'image', src: enHome, caption: '01 · Homepage: a calm, welcoming entry point that invites people to start a conversation.' },
    { type: 'image', src: enBuddy, caption: '02 · Customizable AI buddy: pick an avatar, tune its personality traits, and give it a name.' },
    { type: 'image', src: enChat, caption: '03 · Chat window: talk with your AI buddy and get emotionally aware responses, with an always-visible Emergency option.' },
    { type: 'image', src: enCommunity, caption: '04 · Community: find emotional-support mentors and peers, and read community stories.' },
  ],
}

export interface ProcessStep {
  title: string
  body: string
  image: string
  alt: string
  /** Tall images get a narrower frame so they don't dominate the page. */
  tall?: boolean
}

/** How the design evolved, shown between the prototype and the final screens. */
export const CASE_PROCESS: Partial<Record<Slug, ProcessStep[]>> = {
  'enlighten-me': [
    {
      title: 'Mood board',
      body: 'I started by collecting meditation imagery, nature and dusk color palettes, and calm wellness products. The goal was an emotional direction before any layout: quiet, warm, and far from clinical.',
      image: pMood,
      alt: 'Mood board with meditation imagery, four nature color palettes, and wellness app references',
    },
    {
      title: 'First iteration',
      body: 'The first version used a cool cyan-on-charcoal palette, a “How it works” strip, and user reviews. It focused only on the AI buddy, with no community. Round-one usability testing surfaced tone and layout issues that shaped the next version.',
      image: pFirst,
      alt: 'First-iteration EnlightenME homepage in dark charcoal with cyan buttons',
      tall: true,
    },
    {
      title: 'First component set',
      body: 'I built buttons, navigation, step icons, and review cards with default and hover states, so screens stayed consistent while I iterated.',
      image: pComponents,
      alt: 'Component sheet showing typography, colors, logo lockups, buttons, nav, icons, and cards with hover states',
    },
    {
      title: 'Round two: new style and Community',
      body: 'After round one I moved from Style 1 (black, cyan, geometric sans) to Style 2: deep purples and soft orchid pinks pulled from the dusk palettes in the mood board, with serif headings that feel more personal. Round two also added the Community page, giving people a path from the AI to real mentors and peers. Style 2 became the final look.',
      image: pStyles,
      alt: 'Side-by-side style guides: Style 1 in black and cyan, Style 2 in purple and pink with serif headings',
    },
  ],
}
