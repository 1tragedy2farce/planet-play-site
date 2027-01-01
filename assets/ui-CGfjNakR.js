var e=`import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { colourOf } from '../../shared/protocol'
import type { PlayerView } from '../../shared/protocol'
import { Avatar, Glyph } from '../../ui/avatars'
import { TICK } from './engine'

/* Drawing helpers shared by the tabletop games. Each game brings its own colours and pieces. */

/** Wrapped text inside an SVG, centred in its box. Text that would not fit is drawn smaller: down to 24 units, or 18 for a long name that is still too wide. */
export function Say({ x, y, w, h, size, colour, children, weight = 700, font = 'var(--font-body)', align = 'center' }: { x: number; y: number; w: number; h: number; size: number; colour: string; children: ReactNode; weight?: number; font?: string; align?: 'center' | 'left' }) {
  const box = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = box.current!
    const fit = () => {
      let n = size
      const over = () => { el.style.fontSize = \`\${n}px\`; return el.scrollHeight > h + 1 || el.scrollWidth > w + 1 }
      while (over() && n > 24) n = Math.max(24, n - 2)
      while (el.scrollWidth > w + 1 && n > 18) { n -= 1; over() }
    }
    fit()
    document.fonts.addEventListener('loadingdone', fit)
    return () => document.fonts.removeEventListener('loadingdone', fit)
  })
  return (
    <foreignObject x={x} y={y} width={w} height={h}>
      <div ref={box} style={{ height: '100%', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', alignContent: 'safe center', justifyItems: align === 'center' ? 'center' : 'start', textAlign: align, font: \`\${weight} \${size}px/1.15 \${font}\`, color: colour }}>{children}</div>
    </foreignObject>
  )
}

/** A name plate, centred on 0,0: the player's character, name and one short value. */
export function Plate({ p, w = 320, h = 62, value, active, fill, ink, accent, round = h / 2 }: { p: PlayerView; w?: number; h?: number; value?: ReactNode; active?: boolean; fill: string; ink: string; accent?: string; round?: number }) {
  const { hex } = colourOf(p.colour)
  return (
    <g>
      {active && <rect className="glow" x={-w / 2 - 8} y={-h / 2 - 8} width={w + 16} height={h + 16} rx={round + 8} fill="none" stroke={hex} strokeWidth="8" />}
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={round} fill={fill} stroke={hex} strokeWidth="4" />
      <foreignObject x={-w / 2 + 4} y={-h / 2 + 3} width={w - 8} height={h - 6}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9, height: '100%', color: ink, font: \`700 \${Math.min(29, h * 0.45)}px/1 var(--font-body)\` }}>
          <span style={{ width: h - 8, height: h - 8, flexShrink: 0 }}><Avatar avatar={p.avatar} colour={p.colour} className="block h-full w-full" /></span>
          <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', paddingBlock: 5 }}>{p.name}</span>
          {value !== undefined && <span style={{ paddingRight: 14, whiteSpace: 'nowrap', color: accent ?? ink }}>{value}</span>}
        </div>
      </foreignObject>
    </g>
  )
}

/** A player's character on a round counter, centred on 0,0. */
export const Counter = ({ p, r, fill = '#fff', children }: { p: PlayerView; r: number; fill?: string; children?: ReactNode }) => (
  <g>
    <circle r={r + 1} cy={r * 0.12} fill="#000" opacity=".35" />
    <circle r={r} fill={fill} stroke={colourOf(p.colour).hex} strokeWidth={r * 0.2} />
    <foreignObject x={-r * 0.88} y={-r * 0.88} width={r * 1.76} height={r * 1.76}><Avatar avatar={p.avatar} colour={p.colour} badge={false} className="block h-full w-full" /></foreignObject>
    {children}
  </g>
)

/** Slides its contents to a new place whenever x or y changes. */
export const Glide = ({ x, y, ms = 650, children }: { x: number; y: number; ms?: number; children: ReactNode }) => (
  <g style={{ transform: \`translate(\${x}px, \${y}px)\`, transition: \`transform \${ms}ms cubic-bezier(.4,.1,.3,1)\` }}>{children}</g>
)

/** Moves its contents along a row of places when it first appears. Give it a new \`key\` for every move. */
export function Travel({ path, ms = 320, children }: { path: { x: number; y: number }[]; ms?: number; children: ReactNode }) {
  const [i, setI] = useState(0)
  useEffect(() => { if (i >= path.length - 1) return; const t = setTimeout(() => setI(i + 1), i ? ms + 30 : 60); return () => clearTimeout(t) }, [i, path.length, ms])
  const { x, y } = path[Math.min(i, path.length - 1)]!
  return <Glide x={x} y={y} ms={ms}>{children}</Glide>
}

const PIPS: [number, number][][] = [[], [[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]]
/** The spots of a die in a 100 x 100 box centred on 0,0. */
export const Spots = ({ face, fill, r = 9.5, gap = 25 }: { face: number; fill: string; r?: number; gap?: number }) => <>{PIPS[face]?.map(([x, y], i) => <circle key={i} cx={x * gap} cy={y * gap} r={r} fill={fill} />)}</>

/** The calm message a phone shows while others play. */
export const Waiting = ({ children }: { children: ReactNode }) => <p className="px-2 text-center text-lg leading-snug text-(--soft)" role="status">{children}</p>

/** A player's own symbol, centred on 0,0. */
export const Mark = ({ colour, r, fill }: { colour: string; r: number; fill: string }) => <svg x={-r} y={-r} width={r * 2} height={r * 2} viewBox="0 0 20 20"><Glyph colour={colour} fill={fill} className="" /></svg>

/** Whole seconds left. The game only says so every few seconds, so this counts down smoothly in between. \`key\` names the turn or round. */
export function useSeconds(left: number, key: string | number): number {
  const [now, setNow] = useState(left)
  useEffect(() => {
    const from = Date.now()
    const show = () => setNow(Math.max(0, left - Math.min(TICK, (Date.now() - from) / 1000)))
    show()
    const timer = setInterval(show, 200)
    return () => clearInterval(timer)
  }, [left, key])
  return Math.ceil(now)
}
export const clock = (seconds: number) => \`\${Math.floor(seconds / 60)}:\${String(seconds % 60).padStart(2, '0')}\`
`;export{e as default};