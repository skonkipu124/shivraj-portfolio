import { ArrowUpRight, Play } from 'lucide-react'
import { Reveal } from '../../lib/motion'

const IS_PREVIEW = import.meta.env.MODE === 'preview'

/** YouTube walkthrough. Hosts that block third-party frames get a link card instead. */
export default function MotionVideo({ id, title, caption }: { id: string; title: string; caption: string }) {
  const watch = `https://youtu.be/${id}`
  return (
    <Reveal className="card overflow-hidden">
      <div className="relative aspect-video w-full bg-[#0E1322]">
        {IS_PREVIEW ? (
          <a href={watch} target="_blank" rel="noreferrer" className="group absolute inset-0 flex flex-col items-center justify-center gap-3 text-white">
            <span className="flex h-16 w-16 items-center justify-center rounded-full transition-transform group-hover:scale-105" style={{ background: 'linear-gradient(90deg,#C4A5FF,#F0A6CA)' }}>
              <Play size={26} className="ml-1 text-[#2A1240]" fill="currentColor" aria-hidden />
            </span>
            <span className="inline-flex items-center gap-1.5 text-[15px] font-semibold">
              Watch the motion walkthrough on YouTube <ArrowUpRight size={15} aria-hidden />
            </span>
          </a>
        ) : (
          <iframe
            title={title}
            src={`https://www.youtube-nocookie.com/embed/${id}?rel=0`}
            className="absolute inset-0 h-full w-full"
            loading="lazy"
            allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        )}
      </div>
      <p className="border-t border-line px-4 py-3 text-[13.5px] text-muted">{caption}</p>
    </Reveal>
  )
}
