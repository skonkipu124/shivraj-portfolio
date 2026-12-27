import { AnimatePresence, m } from 'framer-motion'
import { Minus, Plus, X } from 'lucide-react'
import { useCallback, useEffect, useId, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { EASE } from '../lib/motion'

type Picture = { src: string; alt: string; title: string; width: number; height: number }

/** Wraps a picture on the page. Selecting it opens the full picture in a floating window, over the same page. */
export default function ZoomImage({
  className = '',
  style,
  children,
  ...picture
}: Picture & { className?: string; style?: CSSProperties; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])
  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)} className={`relative block cursor-zoom-in ${className}`} style={style}>
        <span className="sr-only">Open full size: {picture.title}. </span>
        {children}
      </button>
      {createPortal(<AnimatePresence>{open && <Viewer {...picture} onClose={close} />}</AnimatePresence>, document.body)}
    </>
  )
}

const MAX = 6
const CLICK_ZOOM = 2.5
const BAR = 57 // height of the top bar, with its border
const FITTED = { s: 1, x: 0, y: 0 }
type View = typeof FITTED
type Point = { x: number; y: number }

/** The window hugs the picture, but keeps enough height for a long, thin one to be zoomed into comfortably. */
function measure(width: number, height: number) {
  const vw = document.documentElement.clientWidth
  const vh = window.innerHeight
  const gap = vw < 640 ? 12 : 32
  const roomW = vw - gap * 2
  const roomH = vh - gap * 2 - BAR
  const k = Math.min(roomW / width, roomH / height, 1.5)
  const w = width * k
  const h = height * k
  return { w, h, stageW: Math.max(w, Math.min(roomW, 480)), stageH: Math.max(h, Math.min(roomH, vh * 0.6)) }
}

function Viewer({ src, alt, title, width, height, onClose }: Picture & { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const titleId = useId()
  const [size, setSize] = useState(() => measure(width, height))
  const [view, setView] = useState<View>(FITTED)
  const [smooth, setSmooth] = useState(true) // glide for buttons and clicks, follow at once for the wheel and dragging
  const [dragging, setDragging] = useState(false)

  /** Zooms around a point, measured from the middle of the stage, then keeps the picture from leaving it. */
  const change = useCallback(
    (glide: boolean, next: (v: View) => { s: number; at?: Point; by?: Point }) => {
      setSmooth(glide)
      setView((v) => {
        const { s: wanted, at = { x: 0, y: 0 }, by = { x: 0, y: 0 } } = next(v)
        const s = Math.min(MAX, Math.max(1, wanted))
        const edgeX = Math.max(0, (size.w * s - size.stageW) / 2)
        const edgeY = Math.max(0, (size.h * s - size.stageH) / 2)
        const x = at.x - ((at.x - v.x) * s) / v.s + by.x
        const y = at.y - ((at.y - v.y) * s) / v.s + by.y
        return { s, x: Math.min(edgeX, Math.max(-edgeX, x)), y: Math.min(edgeY, Math.max(-edgeY, y)) }
      })
    },
    [size],
  )

  const fromMiddle = (e: { clientX: number; clientY: number }): Point => {
    const r = stage.current!.getBoundingClientRect()
    return { x: e.clientX - r.left - r.width / 2, y: e.clientY - r.top - r.height / 2 }
  }

  // A native modal dialog: the page behind can't be reached, and it sits above everything else.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    dialog.current?.showModal()
    closeButton.current?.focus()
    return () => opener?.focus({ preventScroll: true })
  }, [])

  useEffect(() => {
    const onResize = () => {
      setSize(measure(width, height))
      setView(FITTED)
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [width, height])

  useEffect(() => {
    const el = dialog.current!
    // Not passive, so the page behind stays where it is.
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      if (!stage.current?.contains(e.target as Node)) return
      const at = fromMiddle(e)
      const px = e.deltaY * (e.deltaMode === 1 ? 16 : 1)
      // A trackpad pinch arrives as a wheel with ctrl held, in much smaller steps.
      change(false, (v) => ({ s: v.s * Math.exp(-px * (e.ctrlKey ? 0.01 : 0.002)), at }))
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const pan = { ArrowLeft: [80, 0], ArrowRight: [-80, 0], ArrowUp: [0, 80], ArrowDown: [0, -80] }[e.key]
      if (pan) change(true, (v) => ({ s: v.s, by: { x: pan[0], y: pan[1] } }))
      else if (e.key === '+' || e.key === '=') change(true, (v) => ({ s: v.s * 1.5 }))
      else if (e.key === '-') change(true, (v) => ({ s: v.s / 1.5 }))
      else if (e.key === '0') change(true, () => ({ s: 1 }))
      else if (!['PageUp', 'PageDown', 'Home', 'End'].includes(e.key) && !(e.key === ' ' && !(e.target instanceof HTMLButtonElement))) return
      e.preventDefault()
    }
    // Safari sends a trackpad pinch as its own event, and would zoom the whole page.
    const stop = (e: Event) => e.preventDefault()
    el.addEventListener('wheel', onWheel, { passive: false })
    el.addEventListener('gesturestart', stop)
    document.addEventListener('keydown', onKey)
    return () => {
      el.removeEventListener('wheel', onWheel)
      el.removeEventListener('gesturestart', stop)
      document.removeEventListener('keydown', onKey)
    }
  }, [change])

  const pointers = useRef(new Map<number, Point>())
  const press = useRef({ moved: 0, lastTap: 0 })

  const onDown = (e: PointerEvent) => {
    if (e.button !== 0) return
    stage.current!.setPointerCapture(e.pointerId)
    if (pointers.current.size === 0) press.current.moved = 0
    else press.current.moved = Infinity // two fingers are a pinch, never a tap
    pointers.current.set(e.pointerId, fromMiddle(e))
    setDragging(true)
  }

  const onMove = (e: PointerEvent) => {
    const was = pointers.current.get(e.pointerId)
    if (!was) return
    const now = fromMiddle(e)
    const other = [...pointers.current].find(([id]) => id !== e.pointerId)?.[1]
    pointers.current.set(e.pointerId, now)
    press.current.moved += Math.hypot(now.x - was.x, now.y - was.y)
    if (!other) {
      if (press.current.moved > 5) change(false, (v) => ({ s: v.s, by: { x: now.x - was.x, y: now.y - was.y } }))
      return
    }
    const ratio = Math.hypot(now.x - other.x, now.y - other.y) / Math.max(1, Math.hypot(was.x - other.x, was.y - other.y))
    change(false, (v) => ({
      s: v.s * ratio,
      at: { x: (was.x + other.x) / 2, y: (was.y + other.y) / 2 },
      by: { x: (now.x - was.x) / 2, y: (now.y - was.y) / 2 },
    }))
  }

  const onUp = (e: PointerEvent) => {
    if (!pointers.current.delete(e.pointerId)) return
    if (pointers.current.size === 0) setDragging(false)
    if (e.type === 'pointercancel' || press.current.moved > 5) return
    // One click zooms in where you clicked. Once zoomed, a double click goes back.
    const at = fromMiddle(e)
    if (view.s === 1) {
      change(true, () => ({ s: CLICK_ZOOM, at }))
      press.current.lastTap = 0
    } else if (e.timeStamp - press.current.lastTap < 350) {
      change(true, () => ({ s: 1 }))
      press.current.lastTap = 0
    } else press.current.lastTap = e.timeStamp
  }

  const percent = Math.round(view.s * 100)
  return (
    <m.dialog
      ref={dialog}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClose={onClose}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      className="fixed inset-0 m-0 flex h-full max-h-none w-full max-w-none items-center justify-center overflow-hidden border-0 bg-ink/50 p-0 text-body backdrop:bg-transparent dark:bg-black/75"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2, ease: EASE }}
    >
      <m.div
        className="card overflow-hidden shadow-[0_24px_60px_-24px_rgba(17,24,39,0.45)]"
        initial={{ scale: 0.96 }}
        animate={{ scale: 1 }}
        exit={{ scale: 0.98 }}
        transition={{ duration: 0.25, ease: EASE }}
      >
        <div className="flex items-center gap-1 border-b border-line pl-4 pr-1.5 sm:pl-5" style={{ height: BAR, width: size.stageW }}>
          <h2 id={titleId} className="mr-auto min-w-0 truncate text-[15px] font-semibold">{title}</h2>
          <button type="button" onClick={() => change(true, (v) => ({ s: v.s / 1.5 }))} disabled={view.s <= 1} aria-label="Zoom out" className={CONTROL}>
            <Minus size={18} aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => change(true, () => ({ s: 1 }))}
            aria-label={`Zoom ${percent}%. Reset`}
            title="Reset zoom"
            className="h-11 w-[52px] shrink-0 rounded-full text-center text-[13px] font-medium tabular-nums text-body transition-colors hover:text-teal"
          >
            {percent}%
          </button>
          <button type="button" onClick={() => change(true, (v) => ({ s: v.s * 1.5 }))} disabled={view.s >= MAX} aria-label="Zoom in" className={CONTROL}>
            <Plus size={18} aria-hidden />
          </button>
          <span className="mx-1 h-6 w-px shrink-0 bg-line" aria-hidden />
          <button ref={closeButton} type="button" onClick={onClose} aria-label="Close picture" className={CONTROL}>
            <X size={20} aria-hidden />
          </button>
        </div>
        <div
          ref={stage}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          className={`flex touch-none select-none items-center justify-center overflow-hidden bg-subtle ${
            view.s === 1 ? 'cursor-zoom-in' : dragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
          style={{ width: size.stageW, height: size.stageH }}
        >
          <img
            src={src}
            alt={alt}
            draggable={false}
            className={`max-w-none shrink-0 ${smooth ? 'motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-calm' : ''}`}
            style={{ width: size.w, height: size.h, transform: `translate(${view.x}px, ${view.y}px) scale(${view.s})` }}
          />
        </div>
      </m.div>
    </m.dialog>
  )
}

const CONTROL =
  'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink transition-colors hover:bg-subtle hover:text-teal disabled:pointer-events-none disabled:opacity-35'
