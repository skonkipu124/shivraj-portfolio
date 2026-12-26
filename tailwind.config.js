import plugin from 'tailwindcss/plugin'

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  // hover: styles only where there is a real mouse, so they don't stick after a tap on a phone
  future: { hoverOnlyWhenSupported: true },
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: 'rgb(var(--c-canvas) / <alpha-value>)',
        surface: 'rgb(var(--c-surface) / <alpha-value>)',
        well: 'rgb(var(--c-well) / <alpha-value>)',
        line: { DEFAULT: 'rgb(var(--c-line) / <alpha-value>)', strong: 'rgb(var(--c-line-strong) / <alpha-value>)' },
        subtle: 'rgb(var(--c-subtle) / <alpha-value>)',
        ink: 'rgb(var(--c-ink) / <alpha-value>)',
        body: 'rgb(var(--c-body) / <alpha-value>)',
        muted: 'rgb(var(--c-muted) / <alpha-value>)',
        'on-teal': 'rgb(var(--c-on-teal) / <alpha-value>)',
        teal: { DEFAULT: 'rgb(var(--c-teal) / <alpha-value>)', hover: 'rgb(var(--c-teal-hover) / <alpha-value>)', tint: 'rgb(var(--c-teal-tint) / <alpha-value>)', line: 'rgb(var(--c-teal-line) / <alpha-value>)' },
        ok: 'rgb(var(--c-ok) / <alpha-value>)',
        danger: { DEFAULT: 'rgb(var(--c-danger) / <alpha-value>)', tint: 'rgb(var(--c-danger-tint) / <alpha-value>)', line: 'rgb(var(--c-danger-line) / <alpha-value>)' },
        warn: { DEFAULT: 'rgb(var(--c-warn) / <alpha-value>)', tint: 'rgb(var(--c-warn-tint) / <alpha-value>)', line: 'rgb(var(--c-warn-line) / <alpha-value>)' },
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans Variable"', '"Inter Variable"', 'system-ui', 'sans-serif'],
        sans: ['"Inter Variable"', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        mono: ['"JetBrains Mono Variable"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      letterSpacing: { tightest: '-0.025em', label: '0.06em' },
      maxWidth: { page: '1120px', read: '65ch' },
      transitionTimingFunction: { calm: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    },
  },
  plugins: [
    // Laptop windows with little height. Keep in step with SHORT in src/lib/useMedia.ts.
    plugin(({ addVariant }) => addVariant('short', '@media (min-width: 1024px) and (max-height: 719px)')),
    // Laptop windows where a work card has to share the screen with the Selected Work heading (see .deck in index.css).
    plugin(({ addVariant }) => addVariant('deck-short', '@media (min-width: 1024px) and (max-height: 889px)')),
  ],
}
