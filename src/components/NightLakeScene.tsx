import { useEffect, useRef } from 'react'
import { stirCrown, type Crown, type Twig } from '../lib/crown'
import { fireflySprite, glowOf, makeFirefly, moveFirefly, type Area, type Firefly } from '../lib/fireflies'
import { NIGHT, plantGarden, type Garden } from '../lib/garden'

/**
 * Dark-mode footer: a night lake under the Capricorn, in a flat, wallpaper style. The sky stays the footer's own and
 * this adds the land below it: snow-capped mountains lit from the moon's side, fading back into a faint glow, a small moon low on the left
 * (well away from the Capricorn), a lake that carries its glittering reflection, and grass and a leafy tree in
 * silhouette in front. A few faint stars, thin clouds and a rare shooting star tie it to the sky above. The few
 * flowers of the day footer bloom out of the grass here too (see lib/garden), with tiny fireflies about.
 *
 * The water is alive: it sways gently, lines of light drift across it, and the moon's reflection shimmers. A mouse
 * pointer sets off ripples wherever it moves over the lake; they spread, wobble the reflections they pass through
 * and fade, and a pointer resting on the water keeps dimpling it. The grass, the flowers
 * and the leaves on the tree lean out of its way. Phones and tablets have none of that and just watch the scene move.
 *
 * One canvas. The sky glow, moon, hills, water and tree are painted once per resize; only the stars, clouds, water,
 * tree, grass, flowers and fireflies move, at about 30 fps while the footer is on screen and the tab is visible. Reduced motion shows a
 * still frame.
 */

type Star = { x: number; y: number; r: number; a: number; f: number; ph: number }
/** a strip of the moon's glitter on the water */
type Glint = { y: number; h: number; half: number; dx: number; f: number; ph: number; a: number }
/** a glint on the water that flashes now and then */
type Spark = { y: number; dx: number; f: number; ph: number }
/** a faint line of light drifting across the water */
type Flow = { x: number; y: number; len: number; a: number; v: number; ph: number }
type Ripple = { x: number; y: number; age: number; life: number; amp: number }
type Blade = { x: number; h: number; w: number; bend: number; ph: number; /** how far the pointer pushes its tip aside */ push: number }
/** a mountain on a ridgeline: where its top is (as a fraction of the width), how high, and how far each side runs */
type Peak = [x: number, h: number, left: number, right: number]
/** a ridgeline, and which of its mountains each px column belongs to */
type Range = { line: Float32Array; owner: Int8Array }
type Cloud = { img: HTMLCanvasElement; x: number; y: number; w: number; h: number; v: number }
type Meteor = { x: number; y: number; vx: number; vy: number; age: number; life: number; len: number }

/** ripples on the water at one time: enough to look alive, few enough to stay smooth */
const MOST_RIPPLES = 12
/** css px across a firefly's glow; the light itself is about as big as a star */
const FLY = 13
/** the grass and the near shore; the strip under the scene (Footer) continues it in the same colour */
const SHORE = '#05090F'
const GLOW = '48, 104, 136'
const LIGHT = '172, 214, 244'
const FAR_PEAKS: Peak[] = [[-0.02, 62, 0.1, 0.13], [0.17, 74, 0.09, 0.1], [0.27, 112, 0.12, 0.13], [0.39, 78, 0.09, 0.1], [0.53, 88, 0.1, 0.11], [0.665, 124, 0.13, 0.12], [0.77, 86, 0.09, 0.1], [0.89, 104, 0.12, 0.14], [1.02, 74, 0.1, 0.1]]
const MID_PEAKS: Peak[] = [[0.08, 40, 0.1, 0.1], [0.205, 50, 0.09, 0.11], [0.34, 38, 0.1, 0.1], [0.46, 52, 0.1, 0.11], [0.59, 42, 0.09, 0.1], [0.73, 56, 0.11, 0.1], [0.84, 40, 0.08, 0.1], [0.97, 50, 0.1, 0.1]]
/** the tree's leaves, from the deep inside of the crown to the side the moon catches */
const LEAF_TONES = ['#050B14', '#081422', '#0C1D30', '#122A42', '#1B3D59']
/** size (css px) the tree's leaf sprites are drawn at, and how many shapes there are of each tone */
const LEAF_PX = 30
const LEAF_KINDS = 4

const rand = (a: number, b: number) => a + Math.random() * (b - a)
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/** Deterministic pseudo-random (mulberry32), so the landscape doesn't reshuffle on every resize. */
function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export default function NightLakeScene({ className = '' }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const sky = document.createElement('canvas') // horizon glow and moon
    const land = document.createElement('canvas') // the hills
    const water = document.createElement('canvas') // the lake with the hills' reflections, drawn in swaying rows
    const tree = document.createElement('canvas')
    const PAD = 10 // spare water at each side, so a swaying row never shows its end
    let w = 0
    let h = 0
    let k = 1 // vertical scale: the scene is designed 360 px tall
    let s = 1 // size of things that also have to fit narrow screens
    let dpr = 1
    let lake = 0 // y of the far shore
    let band = 0 // y where the near shore begins
    let mx = 0 // the moon
    let my = 0
    let mr = 0
    let far: Range = { line: new Float32Array(0), owner: new Int8Array(0) } // ridgelines
    let mid = far
    let hill = new Float32Array(0)
    let isle = new Float32Array(0)
    let treeT = 0 // size of the tree's crown
    let treeX = 0 // where the tree's layer sits
    let treeY = 0
    let crown: Crown = { cx: 0, cy: 0, rx: 0, ry: 0, twigs: [], near: 1 }
    let behind = 0 // how many of its leaves, from the first, hang behind the branches
    let leafImgs: HTMLCanvasElement[] = []
    let stars: Star[] = []
    let glints: Glint[] = []
    let sparks: Spark[] = []
    let flows: Flow[] = []
    let blades: Blade[] = []
    let tall = 0 // how many of the blades, from the first, stand in tall clumps behind the flowers
    let garden: Garden | null = null
    let flies: Firefly[] = []
    let light: HTMLCanvasElement | null = null
    let air: Area = { x0: 0, y0: 0, x1: 0, y1: 0 } // where the fireflies stay
    let clouds: Cloud[] = []
    let ripples: Ripple[] = []
    let meteor: Meteor | null = null

    // ---------- shapes ----------
    /**
     * A ridgeline built from separate mountains (the highest one wins where they overlap). Slopes are gently hollow
     * and broken into straight facets, bigger ones on bigger mountains. `owner` says which mountain each x belongs to.
     */
    const ridge = (base: number, lift: number, peaks: Peak[], rough: number, seed: number) => {
      const r = rng(seed)
      // facets: random heights at uneven steps, joined by straight lines
      const facets = (step: number) => {
        const pts = Array.from({ length: Math.ceil(w / step) + 3 }, () => r() * 2 - 1)
        return (x: number) => {
          const i = Math.floor(x / step)
          const f = x / step - i
          return pts[i] * (1 - f) + pts[i + 1] * f
        }
      }
      const big = facets(34 * Math.max(0.6, s))
      const small = facets(13 * Math.max(0.6, s))
      // widths follow the screen, but not all the way down, so mountains on a phone don't turn into needles
      const span = Math.max(w, 560)
      const n = Math.ceil(w) + 2
      const line = new Float32Array(n)
      const owner = new Int8Array(n).fill(-1)
      for (let x = 0; x < n; x++) {
        let up = lift
        peaks.forEach(([at, height, wl, wr], i) => {
          const off = x - at * w
          const u = Math.abs(off) / ((off < 0 ? wl : wr) * span)
          if (u >= 1) return
          const hollow = 0.55 * Math.pow(1 - u, 1.7) + 0.45 * (1 - u)
          // no roughness at the very top, so every mountain keeps a clean summit
          const worn = 1 + rough * (big(x) + 0.45 * small(x)) * Math.min(1, u * 7)
          const v = height * k * hollow * worn
          if (v > up) {
            up = v
            owner[x] = i
          }
        })
        line[x] = base - up
      }
      return { line, owner }
    }
    const fillDown = (g: CanvasRenderingContext2D, line: Float32Array, to: number, fill: string | CanvasGradient) => {
      g.fillStyle = fill
      g.beginPath()
      g.moveTo(0, to)
      for (let x = 0; x < line.length; x += 2) g.lineTo(x, line[x])
      g.lineTo(w, line[Math.min(line.length - 1, Math.ceil(w))])
      g.lineTo(w, to)
      g.closePath()
      g.fill()
    }
    /** Shades the mountains of a range: a moonlit face on the side toward the moon, creases down the slopes, and snow. */
    const sculpt = (g: CanvasRenderingContext2D, range: Range, peaks: Peak[], lit: string, snow: number, seed: number) => {
      const { line, owner } = range
      const r = rng(seed)
      const y = (x: number) => line[Math.max(0, Math.min(line.length - 1, Math.round(x)))]
      peaks.forEach(([at, height], i) => {
        const sx = at * w
        const top = y(sx)
        const tall = lake - top
        if (tall < 20 * k || (sx >= 0 && sx < w && owner[Math.round(sx)] !== i)) return
        const side = mx < sx ? -1 : 1 // which way the moon is
        // the part of the skyline that belongs to this mountain
        let a = Math.round(sx)
        let b = a
        while (a > 0 && (owner[a - 1] === i || a > line.length)) a--
        while (b < line.length - 1 && (owner[b + 1] === i || b < 0)) b++
        const end = side < 0 ? a : b
        // the crest that parts light from shade, zigzagging down from the summit
        const crest: [number, number][] = [[sx, top]]
        const steps = 8
        for (let j = 1; j <= steps; j++) {
          const t = j / steps
          const zig = (j % 2 ? 1 : -1) * (2.5 + r() * 4) * k * (0.5 + t)
          crest.push([sx - side * tall * 0.3 * t + zig, top + tall * t])
        }
        const face = () => {
          g.beginPath()
          g.moveTo(sx, top)
          for (let x = Math.round(sx); x !== end; x += side) g.lineTo(x, y(x))
          g.lineTo(end + side * 0.2 * (lake - y(end)), lake + 2)
          for (let j = crest.length - 1; j > 0; j--) g.lineTo(crest[j][0], crest[j][1])
          g.closePath()
        }
        // fades out toward the foot, into the haze over the water
        const light = g.createLinearGradient(0, top, 0, lake)
        light.addColorStop(0, `rgba(${lit}, 0.85)`)
        light.addColorStop(0.55, `rgba(${lit}, 0.4)`)
        light.addColorStop(1, `rgba(${lit}, 0)`)
        g.save()
        g.beginPath()
        g.moveTo(0, lake + 2)
        for (let x = 0; x < line.length; x++) g.lineTo(x, line[x])
        g.lineTo(w, lake + 2)
        g.clip()
        g.fillStyle = light
        face()
        g.fill()

        // creases: long thin wedges running down from the skyline, dark on the lit face and lit on the shaded one
        for (const dir of [side, -side]) {
          const reach = Math.abs((dir < 0 ? a : b) - sx)
          for (const f of [0.16, 0.34, 0.55]) {
            const x = sx + dir * reach * (f + (r() - 0.5) * 0.08)
            const from = y(x)
            const long = (lake - from) * (0.55 + r() * 0.3)
            const wide = (5 + r() * 7) * k * (tall / (90 * k))
            const slide = dir * long * (0.12 + r() * 0.25)
            g.fillStyle = dir === side ? 'rgba(12, 34, 54, 0.24)' : `rgba(${lit}, 0.26)`
            g.beginPath()
            g.moveTo(x, from - 1)
            g.lineTo(x + slide * 0.5 - side * wide * 0.4, from + long * 0.5)
            g.lineTo(x + slide, from + long)
            g.lineTo(x + slide * 0.6 + side * wide, from + long * 0.55)
            g.closePath()
            g.fill()
          }
        }

        // snow on the summit, with a ragged lower edge; bright on the moon's side and dim on the other
        if (snow > 0 && height > 66) {
          const deep = tall * snow
          const cap = (dir: number, fill: string) => {
            const half = deep * 1.5
            const teeth = 7
            g.fillStyle = fill
            g.beginPath()
            g.moveTo(sx, top - 2)
            g.lineTo(sx + dir * half, top - 2)
            for (let j = teeth; j >= 0; j--) {
              const t = j / teeth
              const drop = deep * (j % 2 ? 0.62 + r() * 0.2 : 0.95 + r() * 0.35)
              g.lineTo(sx + dir * half * t - side * drop * 0.3 * (1 - t), top + drop)
            }
            g.closePath()
            g.fill()
          }
          g.save()
          face()
          g.clip()
          cap(side, 'rgba(214, 233, 248, 0.82)')
          g.restore()
          g.save()
          g.beginPath()
          g.moveTo(sx, top - 2)
          for (const [x, yy] of crest) g.lineTo(x, yy)
          g.lineTo(sx - side * tall * 3, lake)
          g.lineTo(sx - side * tall * 3, top - 2)
          g.closePath()
          g.clip()
          cap(-side, 'rgba(132, 172, 204, 0.5)')
          g.restore()
        }
        g.restore()
      })
    }
    /** Pines in silhouette along a hill, in loose groups. */
    const pines = (g: CanvasRenderingContext2D, line: Float32Array, fill: string, size: number, seed: number) => {
      const r = rng(seed)
      g.fillStyle = fill
      g.beginPath()
      for (let x = 0; x < w; x += size * (0.35 + r() * 0.5)) {
        const up = lake - line[Math.min(line.length - 1, Math.round(x))]
        const group = 0.5 + 0.5 * Math.sin(x / (size * 5) + seed)
        if (up < 1.5 * k || r() > 0.35 + group * 0.6) continue
        const tall = size * (0.6 + 0.6 * r()) * (0.6 + 0.4 * group)
        const foot = lake - up + 2
        // three tiers of branches, wider toward the ground
        for (let j = 0; j < 3; j++) {
          const tip = foot - tall * (1 - j * 0.24)
          const low = foot - tall * (0.56 - j * 0.28)
          const half = tall * (0.12 + j * 0.055)
          g.moveTo(x, tip)
          g.lineTo(x + half, low)
          g.lineTo(x - half, low)
          g.closePath()
        }
      }
      g.fill()
    }

    // ---------- static layers ----------
    const canvasFor = (c: HTMLCanvasElement, cw: number, ch: number) => {
      c.width = Math.max(1, Math.round(cw * dpr))
      c.height = Math.max(1, Math.round(ch * dpr))
      const g = c.getContext('2d')!
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      g.clearRect(0, 0, cw, ch)
      return g
    }

    const paintSky = () => {
      const g = canvasFor(sky, w, lake + 2)
      // a glow rising from the horizon, gone well before the top so the footer's own sky carries on above
      const glow = g.createLinearGradient(0, 0, 0, lake)
      glow.addColorStop(0, `rgba(${GLOW}, 0)`)
      glow.addColorStop(0.3, `rgba(${GLOW}, 0.04)`)
      glow.addColorStop(0.65, `rgba(${GLOW}, 0.24)`)
      glow.addColorStop(1, `rgba(${GLOW}, 0.55)`)
      g.fillStyle = glow
      g.fillRect(0, 0, w, lake + 2)
      // the moon: small, with a soft halo
      const halo = g.createRadialGradient(mx, my, mr * 0.9, mx, my, mr * 7)
      halo.addColorStop(0, 'rgba(170, 220, 255, 0.3)')
      halo.addColorStop(0.3, 'rgba(120, 180, 235, 0.1)')
      halo.addColorStop(1, 'rgba(120, 180, 235, 0)')
      g.fillStyle = halo
      g.fillRect(mx - mr * 7, my - mr * 7, mr * 14, mr * 14)
      const disc = g.createRadialGradient(mx - mr * 0.35, my - mr * 0.35, 0, mx, my, mr)
      disc.addColorStop(0, '#F6FCFF')
      disc.addColorStop(1, '#CBE7FA')
      g.fillStyle = disc
      g.beginPath()
      g.arc(mx, my, mr, 0, Math.PI * 2)
      g.fill()
    }

    const paintLand = () => {
      const g = canvasFor(land, w, lake + 2)
      const shade = (top: number, from: string, to: string) => {
        const fill = g.createLinearGradient(0, top, 0, lake)
        fill.addColorStop(0, from)
        fill.addColorStop(1, to)
        return fill
      }
      // each range melts into the haze over the water, and the nearer it is the darker it stands
      fillDown(g, far.line, lake + 2, shade(lake - 125 * k, '#2A5674', '#2F647F'))
      sculpt(g, far, FAR_PEAKS, '118, 168, 202', 0.3, 61)
      fillDown(g, mid.line, lake + 2, shade(lake - 62 * k, '#1B3F5A', '#23526C'))
      sculpt(g, mid, MID_PEAKS, '66, 116, 150', 0, 62)
      fillDown(g, isle, lake + 2, '#12293E')
      pines(g, isle, '#12293E', 13 * Math.max(0.7, s), 5)
      fillDown(g, hill, lake + 2, '#0C1D30')
      pines(g, hill, '#0C1D30', 18 * Math.max(0.7, s), 2)
    }

    const paintWater = () => {
      const ww = w + PAD * 2
      const wh = h - lake
      const g = canvasFor(water, ww, wh)
      const base = g.createLinearGradient(0, 0, 0, wh)
      base.addColorStop(0, '#26506C')
      base.addColorStop(0.3, '#18395A')
      base.addColorStop(1, '#0A1828')
      g.fillStyle = base
      g.fillRect(0, 0, ww, wh)
      // the land upside down, squashed and dimmed
      g.save()
      g.translate(PAD, 0)
      g.scale(1, -0.55)
      g.globalAlpha = 0.5
      g.drawImage(land, 0, -lake, land.width / dpr, land.height / dpr)
      g.restore()
      const dim = g.createLinearGradient(0, 0, 0, 0.35 * lake)
      dim.addColorStop(0, 'rgba(8, 22, 38, 0.3)')
      dim.addColorStop(1, 'rgba(8, 22, 38, 0)')
      g.fillStyle = dim
      g.fillRect(0, 0, ww, wh)
      // the bright band along the far shore, where the water catches the glow on the horizon
      const sheen = g.createLinearGradient(0, 0, 0, 14 * k)
      sheen.addColorStop(0, 'rgba(140, 195, 230, 0.2)')
      sheen.addColorStop(1, 'rgba(140, 195, 230, 0)')
      g.fillStyle = sheen
      g.fillRect(0, 0, ww, 14 * k)
      // still streaks that break the reflections into bands
      const r = rng(17)
      for (let i = 0; i < Math.round(w / 8); i++) {
        const y = 4 * k + Math.pow(r(), 1.3) * (wh - 8 * k)
        const near = y / wh
        const len = (30 + r() * 180) * s * (0.5 + near)
        g.fillStyle = `rgba(150, 200, 235, ${0.04 + r() * 0.06})`
        g.fillRect(PAD + r() * w - len / 2, y, len, Math.max(1, (0.8 + near) * k))
      }
      for (let i = 0; i < Math.round(w / 14); i++) {
        const y = 6 * k + Math.pow(r(), 1.1) * (wh - 8 * k)
        const len = (40 + r() * 200) * s
        g.fillStyle = 'rgba(4, 12, 22, 0.25)'
        g.fillRect(PAD + r() * w - len / 2, y, len, Math.max(1, 1.4 * k))
      }
    }

    /**
     * A leafy tree in silhouette, rooted past the right edge and leaning out over the water: a few rounded masses of
     * leaves with gaps between them. The leaves are fans of pointed leaflets that hang loose, so they can move (see step).
     */
    const paintTree = () => {
      const r = rng(23)
      const T = treeT
      const cy = h * 0.62
      treeX = Math.floor(w - 2.9 * T)
      treeY = Math.floor(cy - 1.9 * T)
      const g = canvasFor(tree, w + 30 - treeX, h - treeY)
      g.translate(-treeX, -treeY)
      g.lineCap = 'round'

      const FRONT = '#050B14'
      const limb = (ax: number, ay: number, qx: number, qy: number, bx: number, by: number, wa: number, wb: number) => {
        g.strokeStyle = FRONT
        let x1 = ax
        let y1 = ay
        for (let i = 1; i <= 14; i++) {
          const t = i / 14
          const mt = 1 - t
          const x2 = mt * mt * ax + 2 * mt * t * qx + t * t * bx
          const y2 = mt * mt * ay + 2 * mt * t * qy + t * t * by
          g.lineWidth = wa + (wb - wa) * t
          g.beginPath()
          g.moveTo(x1, y1)
          g.lineTo(x2, y2)
          g.stroke()
          x1 = x2
          y1 = y2
        }
      }
      // the leaves, each a fan of pointed leaflets pointing up, in every tone
      leafImgs = []
      for (const tone of LEAF_TONES) {
        for (let v = 0; v < LEAF_KINDS; v++) {
          const c = document.createElement('canvas')
          const lg = canvasFor(c, LEAF_PX * 2.2, LEAF_PX * 1.6)
          lg.translate(LEAF_PX * 1.1, LEAF_PX * 1.2)
          lg.fillStyle = tone
          const n = 5 + (v % 3)
          const fan = 2 + v * 0.25
          lg.beginPath()
          for (let i = 0; i < n; i++) {
            const f = i / (n - 1) - 0.5
            const a = -Math.PI / 2 + f * fan + (r() - 0.5) * 0.15
            const len = LEAF_PX * (0.8 + r() * 0.2) * (1 - 0.35 * Math.abs(f))
            const wd = len * (0.24 + r() * 0.08)
            const ca = Math.cos(a)
            const sa = Math.sin(a)
            lg.moveTo(0, 0)
            lg.quadraticCurveTo(ca * len * 0.45 - sa * wd, sa * len * 0.45 + ca * wd, ca * len, sa * len)
            lg.quadraticCurveTo(ca * len * 0.45 + sa * wd, sa * len * 0.45 - ca * wd, 0, 0)
          }
          lg.fill()
          leafImgs.push(c)
        }
      }
      const twigs: Twig[] = []
      const hang = (x: number, y: number, size: number, dir: number, tone: number) => {
        const img = tone * LEAF_KINDS + Math.floor(r() * LEAF_KINDS)
        twigs.push({ x, y, size, rot: dir + Math.PI / 2, img, ox: 0, oy: 0, vx: 0, vy: 0, ph: r() * 6.3 })
      }
      // the crown: rounded masses of leaves with gaps between them, the lower ones reaching out over the water
      const fx = w - 0.5 * T
      const fy = cy + 0.22 * T
      const lobes: [x: number, y: number, rx: number, ry: number][] = [
        [w - 0.55 * T, cy - 0.95 * T, 0.62 * T, 0.42 * T],
        [w - 1.28 * T, cy - 0.55 * T, 0.5 * T, 0.34 * T],
        [w - 0.3 * T, cy - 0.2 * T, 0.72 * T, 0.5 * T],
        [w - 1.8 * T, cy + 0.02 * T, 0.4 * T, 0.25 * T],
        [w - 0.8 * T, cy + 0.45 * T, 0.62 * T, 0.38 * T],
        [w - 1.55 * T, cy + 0.62 * T, 0.32 * T, 0.22 * T],
      ]
      const leaf = 0.15 * T
      // a few leaves behind each mass, a shade lighter, for some depth
      for (const [lx, ly, rx, ry] of lobes) {
        for (let i = 0; i < 9; i++) {
          const a = -Math.PI / 2 + (r() - 0.5) * 2.8
          hang(lx + Math.cos(a) * rx * 0.82, ly + Math.sin(a) * ry * 0.82 - 0.05 * T, leaf * (1 + r() * 0.25), a + (r() - 0.5) * 0.6, 2)
        }
      }
      behind = twigs.length
      // the trunk, from below the corner, and a branch out to each mass
      limb(w + 0.25 * T, h + 10, w - 0.15 * T, cy + 0.85 * T, fx, fy, 0.24 * T, 0.13 * T)
      for (const [lx, ly] of lobes) limb(fx, fy, (fx + lx) / 2 + (r() - 0.5) * 0.2 * T, (fy + ly) / 2 + 0.15 * T, lx, ly, 0.08 * T, 0.03 * T)
      // each mass: twigs and a few dark leaves that stay put, seen when the others part, then leaves pointing outward in
      // rows, the ones facing the moon a little lighter
      for (const [lx, ly, rx, ry] of lobes) {
        for (let i = 0; i < 7; i++) {
          const a = ((i + r() * 0.6) / 7) * Math.PI * 2
          const ex = lx + Math.cos(a) * rx * 0.7
          const ey = ly + Math.sin(a) * ry * 0.7
          limb(lx, ly, (lx + ex) / 2 + (r() - 0.5) * 0.1 * T, (ly + ey) / 2 + (r() - 0.5) * 0.1 * T, ex, ey, 0.028 * T, 0.008 * T)
        }
        for (let i = 0; i < 16; i++) {
          const a = r() * Math.PI * 2
          const d = Math.sqrt(r()) * 0.6
          const u = (leaf * (0.8 + r() * 0.4)) / LEAF_PX
          g.save()
          g.translate(lx + Math.cos(a) * rx * d, ly + Math.sin(a) * ry * d)
          g.rotate(a + Math.PI / 2 + (r() - 0.5) * 1.5)
          g.scale(u, u)
          g.drawImage(leafImgs[Math.floor(r() * LEAF_KINDS * 2)], -LEAF_PX * 1.1, -LEAF_PX * 1.2, LEAF_PX * 2.2, LEAF_PX * 1.6)
          g.restore()
        }
      }
      for (const [d, spacing, size] of [
        [0.8, 0.62, 1.2],
        [0.58, 0.6, 1.1],
        [0.36, 0.55, 1.05],
        [0.1, 0.32, 1],
      ]) {
        for (const [lx, ly, rx, ry] of lobes) {
          const perimeter = Math.PI * 2 * Math.sqrt((rx * rx + ry * ry) / 2) * d
          const n = Math.round(perimeter / (leaf * spacing * size))
          for (let i = 0; i < n; i++) {
            const a = ((i + (r() - 0.5) * 0.7) / n) * Math.PI * 2
            const dd = d + (r() - 0.5) * 0.12 + (r() < 0.12 ? 0.14 : 0) // the odd leaf sticks out further
            const x = lx + Math.cos(a) * rx * dd
            const y = ly + Math.sin(a) * ry * dd
            // moonlight comes from the upper left, and hardly reaches the far side of the crown
            const facing = 0.5 - 0.5 * Math.cos(a) * dd - 0.4 * Math.sin(a) * dd
            const lit = facing * (1 - 0.45 * Math.min(1, Math.max(0, (x - (w - 2.2 * T)) / (2.2 * T)))) + (r() - 0.5) * 0.3
            hang(x, y, leaf * size * (0.85 + r() * 0.35), a + (r() - 0.5) * (d < 0.4 ? 2.6 : 0.9), Math.max(0, Math.min(4, Math.floor(lit * 5.4))))
          }
        }
      }
      crown = { cx: w - 1.05 * T, cy: cy - 0.25 * T, rx: 1.3 * T, ry: 1.25 * T, twigs, near: 1 }
    }

    const makeCloud = (cw: number, ch: number, seed: number) => {
      const r = rng(seed)
      const c = document.createElement('canvas')
      const g = canvasFor(c, cw, ch)
      // a long, thin band of cloud with a few soft bumps along its top
      g.fillStyle = 'rgb(80, 132, 162)'
      g.beginPath()
      g.moveTo(0, ch)
      const n = 7
      let px = 0
      let py = ch
      for (let i = 1; i <= n; i++) {
        const x = (i / n) * cw
        const top = ch * (0.35 + r() * 0.55) * Math.sin((Math.PI * i) / n)
        const y = ch - top
        g.quadraticCurveTo((px + x) / 2, Math.min(py, y) - ch * 0.25 * Math.sin((Math.PI * (i - 0.5)) / n), x, y)
        px = x
        py = y
      }
      g.lineTo(cw, ch)
      g.closePath()
      g.fill()
      return c
    }

    // ---------- layout ----------
    const layout = () => {
      k = h / 360
      s = Math.min(k, w / 900)
      lake = h * 0.6
      band = h - 10 * k
      const ms = Math.max(0.72, s)

      // far mountains, a nearer range, a wooded hill standing in the water left of centre, and a low island further off
      far = ridge(lake, 16 * k, FAR_PEAKS, 0.1, 5)
      mid = ridge(lake, 8 * k, MID_PEAKS, 0.12, 9)
      hill = ridge(lake + 3, 0, [[0.3, 34, 0.2, 0.26], [0.4, 24, 0.14, 0.2]], 0.05, 13).line
      isle = ridge(lake + 3, 0, [[0.66, 13, 0.13, 0.18], [0.84, 10, 0.1, 0.14]], 0.05, 17).line
      // the moon: small, low, off to the left, and clear of the hills behind it
      mr = 11 * ms
      mx = Math.max(w * 0.095, 50 * ms)
      let top = lake
      for (let x = Math.max(0, Math.floor(mx - 3 * mr)); x < Math.min(far.line.length, mx + 3 * mr); x++) top = Math.min(top, far.line[x], mid.line[x], hill[x])
      my = Math.min(lake - 136 * k, top - 3.4 * mr)

      treeT = Math.min(118 * k, 0.165 * w)

      const r = rng(31)
      stars = []
      for (let i = 0; i < Math.round(w / 34); i++) {
        const x = r() * w
        const y = r() * (lake - 40 * k)
        const fade = smooth(0, 0.3 * h, y) // fewer and fainter toward the top, so there's no edge where the scene starts
        if (Math.hypot(x - mx, y - my) < mr * 4 || r() > 0.25 + 0.75 * fade) continue
        stars.push({ x, y, r: (0.45 + r() * 0.75) * Math.max(0.8, s), a: (0.25 + r() * 0.5) * fade, f: 0.5 + r() * 1.6, ph: r() * 6.3 })
      }
      glints = []
      const end = lake + 0.8 * (band - lake)
      for (let y = lake + k; y < end; ) {
        const t = (y - lake) / (end - lake)
        const patch = t < 0.1 // where it meets the far shore the glitter runs together into one bright patch
        const gh = patch ? (1.6 + r()) * k : (1 + r() * 1.6) * k * (0.8 + 0.6 * t)
        glints.push({
          y,
          h: gh,
          half: mr * (patch ? 1.8 + r() * 0.9 : (1.7 - 0.8 * t) * (0.35 + r() * 0.85)),
          dx: (r() - 0.5) * mr * (patch ? 0.7 : 0.6 + 1.6 * t),
          f: 1.2 + r() * 2.4,
          ph: r() * 6.3,
          a: patch ? 0.75 : 0.65 - 0.4 * t,
        })
        y += patch ? gh * 0.8 : gh + (0.8 + r() * 2.8) * k * (0.5 + t)
      }
      sparks = Array.from({ length: 10 }, () => {
        const t = Math.pow(r(), 1.3)
        return { y: lake + 2 * k + t * (end - lake), dx: (r() - 0.5) * mr * (1.6 + 2 * t), f: 0.8 + r() * 1.6, ph: r() * 6.3 }
      })
      flows = []
      for (let i = 0; i < Math.round(w / 30); i++) {
        const y = lake + 4 * k + Math.pow(r(), 1.2) * (band - lake - 8 * k)
        const near = (y - lake) / (h - lake)
        flows.push({ x: r() * w, y, len: (20 + r() * 90) * s * (0.5 + near), a: 0.06 + r() * 0.12, v: -(7 + r() * 10) * k * (0.5 + near), ph: r() * 6.3 })
      }

      // grass in clumps along the front, lower and sparser toward the tree on the right
      blades = []
      const gr = rng(47)
      for (let cxp = -20 * k; cxp < w + 20; cxp += (24 + gr() * 40) * Math.max(0.7, k)) {
        const right = smooth(w * 0.55, w * 0.92, cxp)
        const H = (34 + gr() * 62) * k * (1 - 0.6 * right)
        const n = Math.round((7 + gr() * 9) * (1 - 0.5 * right))
        for (let i = 0; i < n; i++) {
          const off = (gr() - 0.5) * 2
          const bh = H * (0.35 + gr() * 0.65)
          blades.push({ x: cxp + off * 12 * k, h: bh, w: (2 + gr() * 2.6) * k, bend: (off * 0.5 + (gr() - 0.5) * 0.6) * bh * 0.55, ph: gr() * 6.3, push: 0 })
        }
      }
      tall = blades.length
      for (let x = -10; x < w + 10; x += (3 + gr() * 5) * Math.max(0.7, k)) {
        const bh = (8 + gr() * 16) * k
        blades.push({ x, h: bh, w: (2 + gr() * 2) * k, bend: (gr() - 0.5) * bh * 0.8, ph: gr() * 6.3, push: 0 })
      }
    }

    const build = () => {
      paintSky()
      paintLand()
      paintWater()
      paintTree()
      garden = plantGarden({ w, ground: band + 3, k: Math.max(0.62, k * Math.min(1, Math.max(0.72, w / 900))), dpr, palette: NIGHT })
      light = fireflySprite(FLY * dpr)
      air = { x0: 0.04 * w, y0: 0.45 * h, x1: 0.94 * w, y1: band - 24 * k }
      flies = Array.from({ length: w < 640 ? 6 : 12 }, () => makeFirefly(air, 1))
      const cs = Math.max(0.6, s)
      clouds = [
        { fx: 0.16, y: 104, cw: 320, ch: 12, v: 2.2, seed: 40 },
        { fx: 0.56, y: 122, cw: 460, ch: 15, v: 3.4, seed: 41 },
      ].map((c) => ({ img: makeCloud(c.cw * cs, c.ch * Math.max(0.7, k), c.seed), x: w * c.fx, y: lake - c.y * k, w: c.cw * cs, h: c.ch * Math.max(0.7, k), v: -c.v * k }))
    }

    // ---------- pointer ----------
    let cx = -1e4 // where the pointer is on screen
    let cy = -1e4
    let px = -1e4 // and on the canvas
    let py = -1e4
    let lastX = -1e4 // where the last ripple it made was
    let lastY = -1e4
    let restFor = 0
    let sinceDrop = 0
    const locate = () => {
      if (cx < -1e3) {
        px = -1e4
        py = -1e4
        return
      }
      const rect = canvas.getBoundingClientRect()
      px = cx - rect.left
      py = cy - rect.top
    }
    const onWater = () => px > 0 && px < w && py > lake + 3 * k && py < band
    const drop = (x: number, y: number, amp: number) => {
      if (ripples.length >= MOST_RIPPLES) return
      ripples.push({ x, y, age: 0, life: 3 + Math.random() * 0.8, amp })
      sinceDrop = 0
    }
    const stir = (dt: number) => {
      sinceDrop += dt
      if (!onWater()) {
        lastX = -1e4
        restFor = 0
        return
      }
      if (Math.hypot(px - lastX, (py - lastY) * 2) > 45 * Math.max(0.7, s)) {
        // a long sweep leaves a few rings well apart, not one for every step
        if (sinceDrop < 0.24) return
        drop(px, py, 1)
        lastX = px
        lastY = py
        restFor = 0
        return
      }
      // a pointer resting on the water keeps dimpling it
      restFor += dt
      if (restFor > 1.8) {
        drop(px, py, 0.55)
        restFor = 0
      }
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      cx = e.clientX
      cy = e.clientY
    }
    const onOut = (e: PointerEvent) => {
      if (!e.relatedTarget && e.pointerType !== 'touch') cx = cy = -1e4
    }

    // ---------- simulation ----------
    let nextDrip = 4
    let nextMeteor = rand(8, 16)
    const step = (dt: number, t: number) => {
      const was = px
      const wasY = py
      locate()
      stir(dt)
      const active = px > -40 && px < w + 40 && py > 0 && py < h + 20
      const vx = active && was > -1e3 && dt > 0 ? Math.max(-500, Math.min(500, (px - was) / dt)) * 0.45 : 0
      const vy = active && was > -1e3 && dt > 0 ? Math.max(-500, Math.min(500, (py - wasY) / dt)) * 0.45 : 0
      stirCrown(crown, dt, t, 1.1 * s, { x: px, y: py, vx, vy, active, reach: Math.max(40, 66 * s) }, leanAt(t), h)
      garden?.move(dt, { x: px, y: py, vx, active })
      // the grass parts around the pointer; tall blades feel it from higher up and bend further
      for (const b of blades) {
        let target = 0
        const reach = (26 + 0.55 * (b.h / k)) * k
        const dx = b.x + b.bend * 0.6 - px
        if (active && Math.abs(dx) < reach && py > band - b.h - 16 * k) target = (dx < 0 ? -1 : 1) * (1 - Math.abs(dx) / reach) * Math.min(34 * k, 0.75 * b.h)
        b.push += (target - b.push) * Math.min(1, dt * (target ? 13 : 4))
      }
      for (const f of flies) moveFirefly(f, air, t, dt)
      // now and then something touches the water on its own
      nextDrip -= dt
      if (nextDrip <= 0) {
        drop(rand(0.05, 0.62) * w, lake + rand(0.12, 0.7) * (band - lake), 0.4)
        nextDrip = rand(5, 11)
      }
      for (const rp of ripples) rp.age += dt
      ripples = ripples.filter((rp) => rp.age < rp.life)
      for (const f of flows) {
        f.x += f.v * dt
        if (f.x + f.len < 0) f.x += w + f.len * 2
      }
      for (const c of clouds) {
        c.x += c.v * dt
        if (c.x + c.w < 0) c.x += w + c.w + 60
      }
      // a rare, faint shooting star
      nextMeteor -= dt
      if (!meteor && nextMeteor <= 0) {
        const a = rand(0.22, 0.42)
        const v = rand(240, 320) * Math.max(0.7, s)
        meteor = { x: rand(0.2, 0.7) * w, y: rand(0.04, 0.16) * h, vx: Math.cos(a) * v, vy: Math.sin(a) * v, age: 0, life: rand(0.7, 1), len: rand(60, 90) * Math.max(0.7, s) }
        nextMeteor = rand(18, 32)
      }
      if (meteor) {
        meteor.age += dt
        meteor.x += meteor.vx * dt
        meteor.y += meteor.vy * dt
        if (meteor.age > meteor.life) meteor = null
      }
    }

    /** How far a ripple has spread: quick at first, slowing as it loses strength. */
    const frontOf = (rp: Ripple) => 150 * Math.max(0.7, s) * (1 - Math.exp(-rp.age * 0.55))

    /** How far the water's sway and any passing ripples move a point on it, for wobbling the reflections. */
    const wobble = (x: number, y: number, t: number): [number, number] => {
      let ox = Math.sin(t * 0.9 + y * 0.09) * 1.2 * s
      let oy = 0
      for (const rp of ripples) {
        const flat = 0.28 + 0.4 * ((rp.y - lake) / (h - lake))
        const dx = x - rp.x
        const dy = (y - rp.y) / flat
        const d = Math.hypot(dx, dy)
        const off = d - frontOf(rp)
        if (off > 0 || off < -44 * s) continue
        const wave = Math.sin(off * 0.35) * Math.exp(off / (18 * s)) * (1 - rp.age / rp.life) * rp.amp * 4 * s
        ox += (dx / (d || 1)) * wave
        oy += (dy / (d || 1)) * wave * flat
      }
      return [ox, oy]
    }

    // ---------- drawing ----------
    const draw = (t: number, still = false) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)

      ctx.drawImage(sky, 0, 0, sky.width / dpr, sky.height / dpr)
      ctx.fillStyle = '#DCE8FF'
      for (const st of stars) {
        ctx.globalAlpha = st.a * (still ? 0.85 : 0.6 + 0.4 * Math.sin(t * st.f + st.ph))
        ctx.beginPath()
        ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2)
        ctx.fill()
      }
      if (meteor && !still) {
        const m = meteor
        const u = m.age / m.life
        const v = Math.hypot(m.vx, m.vy)
        const tx = m.x - (m.vx / v) * m.len
        const ty = m.y - (m.vy / v) * m.len
        const trail = ctx.createLinearGradient(tx, ty, m.x, m.y)
        trail.addColorStop(0, 'rgba(200, 230, 255, 0)')
        trail.addColorStop(1, 'rgba(220, 240, 255, 1)')
        ctx.globalAlpha = 0.5 * Math.sin(Math.PI * u)
        ctx.strokeStyle = trail
        ctx.lineWidth = 1.2
        ctx.beginPath()
        ctx.moveTo(tx, ty)
        ctx.lineTo(m.x, m.y)
        ctx.stroke()
      }
      ctx.globalAlpha = 0.22
      for (const c of clouds) ctx.drawImage(c.img, c.x, c.y, c.w, c.h)
      ctx.globalAlpha = 1
      ctx.drawImage(land, 0, 0, land.width / dpr, land.height / dpr)

      // the water sways in thin rows, more toward the front
      const wh = h - lake
      const row = 2
      for (let y = 0; y < wh; y += row) {
        const sy = Math.round(y * dpr)
        const sh = Math.min(Math.round(row * dpr), water.height - sy)
        if (sh <= 0) break
        const near = y / wh
        const dx = still ? 0 : (Math.sin(t * 0.8 + y * 0.23) * 0.7 + Math.sin(t * 1.3 - y * 0.11) * 0.5) * (0.4 + 2 * near) * s
        ctx.drawImage(water, 0, sy, water.width, sh, -PAD + dx, lake + y, w + PAD * 2, sh / dpr)
      }

      // drifting lines of light, the moon's glitter, and ripples
      ctx.save()
      ctx.beginPath()
      ctx.rect(0, lake + 1, w, h - lake)
      ctx.clip()
      ctx.globalCompositeOperation = 'lighter'
      for (const f of flows) {
        const [ox, oy] = still ? [0, 0] : wobble(f.x + f.len / 2, f.y, t)
        ctx.fillStyle = `rgba(${LIGHT}, ${f.a * (still ? 0.8 : 0.65 + 0.35 * Math.sin(t * 0.7 + f.ph))})`
        ctx.fillRect(f.x + ox, f.y + oy, f.len, Math.max(1, 1.1 * k))
      }
      const glow = ctx.createRadialGradient(mx, lake + 0.3 * wh, 0, mx, lake + 0.3 * wh, mr * 6)
      glow.addColorStop(0, 'rgba(120, 180, 230, 0.12)')
      glow.addColorStop(1, 'rgba(120, 180, 230, 0)')
      ctx.fillStyle = glow
      ctx.fillRect(mx - mr * 6, lake, mr * 12, wh)
      for (const gl of glints) {
        const [ox, oy] = still ? [0, 0] : wobble(mx + gl.dx, gl.y, t)
        const shimmer = still ? 0.8 : 0.5 + 0.5 * Math.sin(t * gl.f + gl.ph)
        const half = gl.half * (0.7 + 0.4 * shimmer)
        const x = mx + gl.dx + ox + (still ? 0 : Math.sin(t * 0.6 + gl.ph) * 1.5 * s)
        ctx.fillStyle = `rgba(176, 226, 248, ${gl.a * (0.4 + 0.6 * shimmer)})`
        ctx.fillRect(x - half, gl.y + oy, half * 2, Math.max(1, gl.h))
      }
      if (!still) {
        for (const sp of sparks) {
          const flash = Math.pow(Math.max(0, Math.sin(t * sp.f + sp.ph)), 8)
          if (flash < 0.03) continue
          const [ox, oy] = wobble(mx + sp.dx, sp.y, t)
          const x = mx + sp.dx + ox
          const y = sp.y + oy
          const rr = (1 + flash * 1.6) * Math.max(0.8, s)
          ctx.fillStyle = `rgba(230, 246, 255, ${0.85 * flash})`
          ctx.fillRect(x - rr * 2, y - 0.5, rr * 4, 1)
          ctx.fillRect(x - 0.5, y - rr, 1, rr * 2)
        }
      }
      ctx.globalCompositeOperation = 'source-over'
      if (!still) {
        for (const rp of ripples) {
          const u = rp.age / rp.life
          const flat = 0.28 + 0.4 * ((rp.y - lake) / (h - lake))
          const front = frontOf(rp)
          const fade = Math.pow(1 - u, 1.6) * Math.min(1, rp.age * 5) * rp.amp
          // two rings, thinning as they spread: the slope facing us catches the light and the far side stays dim, with
          // a dark trough inside the crest
          for (let j = 0; j < 2; j++) {
            const rr = front - j * (9 + 9 * u) * Math.max(0.7, s)
            if (rr <= 3) continue
            const a = fade * (j ? 0.5 : 1)
            const thick = Math.max(0.8, (2.4 - 1.5 * u) * k)
            ctx.lineWidth = thick
            ctx.strokeStyle = `rgba(3, 10, 20, ${0.38 * a})`
            ctx.beginPath()
            ctx.ellipse(rp.x, rp.y - thick, rr, rr * flat, 0, 0, Math.PI * 2)
            ctx.stroke()
            ctx.strokeStyle = `rgba(${LIGHT}, ${0.2 * a})`
            ctx.beginPath()
            ctx.ellipse(rp.x, rp.y, rr, rr * flat, 0, 0, Math.PI * 2)
            ctx.stroke()
            ctx.strokeStyle = `rgba(${LIGHT}, ${0.42 * a})`
            ctx.beginPath()
            ctx.ellipse(rp.x, rp.y, rr, rr * flat, 0, Math.PI * 0.12, Math.PI * 0.88)
            ctx.stroke()
          }
        }
      }
      ctx.restore()

      // the tree, swaying a little about its root
      const lean = still ? 0 : leanAt(t)
      drawLeaves(0, behind, lean, t, still)
      ctx.setTransform(dpr, 0, dpr * lean, dpr, -dpr * lean * h, 0)
      ctx.drawImage(tree, treeX, treeY, tree.width / dpr, tree.height / dpr)
      drawLeaves(behind, crown.twigs.length, lean, t, still)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      // grass along the shore: the tall clumps, then the flowers, then the short grass they come up through
      ctx.fillStyle = SHORE
      ctx.fillRect(0, band, w, h - band + 1)
      drawGrass(0, tall, t, still)
      garden?.draw(ctx, t, Math.sin(t * 0.5) * 2 * k, 0.15, still)
      ctx.fillStyle = SHORE
      ctx.fillRect(0, band, w, h - band + 1)
      drawGrass(tall, blades.length, t, still)

      if (light) {
        ctx.globalCompositeOperation = 'lighter'
        for (const f of flies) {
          const size = FLY * f.size
          ctx.globalAlpha = still ? 0.7 : glowOf(f)
          ctx.drawImage(light, f.x - size / 2, f.y - size / 2, size, size)
        }
        ctx.globalAlpha = 1
        ctx.globalCompositeOperation = 'source-over'
      }
    }

    /** how far the breeze leans the tree, as a shear about its root */
    const leanAt = (t: number) => Math.sin(t * 0.55) * 0.006 + Math.sin(t * 1.6) * 0.002

    const drawLeaves = (from: number, to: number, lean: number, t: number, still: boolean) => {
      for (let i = from; i < to; i++) {
        const tw = crown.twigs[i]
        const img = leafImgs[tw.img]
        const u = tw.size / LEAF_PX
        const rot = tw.rot + tw.ox * 0.03 + (still ? 0 : Math.sin(t * 1.7 + tw.ph) * 0.05)
        const c = Math.cos(rot) * u
        const n = Math.sin(rot) * u
        ctx.setTransform(c, n, -n, c, (tw.x + lean * (tw.y - h) + tw.ox) * dpr, (tw.y + tw.oy) * dpr)
        ctx.drawImage(img, -LEAF_PX * 1.1 * dpr, -LEAF_PX * 1.2 * dpr)
      }
    }

    const drawGrass = (from: number, to: number, t: number, still: boolean) => {
      ctx.beginPath()
      for (let i = from; i < to; i++) {
        const b = blades[i]
        const sway = still ? 0 : (Math.sin(t * 1.1 + b.ph + b.x * 0.004) * 1.6 + Math.sin(t * 2.3 + b.ph * 2) * 0.5) * k * (b.h / (60 * k))
        const tipX = b.x + b.bend + sway + b.push
        // a blade that is pushed over also dips
        const tipY = band - b.h + Math.min(b.h * 0.4, (b.push * b.push) / (2.4 * b.h))
        const qx = b.x + (b.bend + sway) * 0.08 + b.push * 0.3 - b.w * 0.45
        const qy = band - b.h * 0.72
        ctx.moveTo(b.x - b.w / 2, band + 2)
        ctx.quadraticCurveTo(qx, qy, tipX, tipY)
        ctx.quadraticCurveTo(qx + b.w * 0.95, qy + b.h * 0.04, b.x + b.w / 2, band + 2)
        ctx.closePath()
      }
      ctx.fill()
    }

    const resize = () => {
      const nw = canvas.clientWidth
      const nh = canvas.clientHeight
      if (!nw || !nh || (nw === w && nh === h)) return
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = nw
      h = nh
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      layout()
      build()
      draw(performance.now() / 1000, reduce)
    }

    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    resize()
    if (reduce) return () => ro.disconnect()

    // only where there is a real mouse: on phones the scene just moves by itself
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      window.addEventListener('pointermove', onMove, { passive: true })
      window.addEventListener('pointerout', onOut, { passive: true })
    }

    let raf = 0
    let last = 0
    let lastDraw = 0
    let visible = false
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      if (now - lastDraw < 30) return
      const dt = Math.min(0.05, (now - (last || now)) / 1000)
      last = now
      lastDraw = now
      step(dt, now / 1000)
      draw(now / 1000)
    }
    const start = () => {
      cancelAnimationFrame(raf)
      if (!visible || document.hidden) return
      last = 0
      raf = requestAnimationFrame(loop)
    }
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      start()
    })
    io.observe(canvas)
    document.addEventListener('visibilitychange', start)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerout', onOut)
      document.removeEventListener('visibilitychange', start)
    }
  }, [])

  return <canvas ref={canvasRef} className={`pointer-events-none block w-full ${className}`} aria-hidden />
}
