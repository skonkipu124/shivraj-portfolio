import { ArrowUpRight, Code2, Play } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { AUTHCARE_DEMO, AUTHCARE_REPO, SHOT, STAGES } from '../../data/authcare'
import BrowserFrame from '../BrowserFrame'
import { glide } from '../../lib/jump'
import NewTab from '../NewTab'

const FINAL = STAGES[STAGES.length - 1]
/** The hosted single-file preview blocks third-party frames. */
const IS_PREVIEW = import.meta.env.MODE === 'preview'
const START =
  'btn-shine inline-flex min-h-[52px] items-center gap-2.5 rounded-full bg-[#144066] px-6 text-[16px] font-semibold text-white shadow-[0_14px_40px_-10px_rgba(0,0,0,0.6)] transition-[filter] hover:brightness-125'

/** The real app. It loads on request, in the page on wide screens and in a new tab on smaller ones. */
export default function LiveDemo() {
  const [open, setOpen] = useState(false)
  const frame = useRef<HTMLDivElement>(null)
  const app = useRef<HTMLIFrameElement>(null)
  // the button that was pressed is gone, so the keyboard carries on inside the demo
  useEffect(() => {
    if (open) app.current?.focus({ preventScroll: true })
  }, [open])
  const start = () => {
    setOpen(true)
    frame.current?.scrollIntoView({ behavior: glide() })
  }
  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-3">
        <a href={AUTHCARE_DEMO} target="_blank" rel="noreferrer" className="btn-secondary !text-[14px]">
          Open full screen <ArrowUpRight size={15} aria-hidden /><NewTab />
        </a>
        <a href={AUTHCARE_REPO} target="_blank" rel="noreferrer" className="btn-secondary !text-[14px]">
          <Code2 size={16} aria-hidden /> View the code<NewTab />
        </a>
      </div>
      <div ref={frame} className="scroll-mt-[130px]">
      <BrowserFrame title="authcare.vercel.app" badge="Live app">
        {open ? (
          <iframe ref={app} title="AuthCare live demo" src={AUTHCARE_DEMO} allow="clipboard-write" className="block h-[clamp(400px,calc(var(--fit)-38px),720px)] w-full" />
        ) : (
          <div className="relative overflow-hidden lg:h-[clamp(400px,calc(var(--fit)-38px),720px)]">
            <img src={FINAL.image} alt="" {...SHOT} loading="lazy" decoding="async" className="block h-auto w-full" />
            <div className="absolute inset-0 flex items-center justify-center bg-[#0B1622]/45">
              {!IS_PREVIEW && (
                <button type="button" onClick={start} className={`${START} hidden lg:inline-flex`}>
                  <Play size={18} fill="currentColor" aria-hidden /> Start the demo
                </button>
              )}
              <a href={AUTHCARE_DEMO} target="_blank" rel="noreferrer" className={`${START} ${IS_PREVIEW ? '' : 'lg:hidden'}`}>
                Open the demo <ArrowUpRight size={18} aria-hidden /><NewTab />
              </a>
            </div>
          </div>
        )}
      </BrowserFrame>
      </div>
    </div>
  )
}
