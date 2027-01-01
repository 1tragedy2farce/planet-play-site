var e=`import { z } from 'zod'

/*
 * A drawing is a list of strokes on a 1000 x 1000 sheet. Points are packed as base-36 text, two
 * characters for each number, so that a busy drawing still fits in one message from a phone.
 */
export const SHEET = 1000
const MAX_POINTS = 2400
export const strokeSchema = z.strictObject({
  /** Which of the pens on offer. */
  c: z.number().int().min(0).max(7),
  /** Width of the line. */
  w: z.number().int().min(4).max(80),
  p: z.string().min(4).max(MAX_POINTS * 4).regex(/^(?:[0-9a-r][0-9a-z][0-9a-r][0-9a-z])+$/),
})
export const drawingSchema = z.array(strokeSchema).min(1).max(400).refine((d) => d.reduce((n, s) => n + s.p.length / 4, 0) <= MAX_POINTS, 'Too much ink')
export type Stroke = z.infer<typeof strokeSchema>
export type Drawing = Stroke[]
export type Point = [number, number]

const pack = (n: number) => Math.max(0, Math.min(SHEET, Math.round(n))).toString(36).padStart(2, '0')
export const encode = (points: Point[]) => points.map(([x, y]) => pack(x) + pack(y)).join('')
export function decode(p: string): Point[] {
  const out: Point[] = []
  for (let i = 0; i + 3 < p.length; i += 4) out.push([parseInt(p.slice(i, i + 2), 36), parseInt(p.slice(i + 2, i + 4), 36)])
  return out
}
/** Points that are still free, for games that allow less than a whole sheet of ink too. */
export const inkLeft = (d: Drawing, max = MAX_POINTS) => max - d.reduce((n, s) => n + s.p.length / 4, 0)

/** Drops points that a straight line would pass close to anyway (Ramer, Douglas and Peucker). */
export function simplify(points: Point[], slack = 2.2): Point[] {
  if (points.length < 3) return points
  const [a, b] = [points[0]!, points.at(-1)!]
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]]
  const length = Math.hypot(dx, dy)
  let [far, at] = [0, 0]
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i]!
    const d = length ? Math.abs(dy * (x - a[0]) - dx * (y - a[1])) / length : Math.hypot(x - a[0], y - a[1])
    if (d > far) [far, at] = [d, i]
  }
  if (far <= slack) return [a, b]
  return [...simplify(points.slice(0, at + 1), slack).slice(0, -1), ...simplify(points.slice(at), slack)]
}
/** A smooth path through the points. */
export function pathOf(p: string): string {
  const pts = decode(p)
  if (pts.length === 1) return \`M\${pts[0]![0]} \${pts[0]![1]}h.1\`
  let d = \`M\${pts[0]![0]} \${pts[0]![1]}\`
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y] = pts[i]!
    const [nx, ny] = pts[i + 1]!
    d += \`Q\${x} \${y} \${(x + nx) / 2} \${(y + ny) / 2}\`
  }
  const last = pts.at(-1)!
  return d + \`L\${last[0]} \${last[1]}\`
}

/* Ready-made doodles, for previews, tests and players who send nothing. */
const arc = (cx: number, cy: number, rx: number, ry = rx, from = 0, to = 360, n = 22): Point[] => Array.from({ length: n + 1 }, (_, i) => { const t = ((from + ((to - from) * i) / n) * Math.PI) / 180; return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)] })
const s = (c: number, w: number, ...points: Point[]): Stroke => ({ c, w, p: encode(points) })
export const DOODLES: Drawing[] = [
  // a smiling face in a hat
  [s(0, 16, ...arc(500, 560, 280)), s(0, 26, ...arc(400, 500, 14)), s(0, 26, ...arc(600, 500, 14)), s(0, 16, ...arc(500, 600, 150, 110, 20, 160)), s(1, 26, [220, 340], [780, 340]), s(1, 26, [330, 335], [360, 130], [640, 130], [670, 335])],
  // a cat
  [s(0, 16, ...arc(500, 520, 250, 210)), s(0, 16, [290, 400], [270, 180], [420, 320]), s(0, 16, [580, 320], [730, 180], [710, 400]), s(1, 30, ...arc(410, 480, 16)), s(1, 30, ...arc(590, 480, 16)), s(0, 14, [470, 560], [530, 560], [500, 595], [470, 560]), s(0, 12, [330, 560], [150, 520]), s(0, 12, [330, 590], [150, 620]), s(0, 12, [670, 560], [850, 520]), s(0, 12, [670, 590], [850, 620])],
  // a fish
  [s(1, 18, ...arc(450, 500, 270, 170)), s(1, 18, [715, 500], [880, 350], [880, 650], [715, 500]), s(0, 28, ...arc(310, 450, 12)), s(0, 14, ...arc(180, 540, 60, 40, 0, 80)), s(0, 12, ...arc(470, 500, 60, 90, -80, 80)), s(0, 10, ...arc(150, 260, 30)), s(0, 10, ...arc(210, 170, 20))],
  // a rocket
  [s(0, 16, [500, 90], [620, 300], [620, 660], [380, 660], [380, 300], [500, 90]), s(1, 18, ...arc(500, 360, 60)), s(0, 16, [380, 520], [250, 700], [380, 660]), s(0, 16, [620, 520], [750, 700], [620, 660]), s(1, 26, [440, 700], [420, 850], [500, 780], [580, 850], [560, 700])],
  // a house in the sun
  [s(0, 16, [240, 460], [240, 830], [760, 830], [760, 460]), s(1, 22, [170, 480], [500, 200], [830, 480]), s(0, 14, [440, 830], [440, 620], [560, 620], [560, 830]), s(0, 14, [310, 540], [400, 540], [400, 630], [310, 630], [310, 540]), s(1, 16, ...arc(850, 170, 70)), s(1, 12, [740, 170], [700, 170]), s(1, 12, [790, 260], [760, 300])],
  // a cactus with a moustache
  [s(1, 22, [420, 820], [420, 260], [460, 190], [540, 190], [580, 260], [580, 820]), s(1, 22, [420, 560], [270, 560], [270, 400]), s(1, 22, [580, 480], [730, 480], [730, 330]), s(0, 18, [330, 830], [670, 830]), s(0, 26, ...arc(470, 330, 8)), s(0, 26, ...arc(540, 330, 8)), s(0, 26, [420, 430], [460, 400], [500, 420], [540, 400], [590, 430])],
  // a steaming mug
  [s(0, 18, [270, 400], [300, 830], [640, 830], [670, 400], [270, 400]), s(0, 18, ...arc(670, 580, 120, 110, -80, 80)), s(1, 16, [370, 330], [340, 260], [390, 200], [360, 130]), s(1, 16, [470, 330], [440, 260], [490, 200], [460, 130]), s(1, 16, [570, 330], [540, 260], [590, 200], [560, 130])],
  // a snail
  [s(1, 18, ...arc(470, 520, 210)), s(1, 18, ...arc(480, 530, 130)), s(1, 18, ...arc(490, 540, 55)), s(0, 20, [230, 730], [740, 730], [830, 640], [840, 480], [780, 430]), s(0, 14, [800, 440], [770, 320]), s(0, 14, [840, 460], [890, 340]), s(0, 26, ...arc(770, 310, 8)), s(0, 26, ...arc(892, 330, 8))],
]
`;export{e as default};