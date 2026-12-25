import { Reveal } from '../../lib/motion'

const IS_PREVIEW = import.meta.env.MODE === 'preview'

/** YouTube embed with sound. Hosts that block third-party frames play a silent local copy instead. */
export default function MotionVideo({ id, title, caption, fallbackSrc, poster }: { id: string; title: string; caption: string; fallbackSrc: string; poster?: string }) {
  return (
    <Reveal className="card fit-screen overflow-hidden [--chrome:48px] [--ratio:1.7778]">
      <div className="relative aspect-video w-full bg-[#0E1322]">
        {IS_PREVIEW ? (
          <video src={fallbackSrc} poster={poster} className="absolute inset-0 h-full w-full object-cover" controls muted loop playsInline aria-label={title} />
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
