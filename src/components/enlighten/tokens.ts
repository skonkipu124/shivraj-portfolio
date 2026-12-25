import type { CSSProperties } from 'react'

export type StyleName = 'first' | 'final'

/** The same names in both styles. Final values come from the finished screens, first values from the first style guide. */
export const STYLES = {
  first: { night: '#000000', sheet: '#101A20', accent: '#00CEFF', accentEnd: '#00CEFF', onAccent: '#000000', bubble: '#036B9A', reply: '#B4EFFF', font: '"Inter Variable", sans-serif' },
  final: { night: '#0E1322', sheet: '#161C2E', accent: '#B39FF3', accentEnd: '#D9A1E3', onAccent: '#14101F', bubble: '#4229F0', reply: '#F0F9FF', font: 'Poppins, sans-serif' },
} satisfies Record<StyleName, Record<string, string>>

/** Puts a style's values on an element as CSS variables, for every component inside it. */
export const styleVars = (s: StyleName) => Object.fromEntries(Object.entries(STYLES[s]).map(([k, v]) => [`--en-${k}`, v])) as CSSProperties

export const GRADIENT = 'linear-gradient(90deg, var(--en-accent), var(--en-accentEnd))'
