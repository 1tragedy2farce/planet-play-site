var e=`import { useEffect, useRef, useState, type ReactNode } from 'react'
import { colourOf } from '../../shared/protocol'
import { HoleShape, RocketShape } from '../art'
import { AvatarShape, Glyph, SymbolPath } from '../../ui/avatars'
import { darken, inkOn, lighten, mix } from '../../ui/colour'
import { reducedMotion } from '../../ui/common'
import type { Theme } from '../../shared/game'
import { findPlayer, type BoardProps } from '../views'
import { RollingDie } from './Dice'
import type { ClimbMove, ClimbState, Link } from './engine'

const T = 100
/** Room at the left for the dice and for tokens that have not started, as a share of the board. */
const GUTTER = 0.215
export const centre = (space: number, side: number): [number, number] => {
  if (space <= 0) return [-side * T * GUTTER * 0.5, side * T - T / 2]
  const row = Math.floor((space - 1) / side)
  const k = (space - 1) % side
  return [(row % 2 ? side - 1 - k : k) * T + T / 2, (side - 1 - row) * T + T / 2]
}

/** The track itself; also used by the map editor in Planet Forge. */
export function ClimbTrack({ length, links, theme, children, onSpace, picked }: { length: number; links: Link[]; theme: Theme; children?: ReactNode; onSpace?: (n: number) => void; picked?: number | null }) {
  const side = Math.sqrt(length)
  const size = side * T
  const special = new Map(links.map((l) => [l.from, l]))
  const left = onSpace ? 12 : size * GUTTER
  const fillOf = (n: number) => {
    const base = mix(mix(theme.ground, theme.primary, 0.3), mix(theme.primary, theme.secondary, 0.6), (n - 1) / length)
    return n === length ? theme.accent : n % 2 ? darken(base, 0.17) : base
  }
  return (
    <svg viewBox={\`\${-left} -14 \${size + left + 14} \${size + 28}\`} className="h-full w-full" role={onSpace ? 'group' : 'img'} aria-label={\`Track of \${length} spaces\`}>
      <rect x="-10" y="-10" width={size + 20} height={size + 20} rx="26" fill="#090615" opacity=".7" />
      {Array.from({ length }, (_, i) => {
        const n = i + 1
        const [x, y] = centre(n, side)
        const fill = fillOf(n)
        const go = onSpace && (() => onSpace(n))
        return (
          <g key={n} {...(go ? { role: 'button', tabIndex: 0, 'aria-label': \`Space \${n}\`, onClick: go, onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go() } }, style: { cursor: 'pointer' } } : {})}>
            <rect x={x - 47} y={y - 47} width="94" height="94" rx="16" fill={darken(fill, 0.45)} />
            <rect x={x - 47} y={y - 47} width="94" height="87" rx="16" fill={fill} stroke={picked === n ? '#fff' : 'none'} strokeWidth="8" />
          </g>
        )
      })}
      <g transform={\`translate(\${centre(length, side).join(' ')})\`} pointerEvents="none"><path d="M4 32 V-26" stroke="#0A1024" strokeWidth="6" strokeLinecap="round" /><path d="M7 -27 L40 -14 7 0Z" fill="#FF4F62" stroke="#0A1024" strokeWidth="3" strokeLinejoin="round" /></g>
      <g pointerEvents="none">
        {[...special.values()].map((l) => {
          const [x1, y1] = centre(l.from, side)
          const [x2, y2] = centre(l.to, side)
          const up = l.to > l.from
          const bend = (up ? 0.1 : 0.2) * (l.from % 2 ? 1 : -1)
          const [mx, my] = [(x1 + x2) / 2 - (y2 - y1) * bend, (y1 + y2) / 2 + (x2 - x1) * bend]
          const path = \`M\${x1} \${y1} Q\${mx} \${my} \${x2} \${y2}\`
          const angle = (Math.atan2(my - y1, mx - x1) * 180) / Math.PI + 90
          return up ? (
            <g key={l.from}>
              <path d={path} fill="none" stroke="#0c2a22" strokeWidth="15" strokeLinecap="round" opacity=".5" />
              <path d={path} fill="none" stroke="#60E6B0" strokeWidth="9" strokeLinecap="round" opacity=".92" />
              <path d={path} fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeDasharray="1 15" />
              <circle cx={x2} cy={y2} r="15" fill="#60E6B0" stroke="#0c2a22" strokeWidth="4" />
              <g transform={\`translate(\${x1 + 6} \${y1 + 5}) rotate(\${angle}) scale(.66)\`}><RocketShape body="#fff" trim="#22B87E" /></g>
            </g>
          ) : (
            <g key={l.from}>
              <path d={path} fill="none" stroke="#0E0726" strokeWidth="13" strokeLinecap="round" opacity=".72" />
              <path d={path} fill="none" stroke="#C7B0FF" strokeWidth="4" strokeLinecap="round" strokeDasharray="13 12" />
              <path d={\`M\${x2 - 15} \${y2 - 9} L\${x2} \${y2 + 8} L\${x2 + 15} \${y2 - 9}\`} fill="none" stroke="#D9CBFF" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
              <g transform={\`translate(\${x1 + 8} \${y1 + 8}) scale(.92)\`}><HoleShape rim="#A78BFF" /></g>
            </g>
          )
        })}
        {/* Numbers go on last so no trail ever hides one. */}
        {Array.from({ length }, (_, i) => { const [x, y] = centre(i + 1, side); const f = fillOf(i + 1); return <text key={i} x={x - 39} y={y - 18} fontFamily="'Unbounded Variable'" fontWeight="700" fontSize={24} fill={inkOn(f)} stroke={f} strokeWidth="7" strokeLinejoin="round" paintOrder="stroke">{i + 1}</text> })}
      </g>
      {children}
    </svg>
  )
}

/** Walks a token space by space along the last move, then along any rocket or black hole. */
function useWalk(positions: Record<string, number>, last: ClimbMove | null, length: number) {
  const seen = useRef(last?.id ?? 0)
  const [walk, setWalk] = useState<{ id: string; at: number; glide: boolean } | null>(null)
  useEffect(() => {
    if (!last || last.id === seen.current) return
    seen.current = last.id
    if (reducedMotion()) return
    const total = last.dice.reduce((a, b) => a + b, 0)
    const path: number[] = []
    if (last.landed !== last.from) for (let i = 1, p = last.from, dir = 1; i <= total && p + dir <= length; i++) { p += dir; path.push(p); if (p === length) { if (!last.bounced) break; dir = -1 } }
    const timers = [setTimeout(() => setWalk({ id: last.playerId, at: last.from, glide: false }), 0)]
    path.forEach((at, i) => timers.push(setTimeout(() => setWalk({ id: last.playerId, at, glide: false }), 700 + i * 105)))
    const end = 700 + path.length * 105 + 120
    if (last.via) timers.push(setTimeout(() => setWalk({ id: last.playerId, at: last.to, glide: true }), end))
    timers.push(setTimeout(() => setWalk(null), end + (last.via ? 800 : 0)))
    return () => timers.forEach(clearTimeout)
  }, [last?.id])
  const at = { ...positions }
  // Until the first timer fires, hold the token where the move began.
  if (last && last.id !== seen.current && !reducedMotion()) at[last.playerId] = last.from
  if (walk) at[walk.id] = walk.at
  return { at, gliding: walk?.glide ? walk.id : null }
}

export function ClimbBoard({ board: b, players, theme }: BoardProps<ClimbState>) {
  const side = Math.sqrt(b.config.boardLength)
  const { at, gliding } = useWalk(b.positions, b.last, b.config.boardLength)
  const roller = b.last && findPlayer(players, b.last.playerId)
  const gutter = side * T * GUTTER
  return (
      <ClimbTrack length={b.config.boardLength} links={b.links} theme={theme}>
        {b.order.map((id, i) => {
          const p = findPlayer(players, id)
          const space = at[id] ?? 0
          const [x, y] = centre(space, side)
          const sharing = b.order.filter((o) => at[o] === space)
          const k = sharing.indexOf(id)
          const m = sharing.length
          // Off the board, tokens queue upwards; on it they fan out so none is hidden.
          const [ox, oy] = space === 0 ? [0, -i * 78] : m === 1 ? [0, 0] : [Math.cos((k / m) * 6.28 - 2.4) * 27, Math.sin((k / m) * 6.28 - 2.4) * 25]
          const s = space === 0 ? 0.72 : m === 1 ? 0.84 : 0.62
          const active = b.phase === 'roll' && b.order[b.turn] === id
          const c = colourOf(p.colour).hex
          return (
            <g key={id} style={{ transform: \`translate(\${x + ox}px, \${y + oy}px) scale(\${s})\`, transition: \`transform \${gliding === id ? '.75s cubic-bezier(.5,0,.3,1)' : '.13s linear'}\` }}>
              {active && <circle className="glow" r="60" fill="none" stroke="#fff" strokeWidth="8" />}
              <ellipse cy="8" rx="50" ry="49" fill="#03050f" opacity=".5" />
              <circle r="49" fill={darken(c, 0.7)} stroke={c} strokeWidth="8" />
              <g transform="translate(-39 -41) scale(.78)"><AvatarShape avatar={p.avatar} colour={p.colour} /></g>
              <g transform="translate(17 15)"><circle cx="14" cy="14" r="17" fill={lighten(c, 0.05)} stroke="#0A1024" strokeWidth="4" /><g transform="translate(5 5) scale(.9)"><SymbolPath colour={p.colour} fill={inkOn(c)} /></g></g>
            </g>
          )
        })}
        {b.last && roller && (
          <foreignObject x={-gutter} y="0" width={gutter - 22} height={gutter * 1.9}>
            <div className="flex h-full flex-col items-center" style={{ fontSize: side * 2.3 }}>
              <div className="flex w-full flex-col items-center gap-[.4em]">{b.last.dice.map((f, i) => <RollingDie key={i} face={f} rollId={b.last!.id} className="w-[5em]" />)}</div>
              <span className="mt-[.5em] flex max-w-full items-center gap-[.3em] font-bold leading-tight"><Glyph colour={roller.colour} /><span className="truncate">{roller.name}</span></span>
            </div>
          </foreignObject>
        )}
      </ClimbTrack>
  )
}
`;export{e as default};