import { useEffect, useRef } from 'react'
import { drawSignature, SIGNATURE_MS, SIGNATURE_SIZE } from '../lib/signature'

/** Shiv's signature, written as if by a pen once `delay` ms have passed. With `still` it is there from the start. */
export default function Signature({ delay, still, className }: { delay: number; still: boolean; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    // drawn at twice the screen's sharpness and scaled down by the browser, which keeps the hairlines clean
    const scale = (canvas.clientWidth * Math.min(window.devicePixelRatio * 2, 4)) / SIGNATURE_SIZE.width
    canvas.width = Math.round(SIGNATURE_SIZE.width * scale)
    canvas.height = Math.round(SIGNATURE_SIZE.height * scale)
    ctx.scale(scale, scale)
    ctx.fillStyle = getComputedStyle(canvas).color
    if (still) {
      drawSignature(ctx, SIGNATURE_MS)
      return
    }
    const start = performance.now() + delay
    let frame = requestAnimationFrame(function draw(now) {
      const ms = now - start
      ctx.clearRect(0, 0, SIGNATURE_SIZE.width, SIGNATURE_SIZE.height)
      drawSignature(ctx, ms)
      if (ms < SIGNATURE_MS) frame = requestAnimationFrame(draw)
    })
    return () => cancelAnimationFrame(frame)
  }, [delay, still])

  return <canvas ref={ref} className={className} style={{ aspectRatio: `${SIGNATURE_SIZE.width} / ${SIGNATURE_SIZE.height}` }} />
}
