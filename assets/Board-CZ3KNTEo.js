var e=`import { colourOf } from '../../../shared/protocol'
import { Plate, Say, Travel } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import type { Public } from './engine'
import { CREAM, DEEP, Fan, GOLD, Marble, RED, TIN } from './pieces'
import { HOLES, POINTS } from './star'

const U = 33
const V = U * Math.sqrt(3)
const spot = (h: number) => ({ x: 700 + HOLES[h]!.x * U, y: 500 + HOLES[h]!.y * V })
/** The corners of the star, clockwise from the bottom point, \`g\` units outside the outer holes. */
const outline = (g: number) => Array.from({ length: 12 }, (_, i) => { const r = i % 2 ? 8 * U + g * 0.75 : 8 * V + g * 1.3, t = Math.PI / 2 + (i * Math.PI) / 6; return \`\${i ? 'L' : 'M'}\${(700 + r * Math.cos(t)).toFixed(1)} \${(500 + r * Math.sin(t)).toFixed(1)}\` }).join('') + 'Z'
/** Where the plate of the player at each point goes, clockwise from the bottom. */
const SEAT = [[1010, 946], [184, 822], [184, 178], [430, 54], [1216, 178], [1216, 822]] as const

/** A pressed-tin star in deep green and gold, with glass marbles. */
export function Board({ board: b, players }: BoardProps<Public>) {
  const last = b.last
  const now = findPlayer(players, b.turn)
  const said = b.winner ? \`\${findPlayer(players, b.winner).name} is across!\` : b.over ? 'The rounds are over' : \`\${now.name} to move\`
  const owner = (p: number) => b.order.find((id) => b.home[id] === p)
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={\`Chinese Checkers. \${said}\`}>
      {[[1330, 1000, 0], [70, 0, 180]].map(([x, y, r]) => <g key={x} transform={\`translate(\${x} \${y}) rotate(\${r}) scale(2)\`} opacity=".5"><Fan n={11} /></g>)}
      <path d={outline(48)} fill="#000" opacity=".45" transform="translate(6 14)" /><path d={outline(50)} fill={GOLD} stroke={GOLD} strokeWidth="10" strokeLinejoin="round" /><path d={outline(39)} fill={DEEP} /><path d={outline(32)} fill={TIN} stroke="#2d6d73" strokeWidth="3" />
      {POINTS.map((holes, p) => { const id = owner(p); const c = holes.map(spot); const t = (Math.PI / 2) + (p * Math.PI) / 3; const [a, m, z] = [t - Math.PI / 6, t, t + Math.PI / 6].map((k, i) => { const r = i === 1 ? 8 * V + 24 : 8 * U + 12; return \`\${700 + r * Math.cos(k)} \${500 + r * Math.sin(k)}\` }); return <g key={p}><path d={\`M\${a} L\${m} L\${z}Z\`} fill={id ? colourOf(findPlayer(players, id).colour).hex : '#fff'} opacity={id ? 0.36 : 0.05} /><path d={\`M\${a} L\${z}\`} stroke={GOLD} strokeWidth="4" opacity={c.length ? 0.7 : 0} /></g> })}
      <circle cx="700" cy="500" r="74" fill="none" stroke={GOLD} strokeWidth="3" opacity=".5" /><g opacity=".28">{[0, 60, 120, 180, 240, 300].map((r) => <g key={r} transform={\`translate(700 500) rotate(\${r}) scale(1.6)\`}><Fan n={5} /></g>)}</g>
      {HOLES.map((_, h) => { const { x, y } = spot(h); return <g key={h}><circle cx={x} cy={y} r="17" fill="#071b1f" stroke="#2f7077" strokeWidth="4" /></g> })}
      {last && last.path.slice(1).map((h, i) => { const a = spot(last.path[i]!), z = spot(h); return <path key={i} d={\`M\${a.x} \${a.y} L\${z.x} \${z.y}\`} stroke={CREAM} strokeWidth="7" strokeLinecap="round" strokeDasharray="2 14" opacity=".85" /> })}
      {last && <circle cx={spot(last.path[0]!).x} cy={spot(last.path[0]!).y} r="19" fill="none" stroke={CREAM} strokeWidth="5" />}
      {b.holes.map((id, h) => (id && h !== last?.path.at(-1) ? <g key={h} transform={\`translate(\${spot(h).x} \${spot(h).y}) scale(.6)\`}><Marble colour={findPlayer(players, id).colour} /></g> : null))}
      {last && b.holes[last.path.at(-1)!] && <Travel key={\`\${b.round}\${last.playerId}\${last.path}\`} path={last.path.map(spot)}><g transform="scale(.66)"><Marble colour={findPlayer(players, last.playerId).colour} /></g></Travel>}
      {b.order.map((id) => { const [x, y] = SEAT[b.home[id]!]!; const p = findPlayer(players, id); return <g key={id} transform={\`translate(\${x} \${y})\`}><Plate p={p} w={336} h={66} fill={DEEP} ink={CREAM} accent={GOLD} round={12} active={!b.over && b.turn === id} value={b.done[id]} /></g> })}
      <g transform="translate(1188 62)"><path d="M-196 -56 H196 L204 -44 V44 L196 56 H-196 L-204 44 V-44Z" fill={RED} stroke={GOLD} strokeWidth="5" /><Say x={-196} y={-52} w={392} h={104} size={35} colour={CREAM} font="var(--font-display)" weight={600}>{said}</Say></g>
      <Say x={16} y={890} w={330} h={100} size={27} colour="#c9dcd6" weight={600} align="left">{b.progress!.label}. The number shows marbles across.</Say>
    </svg>
  )
}
`;export{e as default};