import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { EASE } from '../lib/motion'

/**
 * Capricorn, the sea-goat, as a simple glowing line drawing for the dark-mode footer: a goat's head with
 * curling horns and a curly mane, bent forelegs, a fan fin, and a fish tail that coils into a spiral, with the
 * constellation traced over it. When it scrolls into view the outline draws itself, then the stars appear and
 * the constellation links up star by star; the stars keep a slow twinkle.
 */

const VIEW = { x: 340, y: 30, w: 1580, h: 1560 }

type Pt = [number, number]
const f1 = (n: number) => n.toFixed(1)

/** Points of a spiral curl of about 1.6 turns, from its rim (at angle `start`) winding in to the centre. */
function spiral(cx: number, cy: number, r: number, dir: number, start: number) {
  const turns = 1.6
  let d = ''
  for (let i = 0; i <= 24; i++) {
    const t = i / 24
    const a = start + dir * t * turns * Math.PI * 2
    const rr = r * (1 - 0.85 * t)
    d += `L${f1(cx + Math.cos(a) * rr)} ${f1(cy + Math.sin(a) * rr)}`
  }
  return d
}

/** One lock of the mane: a wavy strand that falls down and to the left and ends in a curl. */
function lock(x: number, y: number, len: number, r: number, dir: number) {
  const ex = x - len * 0.35
  const ey = y + len
  // strand
  let d = `M${f1(x)} ${f1(y)}C${f1(x + 22 * dir)} ${f1(y + len * 0.3)} ${f1(ex - 22 * dir)} ${f1(y + len * 0.6)} ${f1(ex)} ${f1(ey)}`
  // curl hanging from its end
  const cx = ex + r * dir
  const cy = ey + r * 0.2
  d += spiral(cx, cy, r, dir, Math.atan2(ey - cy, ex - cx))
  return d
}

// locks of the mane: [x, y, length, curl radius, direction]
const MANE: [number, number, number, number, number][] = [
  [1290, 380, 70, 24, 1], [1350, 420, 80, 22, -1], [1230, 450, 90, 28, -1], [1310, 500, 90, 26, 1],
  [1400, 520, 70, 20, -1], [1180, 560, 100, 30, 1], [1260, 600, 90, 28, -1], [1350, 620, 90, 26, 1],
  [1430, 650, 70, 20, 1], [1140, 680, 100, 28, -1], [1220, 720, 100, 30, 1], [1310, 740, 90, 26, -1],
  [1400, 760, 80, 22, 1], [1110, 800, 80, 24, 1], [1190, 840, 90, 28, -1], [1280, 860, 90, 26, 1],
  [1370, 880, 70, 22, -1], [1240, 960, 70, 22, -1], [1330, 980, 60, 20, 1],
]

/** A webbed fin: concave webbing between spine tips, with spines running back to the base points. */
function fin(start: Pt, tips: Pt[], bases: Pt[], hollow = 0.28) {
  let edge = `M${start[0]} ${start[1]}`
  let prev = start
  for (const t of tips) {
    // the webbing sags toward the body between spines
    const mx = (prev[0] + t[0]) / 2
    const my = (prev[1] + t[1]) / 2
    const b = bases[Math.min(bases.length - 1, tips.indexOf(t))]
    edge += `Q${f1(mx + (b[0] - mx) * hollow)} ${f1(my + (b[1] - my) * hollow)} ${t[0]} ${t[1]}`
    prev = t
  }
  const spines = tips.map((t, i) => {
    const b = bases[Math.min(bases.length - 1, i)]
    const mx = (t[0] + b[0]) / 2 + (t[1] - b[1]) * 0.08
    const my = (t[1] + b[1]) / 2 - (t[0] - b[0]) * 0.08
    return `M${b[0]} ${b[1]}Q${f1(mx)} ${f1(my)} ${t[0]} ${t[1]}`
  })
  return [edge, ...spines]
}

/** The outline, in drawing order. */
const OUTLINE = [
  // spiral horn
  'M1250 330C1180 260 1175 130 1265 82C1360 36 1450 110 1430 195C1410 268 1320 268 1300 205C1285 155 1335 125 1365 155C1385 178 1365 205 1342 196',
  // second horn, sweeping back
  'M1360 310C1385 170 1440 92 1495 98C1565 110 1585 235 1560 330',
  'M1405 300C1425 205 1460 152 1498 160C1540 178 1548 250 1532 312',
  // ear
  'M1255 340C1305 302 1385 300 1425 338C1385 352 1325 350 1270 360',
  // face: brow, nose, mouth, jaw
  'M1430 330C1530 335 1610 400 1635 490C1650 545 1640 600 1660 640C1678 680 1650 718 1605 712C1560 708 1520 680 1490 640',
  'M1545 700C1535 735 1548 765 1566 785',
  'M1585 712C1610 714 1632 704 1644 690',
  'M1622 660C1618 640 1632 630 1646 638',
  // eye
  'M1462 400C1482 384 1512 384 1532 400C1512 416 1482 416 1462 400Z',
  // mane edge: back of the neck down to the shoulder
  'M1255 360C1200 430 1170 520 1150 600C1120 700 1090 780 1080 860',
  // throat down to the chest
  'M1482 640C1450 720 1440 800 1460 880C1470 920 1450 950 1420 965',
  // upper foreleg, bent forward
  'M1430 960C1500 900 1590 870 1670 875C1740 882 1790 925 1825 975L1852 1010L1846 1030L1812 1034L1800 1018L1786 1036L1752 1036C1730 995 1700 965 1660 958C1590 950 1520 985 1460 1025',
  'M1700 962C1712 988 1700 1008 1716 1026',
  // lower foreleg
  'M1400 1090C1470 1060 1570 1044 1650 1062C1720 1080 1760 1130 1780 1200L1792 1250L1782 1268L1750 1268L1742 1252L1730 1270L1700 1268C1696 1220 1676 1170 1636 1148C1560 1126 1462 1142 1402 1164',
  'M1660 1150C1680 1176 1676 1206 1700 1222M1630 1150C1640 1184 1632 1214 1652 1236',
  // back, scalloped like small waves, to the root of the tail
  'M1080 860C1050 880 1020 870 1000 850C990 880 950 890 930 865C915 895 875 900 852 872C835 900 795 900 776 870C760 895 722 890 708 860C690 870 670 860 650 840',
  // tail: outer curve, looping down and round
  'M650 840C520 840 445 960 448 1100C452 1240 560 1330 720 1340C870 1350 1010 1335 1150 1352C1250 1364 1330 1300 1400 1164',
  // tail: inner curve coiling into the spiral
  'M1402 1164C1300 1200 1150 1180 1010 1120C900 1070 800 1050 740 1090C670 1135 660 1220 720 1240C780 1260 815 1200 785 1160C760 1128 712 1140 712 1178',
  // fin at the bottom of the coil
  ...fin([458, 1200], [[440, 1290], [490, 1350], [565, 1385], [650, 1378]], [[480, 1250], [520, 1295], [580, 1325], [660, 1338]]),
  // belly fin
  ...fin([1150, 1350], [[1090, 1470], [1060, 1560], [1150, 1520], [1250, 1500], [1265, 1352]], [[1170, 1352], [1190, 1354], [1210, 1354], [1235, 1354], [1265, 1352]], 0.2),
  // fan fin on the back
  ...fin([650, 840], [[400, 640], [415, 525], [462, 425], [540, 345], [636, 300], [735, 302]], [[640, 830], [668, 818], [700, 808], [730, 798], [760, 790], [790, 785]], 0.3),
  // sickle-shaped fin rising from the back
  'M748 318C840 410 860 610 800 790C790 640 760 500 700 392',
]

/** The constellation's stars and the lines between them. */
const STARS = [
  { x: 1622, y: 378, s: 1 },
  { x: 1528, y: 520, s: 1.3 },
  { x: 1000, y: 690, s: 0.95 },
  { x: 612, y: 670, s: 1.2 },
  { x: 478, y: 718, s: 1.05 },
  { x: 618, y: 820, s: 0.6 },
  { x: 770, y: 940, s: 1.05 },
  { x: 1100, y: 1090, s: 1.1 },
  { x: 1186, y: 1030, s: 0.6 },
]
const LINES: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 1]]

/** A five-point star. */
function star(x: number, y: number, r: number) {
  let d = ''
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2
    const rr = i % 2 ? r * 0.45 : r
    d += `${i ? 'L' : 'M'}${(x + Math.cos(a) * rr).toFixed(1)} ${(y + Math.sin(a) * rr).toFixed(1)}`
  }
  return d + 'Z'
}

const LINE_COLOR = '#BDEFFF'

export default function CapricornLine({ className = '' }: { className?: string }) {
  const ref = useRef<SVGSVGElement>(null)
  const shown = useInView(ref, { once: true, margin: '-40px' })
  const paths = [...OUTLINE, ...MANE.map(([x, y, len, r, dir]) => lock(x, y, len, r * 1.35, dir))]
  const drawFor = 2.2

  return (
    <motion.svg
      ref={ref}
      viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`}
      className={`overflow-visible ${className}`}
      initial="hidden"
      animate={shown ? 'shown' : 'hidden'}
      aria-hidden
    >
      <defs>
        <filter id="cap-line-glow" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <radialGradient id="cap-star-glow">
          <stop offset="0%" stopColor="#CFE0FF" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#7AA2FF" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* the sea-goat, drawing itself in */}
      <g fill="none" stroke={LINE_COLOR} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" filter="url(#cap-line-glow)">
        {paths.map((d, i) => (
          <motion.path
            key={i}
            d={d}
            variants={{ hidden: { pathLength: 0, opacity: 0 }, shown: { pathLength: 1, opacity: 0.9 } }}
            transition={{ duration: drawFor, ease: EASE, delay: (i / paths.length) * 1.2 }}
          />
        ))}
      </g>

      {/* the constellation: lines link up star by star once the drawing is in */}
      {LINES.map(([a, b], i) => (
        <motion.line
          key={`${a}-${b}`}
          x1={STARS[a].x}
          y1={STARS[a].y}
          x2={STARS[b].x}
          y2={STARS[b].y}
          stroke="#F4F7FF"
          strokeWidth={4}
          strokeLinecap="round"
          strokeOpacity={0.85}
          variants={{ hidden: { pathLength: 0, opacity: 0 }, shown: { pathLength: 1, opacity: 1 } }}
          transition={{ duration: 0.6, ease: EASE, delay: 2.4 + i * 0.2 }}
        />
      ))}
      {STARS.map((s, i) => (
        <motion.g
          key={i}
          variants={{ hidden: { opacity: 0, scale: 0.3 }, shown: { opacity: 1, scale: 1 } }}
          transition={{ duration: 0.6, ease: EASE, delay: 2.2 + i * 0.18 }}
          style={{ transformOrigin: `${s.x}px ${s.y}px`, transformBox: 'view-box' }}
        >
          <circle
            cx={s.x}
            cy={s.y}
            r={90 * s.s}
            fill="url(#cap-star-glow)"
            className="birthstar-twinkle"
            style={{ animationDelay: `${i * 0.7}s`, animationDuration: `${3.4 + (i % 4) * 0.6}s` }}
          />
          <path d={star(s.x, s.y, 26 * s.s)} fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={4} strokeLinejoin="round" />
        </motion.g>
      ))}
    </motion.svg>
  )
}
