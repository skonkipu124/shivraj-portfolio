import { Check, Copy } from 'lucide-react'
import type { CSSProperties, ReactNode } from 'react'
import { useTheme } from '../../lib/theme'
import { Reveal } from '../../lib/motion'
import { useCopy } from '../../lib/useCopy'
import { SectionHead } from '../case/CaseParts'

export interface SystemColor {
  name: string
  /** What the color is for. */
  use: string
  hex: string
  /** Its value in dark mode, for products that have one. */
  dark?: string
}

export interface SystemType {
  role: string
  /** Shown to readers, e.g. "Inter, 14px". */
  spec: string
  sample: string
  style: CSSProperties
}

export interface SystemPart {
  name: string
  note: string
  /** Takes two columns on wide screens. */
  wide?: boolean
  node: ReactNode
}

export interface SystemSpec {
  /** Prefix for the copied CSS variables, e.g. "authcare". */
  prefix: string
  /** The product's name as it appears in the product. */
  mark: ReactNode
  /** Background and text color behind `mark`. */
  markStyle: CSSProperties
  markNote: string
  colors: SystemColor[]
  /** The first one is also shown large, beside the colors. */
  type: SystemType[]
  rules: { k: string; v: string }[]
}

/** Dark or light text, whichever reads better on the color. */
function inkOn(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? '#000000' : '#FFFFFF'
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-')

/**
 * A product's design system on one board: name, colors, type and rules, then its live components.
 * The same section serves every case study. Only the spec and the parts change.
 */
export default function DesignSystem<T extends string>({
  n,
  title,
  intro,
  spec,
  modes,
  mode,
  onMode,
  modeNote,
  stage,
  parts,
}: {
  n: string
  title: string
  intro: string
  spec: SystemSpec
  modes: { label: string; options: readonly (readonly [T, string])[] }
  mode: T
  onMode: (m: T) => void
  modeNote: string
  /** Colors behind the components. */
  stage: CSSProperties
  parts: SystemPart[]
}) {
  const { theme } = useTheme()
  const { copied, copy } = useCopy()
  const value = (c: SystemColor) => (theme === 'dark' && c.dark ? c.dark : c.hex)
  const css = `:root {\n${spec.colors.map((c) => `  --${spec.prefix}-${slug(c.name)}: ${value(c)};`).join('\n')}\n}`

  return (
    <section id="system" className="page pt-20" style={{ scrollMarginTop: 68 }}>
      <SectionHead n={n} title={title} intro={intro} />

      <Reveal className="card overflow-hidden lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <div className="flex flex-col justify-between gap-8 p-6 sm:p-8" style={spec.markStyle}>
          <div>{spec.mark}</div>
          <p className="hidden lg:block" style={{ ...spec.type[0].style, fontSize: 168, lineHeight: 1 }} aria-hidden>
            Aa
          </p>
          <p className="max-w-[40ch] text-[15px] leading-relaxed">{spec.markNote}</p>
        </div>
        <div className="p-5 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
            <h3 className="text-[17px] font-semibold">Colors</h3>
            <button type="button" onClick={() => copy(css)} className="inline-flex min-h-[44px] items-center gap-1.5 text-[14px] font-semibold text-teal underline-offset-4 hover:underline">
              {copied ? <Check size={15} aria-hidden /> : <Copy size={15} aria-hidden />}
              <span aria-live="polite">{copied ? 'Copied' : 'Copy as CSS variables'}</span>
            </button>
          </div>
          <ul className="mt-2 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line-strong bg-line-strong sm:grid-cols-3">
            {spec.colors.map((c) => {
              const hex = value(c)
              return (
                <li key={c.name} className="flex min-h-[92px] flex-col justify-end p-3 text-[13px] leading-snug" style={{ background: hex, color: inkOn(hex) }}>
                  <span className="text-[14px] font-semibold">{c.name}</span>
                  <span>{c.use}</span>
                  <span className="font-mono">{hex}</span>
                </li>
              )
            })}
          </ul>

          <h3 className="mt-7 text-[17px] font-semibold">Type</h3>
          <ul className="mt-2 divide-y divide-line border-y border-line">
            {spec.type.map((x) => (
              <li key={x.role} className="grid items-center gap-x-5 gap-y-1 py-3 sm:grid-cols-[minmax(0,1fr)_200px]">
                <span className="text-ink" style={x.style}>{x.sample}</span>
                <span className="text-[13.5px] leading-snug text-muted">
                  <span className="font-medium text-ink">{x.role}</span>
                  <span className="block">{x.spec}</span>
                </span>
              </li>
            ))}
          </ul>

          <dl className="mt-6 grid gap-4 sm:grid-cols-3">
            {spec.rules.map((r) => (
              <div key={r.k}>
                <dt className="text-[13.5px] text-muted">{r.k}</dt>
                <dd className="mt-0.5 text-[14.5px] font-medium leading-snug text-ink">{r.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Reveal>

      <div className="mt-10 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div className="max-w-[56ch]">
          <h3 className="text-[22px] font-bold leading-tight sm:text-[24px]">Components</h3>
          <p className="mt-2 text-[15.5px]">{modeNote}</p>
        </div>
        <div role="group" aria-label={modes.label} className="glass-deep flex flex-wrap rounded-[24px] border border-line bg-subtle p-1">
          {modes.options.map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={mode === id}
              onClick={() => onMode(id)}
              className={`min-h-[44px] rounded-full border px-4 text-[14px] font-medium transition-colors duration-200 ${
                mode === id ? 'border-line bg-surface text-ink shadow-sm' : 'border-transparent text-muted hover:text-ink'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <Reveal className="mt-5">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {parts.map((p) => (
            <li key={p.name} className={`card flex flex-col overflow-hidden ${p.wide ? 'sm:col-span-2' : ''}`}>
              <div className="flex min-h-[168px] flex-1 flex-col justify-center p-5 transition-colors duration-300" style={stage}>
                {p.node}
              </div>
              <div className="border-t border-line px-5 py-4">
                <h4 className="text-[15.5px] font-semibold">{p.name}</h4>
                <p className="mt-0.5 text-[14px] leading-snug">{p.note}</p>
              </div>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  )
}
