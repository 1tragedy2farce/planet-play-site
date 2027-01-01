var e=`import { colourOf } from '../../../shared/protocol'
import { Avatar } from '../../../ui/avatars'
import { clock, Say, Travel } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import { SIDE, type Public } from './engine'
import { kindOf, sideOf, type Kind, type Side } from './moves'
import { DARK, GOLD, IVORY, Knot, LIGHT, NIGHT, Piece } from './pieces'

const Q = 108
const [BX, BY] = [72, 62]
const VALUE: Record<Kind, number> = { q: 5, r: 4, b: 3, n: 2, p: 1, k: 0 }
const spot = (q: number) => ({ x: BX + (q % 8) * Q + Q / 2, y: BY + (7 - (q >> 3)) * Q + Q / 2 })

/** The board on a carved oak table. Players, clocks and the written moves stand beside it. */
export function Board({ board: b, players }: BoardProps<Public>) {
  const last = b.last
  const side = (s: Side) => {
    const p = findPlayer(players, b.sides[s])
    const active = !b.over && (b.offer === null ? b.turn === s : b.offer !== s)
    const took = [...b.lost].filter((c) => sideOf(c) !== s).sort((x, y) => VALUE[kindOf(y)] - VALUE[kindOf(x)])
    const low = b.config.clock !== 'none' && b.left[s] < 30
    return (
      <g key={s} transform={\`translate(1016 \${s ? 40 : 706})\`}>
        <rect width="352" height="254" rx="10" fill={active ? '#2f4651' : '#1e2f38'} stroke="#51666f" strokeWidth="2" />{active && <rect className="glow" width="352" height="254" rx="10" fill="none" stroke={GOLD} strokeWidth="7" />}
        <foreignObject x="18" y="18" width="84" height="84"><Avatar avatar={p.avatar} colour={p.colour} className="block h-full w-full" /></foreignObject>
        <text x="116" y="54" fontSize="33" fontWeight="700" fill={IVORY} textLength={p.name.length > 12 ? 216 : undefined} lengthAdjust="spacingAndGlyphs">{p.name}</text>
        <text x="116" y="90" fontSize="26" fill="#b9c9cc">{SIDE[s]}{b.check !== null && b.turn === s ? ', in check' : ''}</text>
        <rect x="116" y="100" width="120" height="5" fill={colourOf(p.colour).hex} />
        {b.config.clock !== 'none' && <text x="334" y={took.length > 8 ? 146 : 152} textAnchor="end" fontSize="46" fontWeight="700" fill={low ? '#ff9a7a' : IVORY} style={{ fontVariantNumeric: 'tabular-nums' }}>{clock(b.left[s])}</text>}
        {took.map((c, i) => <g key={i} transform={\`translate(\${36 + (i % 9) * 34} \${i < 9 ? 184 : 226}) scale(.44)\`}><Piece kind={kindOf(c)} side={sideOf(c)!} /></g>)}
      </g>
    )
  }
  const lines = Array.from({ length: Math.ceil(b.line.length / 2) }, (_, i) => b.line.slice(i * 2, i * 2 + 2)).slice(-6)
  const said = b.over ? (b.over.winner === null ? 'Draw' : \`\${SIDE[b.over.winner]} wins\`) : b.offer !== null ? \`\${SIDE[b.offer]} offers a draw\` : b.check !== null ? 'Check!' : \`\${SIDE[b.turn]} to move\`
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={\`Chess. \${said}\`}>
      <rect x="22" y="18" width="972" height="972" rx="16" fill="#000" opacity=".4" />
      <rect x="14" y="8" width="972" height="972" rx="16" fill="#3a2418" /><rect x="24" y="18" width="952" height="952" rx="10" fill="none" stroke="#8a5a38" strokeWidth="3" />
      <g opacity=".55">{[0, 1, 2, 3].map((k) => <g key={k} transform={\`rotate(\${k * 90} \${BX + 4 * Q} \${BY + 4 * Q}) translate(\${BX + 32} \${BY - 24})\`}><Knot n={20} colour="#8a5a38" back="#3a2418" /></g>)}</g>
      <rect x={BX - 5} y={BY - 5} width={Q * 8 + 10} height={Q * 8 + 10} fill="#8a5a38" />
      {Array.from({ length: 64 }, (_, q) => {
        const { x, y } = spot(q)
        const dark = ((q % 8) + (q >> 3)) % 2 === 0
        const hot = last && (q === last.from || q === last.to)
        return <g key={q}><rect x={x - Q / 2} y={y - Q / 2} width={Q} height={Q} fill={dark ? DARK : LIGHT} /><path d={\`M\${x - Q / 2 + 6} \${y - 20 + (q % 5) * 9} q30 -7 52 0 t44 -2\`} stroke={dark ? '#5c737d' : '#cbbf9f'} strokeWidth="3" fill="none" />{hot && <rect x={x - Q / 2} y={y - Q / 2} width={Q} height={Q} fill={GOLD} opacity=".5" />}</g>
      })}
      {Array.from({ length: 8 }, (_, i) => <g key={i} fontSize="27" fontWeight="700" fill={IVORY} textAnchor="middle"><rect x={BX + i * Q + Q / 2 - 17} y={BY + 8 * Q + 8} width="34" height="34" fill="#3a2418" /><text x={BX + i * Q + Q / 2} y={BY + 8 * Q + 34}>{'abcdefgh'[i]}</text><rect x={BX - 44} y={BY + i * Q + Q / 2 - 18} width="34" height="36" fill="#3a2418" /><text x={BX - 27} y={BY + i * Q + Q / 2 + 9}>{8 - i}</text></g>)}
      {b.check !== null && <circle cx={spot(b.check).x} cy={spot(b.check).y} r="50" fill="#d2452f" opacity=".75" className="glow" />}
      {[...b.board].map((c, q) => c === ' ' || q === last?.to ? null : <g key={q} transform={\`translate(\${spot(q).x} \${spot(q).y}) scale(1.04)\`}><Piece kind={kindOf(c)} side={sideOf(c)!} /></g>)}
      {last && <Travel key={\`\${b.progress!.text}\${last.side}\${last.from}\${last.to}\`} path={[spot(last.from), spot(last.to)]} ms={500}><g transform="scale(1.04)"><Piece kind={kindOf(b.board[last.to]!)} side={last.side} /></g></Travel>}
      {side(1)}{side(0)}
      <g transform="translate(1016 312)">
        <rect width="352" height="376" rx="10" fill={NIGHT} stroke="#51666f" strokeWidth="2" />
        <Say x={10} y={12} w={332} h={92} size={38} colour={b.check !== null && !b.over ? '#ff9a7a' : GOLD} font="var(--font-display)" weight={600}>{said}</Say>
        <rect x="24" y="106" width="304" height="2" fill="#51666f" />
        {lines.map((l, i) => { const n = Number(b.progress!.text) - lines.length + 1 + i; return <g key={n} fontSize="29" fill={i === lines.length - 1 ? IVORY : '#a9babf'} fontWeight="600"><text x="72" y={148 + i * 41} textAnchor="end" fill="#8fa2a8">{n}.</text><text x="92" y={148 + i * 41}>{l[0]}</text><text x="216" y={148 + i * 41}>{l[1]}</text></g> })}
        {!lines.length && <Say x={24} y={120} w={304} h={200} size={28} colour="#a9babf" weight={500}>The moves will be written here.</Say>}
      </g>
    </svg>
  )
}
`;export{e as default};