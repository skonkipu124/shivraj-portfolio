import type { Slug } from './cases'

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
  'enlighten-me': [],
}
