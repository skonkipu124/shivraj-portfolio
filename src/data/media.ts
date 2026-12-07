import type { Slug } from './cases'
import enHome from '../assets/enlighten-me/01-homepage.webp'
import enBuddy from '../assets/enlighten-me/02-ai-buddy.webp'
import enChat from '../assets/enlighten-me/03-chat.webp'
import enCommunity from '../assets/enlighten-me/04-community.webp'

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
