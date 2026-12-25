/* Copied from src/theme.js in the AuthCare repository. */
export type Level = 'bad' | 'info' | 'gap' | 'plain' | 'ok'
export type TintName = 'patients' | 'faxes' | 'auth'

const BASE = {
  panel: '#FFFFFF',
  sub: '#F8F7F1',
  border: '#E0DDCF',
  strong: '#B5B3A6',
  text: '#282A2E',
  text2: '#54585F',
  accent: '#154665',
  bad: '#A81E1E',
  info: '#154665',
  gap: '#8F3F0A',
  plain: '#54585F',
  ok: '#17695A',
  /** Dots and bars. Text uses the darker shade of the same hue above. */
  edge: { bad: '#C62828', info: '#154665', gap: '#E0701F', plain: '#8A8F96', ok: '#23967F' } as Record<Level, string>,
}
export type Tint = typeof BASE

export const TINTS: Record<TintName, Tint> = {
  patients: BASE,
  faxes: { ...BASE, panel: '#E3EDF4', sub: '#D6E4ED', border: '#BFD2DE', strong: '#8FAABA', text2: '#46525C', plain: '#46525C' },
  auth: { ...BASE, panel: '#E4F2ED', sub: '#D6EAE3', border: '#B9D6CB', strong: '#86AC9E', text2: '#46544F', plain: '#46544F', ok: '#12594C' },
}
