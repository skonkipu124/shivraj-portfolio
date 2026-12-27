import { ArrowUpRight, MousePointerClick, PenTool } from 'lucide-react'
import BrowserFrame from '../BrowserFrame'
import NewTab from '../NewTab'

const IS_PREVIEW = import.meta.env.MODE === 'preview'

/** Converts a figma.com/proto share link into Figma's embed URL. */
function toEmbedUrl(url: string) {
  const u = new URL(url.replace('https://www.figma.com/', 'https://embed.figma.com/'))
  u.searchParams.set('embed-host', 'share')
  u.searchParams.set('scaling', 'scale-down-width')
  u.searchParams.set('content-scaling', 'fixed')
  u.searchParams.set('hide-ui', '1')
  return u.toString()
}

/**
 * The live, clickable Figma prototype. Hosts that block third-party frames (like the
 * single-file preview) get a poster screen with a link to open the prototype in Figma.
 */
export default function FigmaPrototype({ url, title, poster }: { url: string; title: string; poster?: string }) {
  return (
    <div className="fit-screen [--chrome:38px]">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-[11px] uppercase tracking-label text-muted">
          Original Figma prototype · click through it like the real product
        </p>
        <a href={url} target="_blank" rel="noreferrer" className="btn-secondary !text-[14px]">
          <PenTool size={15} aria-hidden /> Open full screen in Figma <ArrowUpRight size={15} aria-hidden /><NewTab />
        </a>
      </div>
      <BrowserFrame title={`${title} · Figma prototype`} badge="Interactive">
        <div className="relative aspect-[4/5] w-full bg-[#0E1322] sm:aspect-[16/10]">
          {IS_PREVIEW ? (
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              className="group absolute inset-0 flex items-center justify-center overflow-hidden"
              aria-label={`Open the ${title} prototype in Figma`}
            >
              {poster && (
                <img src={poster} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover object-center opacity-70 transition-opacity duration-300 group-hover:opacity-50" />
              )}
              <span className="relative inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/25 bg-black/55 px-5 py-2.5 text-[15px] font-semibold text-white backdrop-blur-md transition-colors group-hover:bg-black/70">
                <MousePointerClick size={17} aria-hidden /> Open the interactive prototype <ArrowUpRight size={15} aria-hidden />
              </span>
            </a>
          ) : (
            <iframe
              title={`${title} interactive Figma prototype`}
              src={toEmbedUrl(url)}
              className="absolute inset-0 h-full w-full"
              loading="lazy"
              allowFullScreen
            />
          )}
        </div>
      </BrowserFrame>
    </div>
  )
}
