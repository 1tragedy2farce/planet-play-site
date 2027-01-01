var e=`import { LAST } from './trail'

/* The path winds up the board in eight rows, bottom to top. */
const [LEFT, RIGHT, BOTTOM, GAP, ROWS] = [150, 985, 925, 118, 8]
const RUN = RIGHT - LEFT
const BEND = (Math.PI * GAP) / 2
/** The last row stops short, at the Castle gate. */
const LENGTH = ROWS * RUN + (ROWS - 1) * BEND - 110

/** A point on the path, \`d\` along it, with the direction of travel in degrees. */
function point(d: number): { x: number; y: number; a: number } {
  const row = Math.min(ROWS - 1, Math.floor(d / (RUN + BEND)))
  const along = d - row * (RUN + BEND)
  const right = row % 2 === 0
  const y = BOTTOM - row * GAP
  if (along <= RUN) { const sway = Math.sin((along / RUN) * Math.PI * 2 + row) * 9; return { x: right ? LEFT + along : RIGHT - along, y: y + sway * Math.sin((along / RUN) * Math.PI), a: right ? 0 : 180 } }
  const t = (along - RUN) / BEND * Math.PI
  return { x: (right ? RIGHT : LEFT) + (right ? 1 : -1) * Math.sin(t) * (GAP / 2), y: y - GAP / 2 + Math.cos(t) * (GAP / 2), a: right ? -(t * 180) / Math.PI : 180 + (t * 180) / Math.PI }
}
export const TILE = LENGTH / LAST
/** Where a space is on the TV. 0 is Start. */
export const place = (i: number) => (i === 0 ? { x: 66, y: BOTTOM, a: 0 } : i >= LAST + 1 ? { x: 80, y: 90, a: 0 } : point((i - 0.5) * TILE))
/** The whole path as one smooth line. */
export const ROUTE = 'M66 925 ' + Array.from({ length: 401 }, (_, i) => { const p = point((LENGTH * i) / 400); return \`L\${p.x.toFixed(1)} \${p.y.toFixed(1)}\` }).join(' ')
`;export{e as default};