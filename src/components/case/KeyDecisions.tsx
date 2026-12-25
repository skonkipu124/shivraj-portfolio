import { ArrowDown } from 'lucide-react'
import type { CaseStudy } from '../../data/cases'

/** The choices that shaped the project, near the top of the page. Each one jumps to where it is explained. */
export default function KeyDecisions({ c }: { c: CaseStudy }) {
  return (
    <>
      <h2 className="text-[20px] font-bold leading-tight">Three decisions that shaped it</h2>
      <ul className="mt-4 grid gap-5 md:grid-cols-3 md:gap-8">
        {c.decisions.map((d) => (
          <li key={d.title}>
            <h3 className="text-[15.5px] font-semibold leading-snug">
              <a
                href={`#${d.to}`}
                onClick={(e) => {
                  e.preventDefault()
                  document.getElementById(d.to)?.scrollIntoView({ behavior: 'smooth' })
                }}
                className="inline-flex min-h-[44px] items-center gap-1.5 text-teal underline-offset-4 hover:underline md:min-h-[28px]"
              >
                {d.title}
                <ArrowDown size={15} className="shrink-0" aria-hidden />
              </a>
            </h3>
            <p className="mt-1 text-[15.5px]">{d.body}</p>
          </li>
        ))}
      </ul>
    </>
  )
}
