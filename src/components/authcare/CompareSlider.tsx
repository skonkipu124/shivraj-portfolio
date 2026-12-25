import { MoveHorizontal } from 'lucide-react'
import { useState } from 'react'
import { SHOT, STAGES } from '../../data/authcare'

const FIRST = STAGES[0]
const FINAL = STAGES[STAGES.length - 1]

/** Drag to wipe between the first build and the final app. A native range input carries the pointer, touch and keyboard control. */
export default function CompareSlider() {
  const [x, setX] = useState(50)
  return (
    <figure className="fit-screen [--chrome:36px]">
      <div className="relative overflow-hidden rounded-2xl border border-line focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-teal">
        <img src={FINAL.image} alt={FINAL.alt} {...SHOT} decoding="async" loading="lazy" className="block h-auto w-full select-none" draggable={false} />
        <img
          src={FIRST.image}
          alt={FIRST.alt}
          {...SHOT}
          decoding="async"
          loading="lazy"
          className="absolute inset-0 h-full w-full select-none"
          style={{ clipPath: `inset(0 ${100 - x}% 0 0)` }}
          draggable={false}
        />
        <div className="pointer-events-none absolute inset-y-0 w-[3px] -translate-x-1/2 bg-[#144066]" style={{ left: `${x}%` }} aria-hidden>
          <span className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-[#144066] text-white shadow-lg">
            <MoveHorizontal size={20} />
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={x}
          onChange={(e) => setX(Number(e.target.value))}
          aria-label="Compare the first build with the final app"
          aria-valuetext={`${x}% first build, ${100 - x}% final app`}
          className="absolute inset-0 h-full w-full cursor-ew-resize touch-pan-y opacity-0"
        />
      </div>
      <figcaption className="mt-3 flex justify-between gap-4 text-[14px] font-medium text-ink">
        <span>First build</span>
        <span className="text-muted">Drag to compare</span>
        <span>Final app</span>
      </figcaption>
    </figure>
  )
}
