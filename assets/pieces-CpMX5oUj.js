var e=`import { useEffect, useRef, type ReactNode } from 'react'
import { colourOf, type PlayerView } from '../../../shared/protocol'
import { reducedMotion } from '../../../ui/common'
import { Counter } from '../../kit/ui'
import { N, type Spot, type Trip } from './engine'
import { TILES, turned } from './tiles'

export const INDIGO = '#233A66'
export const NIGHT = '#16243F'
export const THREAD = '#F3EBDA'
export const RED = '#C7412F'
/** One tile is 150 across. The top left corner of the cloth is 0,0. */
export const T = 150
export const CLOTH = N * T
const A = T / 3, B = 2 * A
const POINTS: [number, number][] = [[A, 0], [B, 0], [T, A], [T, B], [B, T], [A, T], [0, B], [0, A]]
const INWARD: [number, number][] = [[0, 1], [0, 1], [-1, 0], [-1, 0], [0, -1], [0, -1], [1, 0], [1, 0]]
export const corner = (cell: number) => ({ x: (cell % N) * T, y: Math.floor(cell / N) * T })
export const where = ({ cell, point }: Spot) => { const { x, y } = corner(cell); return { x: x + POINTS[point]![0], y: y + POINTS[point]![1] } }
/** The line across one tile from point to point, as drawing commands. */
export function curve(from: number, to: number, x = 0, y = 0, first = true) {
  const [ax, ay] = POINTS[from]!, [bx, by] = POINTS[to]!
  const pull = Math.hypot(ax - bx, ay - by) < A + 1 ? A * 1.15 : A
  const [ux, uy] = INWARD[from]!, [vx, vy] = INWARD[to]!
  return \`\${first ? \`M\${x + ax} \${y + ay} \` : ''}C\${x + ax + ux * pull} \${y + ay + uy * pull} \${x + bx + vx * pull} \${y + by + vy * pull} \${x + bx} \${y + by}\`
}
export const route = (steps: Trip['steps']) => steps.map((s, i) => { const { x, y } = corner(s.cell); return curve(s.from, s.to, x, y, i === 0) }).join(' ')

/** One path tile: a square of cloth with four stitched lines. */
export function Tile({ tile, turn, glow }: { tile: number; turn: number; glow?: string }) {
  const t = turned(TILES[tile]!, turn)
  return (
    <g>
      <rect x="2" y="2" width={T - 4} height={T - 4} rx="7" fill={glow ?? '#2F4C82'} stroke="#101b31" strokeWidth="3" />
      <path d={\`M8 \${T / 2} L\${T / 2} 8 L\${T - 8} \${T / 2} L\${T / 2} \${T - 8}Z M\${T / 4} \${T / 4} L\${T * 0.75} \${T * 0.75} M\${T * 0.75} \${T / 4} L\${T / 4} \${T * 0.75}\`} fill="none" stroke="#8FA6C9" strokeWidth="1.6" strokeDasharray="6 6" opacity=".45" />
      {t.map((to, from) => from < to && <g key={from} fill="none"><path d={curve(from, to)} stroke="#16243F" strokeWidth="15" opacity=".55" /><path d={curve(from, to)} stroke={THREAD} strokeWidth="7" strokeDasharray="13 7" strokeLinecap="round" /></g>)}
    </g>
  )
}
/** The back of a tile, for the pile. */
export const Back = () => <g><rect x="2" y="2" width={T - 4} height={T - 4} rx="7" fill={NIGHT} stroke="#8FA6C9" strokeWidth="4" /><g fill="none" stroke="#8FA6C9" strokeWidth="4" strokeDasharray="10 7">{[22, 40, 58].map((r) => <circle key={r} cx={T / 2} cy={T / 2} r={r} />)}</g></g>
/** The bare cloth with its 36 squares and 48 start marks. */
export function Cloth({ marks = true }: { marks?: boolean }) {
  return (
    <g>
      <rect x="-34" y="-34" width={CLOTH + 68} height={CLOTH + 68} rx="16" fill={THREAD} /><rect x="-24" y="-24" width={CLOTH + 48} height={CLOTH + 48} rx="10" fill="none" stroke={RED} strokeWidth="4" strokeDasharray="16 9" />
      <rect width={CLOTH} height={CLOTH} fill={INDIGO} />
      {Array.from({ length: 36 }, (_, c) => { const { x, y } = corner(c); return <g key={c} transform={\`translate(\${x} \${y})\`} stroke="#8FA6C9" fill="none"><rect x="1" y="1" width={T - 2} height={T - 2} strokeWidth="2" strokeDasharray="9 8" opacity=".6" /><path d={\`M\${T / 2} \${T / 2 - 12} V\${T / 2 + 12} M\${T / 2 - 12} \${T / 2} H\${T / 2 + 12}\`} strokeWidth="3" opacity=".6" strokeLinecap="round" /></g> })}
      {marks && Array.from({ length: N }, (_, i) => [A, B].map((k) => { const p = i * T + k; return <path key={p} d={\`M\${p} -13 V0 M\${p} \${CLOTH} v13 M-13 \${p} H0 M\${CLOTH} \${p} h13\`} stroke={INDIGO} strokeWidth="8" strokeLinecap="round" /> }))}
    </g>
  )
}
/** A player's own thread on top of the white one. */
export const Sewn = ({ steps, colour, w = 13 }: { steps: Trip['steps']; colour: string; w?: number }) => { const d = route(steps); const { hex } = colourOf(colour); return <g fill="none"><path d={d} stroke="#0d1628" strokeWidth={w + 7} strokeLinejoin="round" /><path d={d} stroke={hex} strokeWidth={w} strokeDasharray="22 5" strokeLinejoin="round" /></g> }
/** A marker: a big coat button with the player's character. */
export const Button = ({ p, r = 27, out }: { p: PlayerView; r?: number; out?: boolean }) => <g opacity={out ? 0.75 : 1}><Counter p={p} r={r} fill={out ? '#6b7280' : THREAD} />{out && <path d={\`M\${-r * 0.75} \${-r * 0.75} L\${r * 0.75} \${r * 0.75}\`} stroke={RED} strokeWidth={r * 0.26} strokeLinecap="round" />}</g>
/** Runs its contents along a line when it first appears. Give it a new \`key\` for every move. */
export function Along({ d, ms, children }: { d: string; ms: number; children: ReactNode }) {
  const line = useRef<SVGPathElement>(null), body = useRef<SVGGElement>(null)
  useEffect(() => {
    const p = line.current, g = body.current
    if (!p || !g) return
    const all = p.getTotalLength(), from = performance.now()
    let id = 0
    const show = (t: number) => { const q = p.getPointAtLength(all * t); g.setAttribute('transform', \`translate(\${q.x} \${q.y})\`) }
    const step = () => { const t = reducedMotion() ? 1 : Math.min(1, (performance.now() - from) / ms); show(t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t)); if (t < 1) id = requestAnimationFrame(step) }
    step()
    return () => cancelAnimationFrame(id)
  }, [d, ms])
  return <><path ref={line} d={d} fill="none" /><g ref={body}>{children}</g></>
}
/** The Dragon tile, as an embroidered patch, 150 across. */
export const Dragon = () => (
  <g strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width={T - 4} height={T - 4} rx="7" fill={RED} stroke="#5d1a12" strokeWidth="4" /><rect x="11" y="11" width={T - 22} height={T - 22} rx="4" fill="none" stroke={THREAD} strokeWidth="3" strokeDasharray="9 6" />
    <g fill="none" stroke="#5d1a12" strokeWidth="25"><path d="M112 118 Q70 136 54 108 Q42 84 78 80 Q112 76 100 52" /></g>
    <path d="M112 118 Q70 136 54 108 Q42 84 78 80 Q112 76 100 52" fill="none" stroke="#F6D77A" strokeWidth="17" /><path d="M108 118 Q72 131 58 107 Q50 88 79 84 Q108 80 104 56" fill="none" stroke="#C98A2B" strokeWidth="4" strokeDasharray="3 8" />
    <path d="M112 128 l18 -12 l-16 -6Z" fill="#F6D77A" stroke="#5d1a12" strokeWidth="4" /><path d="M72 92 l-10 12 M96 74 l12 8 M66 116 l-12 6" stroke="#F6D77A" strokeWidth="7" />
    <path d="M118 46 Q112 28 92 30 L62 40 Q46 46 52 56 Q66 62 80 58 Q98 70 112 60Z" fill="#F6D77A" stroke="#5d1a12" strokeWidth="4" /><path d="M94 30 Q94 16 82 14 M108 34 Q114 20 106 14" stroke="#5d1a12" strokeWidth="6" fill="none" /><path d="M52 50 Q34 46 30 60" stroke={THREAD} strokeWidth="4" fill="none" /><circle cx="84" cy="42" r="6" fill="#16243F" /><path d="M56 54 H76" stroke="#5d1a12" strokeWidth="4" />
  </g>
)
`;export{e as default};