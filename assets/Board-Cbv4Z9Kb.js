var e=`import { Avatar } from '../../../ui/avatars'
import { Say, Travel } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import { dark, isKing, SIDE, sideOf, squareName, type Public, type Side } from './engine'
import { CREAM, Gingham, Man, NAVY, RED } from './pieces'

const Q = 109
const [BX, BY] = [264, 64]
const spot = (q: number) => ({ x: BX + (q % 8) * Q + Q / 2, y: BY + Math.floor(q / 8) * Q + Q / 2 })

/** A painted board on a gingham tablecloth, with a jar of lemonade's worth of room on both sides. */
export function Board({ board: b, players }: BoardProps<Public>) {
  const side = (s: Side) => {
    const p = findPlayer(players, b.sides[s])
    const active = b.turn === s && !b.over
    const took = 12 - b.left[1 - s]!
    return (
      <g key={s} transform={\`translate(\${s ? 1172 : 14} \${s ? 420 : 40})\`}>
        <g transform="translate(6 10)"><path d={TAG} fill="#000" opacity=".25" /></g><path d={TAG} fill={CREAM} stroke="#c9b083" strokeWidth="4" />{active && <path className="glow" d={TAG} fill="none" stroke={RED} strokeWidth="10" />}
        <foreignObject x="58" y="30" width="98" height="98"><Avatar avatar={p.avatar} colour={p.colour} className="block h-full w-full" /></foreignObject>
        <text x="107" y="166" textAnchor="middle" fontSize="28" fontWeight="700" fill={NAVY} textLength={p.name.length > 11 ? 180 : undefined} lengthAdjust="spacingAndGlyphs">{p.name}</text>
        <g transform="translate(62 232) scale(.8)"><Man side={s} /></g><text x="108" y="248" fontWeight="600" fontSize="54" fill={NAVY} style={{ fontFamily: 'var(--font-display)' }}>{b.left[s]}</text>
        <Say x={10} y={280} w={194} h={76} size={27} colour={active ? '#a8241c' : '#6b5a45'}>{b.over ? (b.over.winner === s ? 'Winner!' : '') : active ? (b.must ? 'Has to jump' : 'To move') : SIDE[s]}</Say>
        {Array.from({ length: took }, (_, i) => <g key={i} transform={\`translate(\${32 + (i % 6) * 30} \${388 + Math.floor(i / 6) * 40}) scale(.34)\`}><Man side={(1 - s) as Side} /></g>)}
        <text x="107" y="476" textAnchor="middle" fontSize="25" fontWeight="600" fill="#6b5a45">{took} captured</text>
      </g>
    )
  }
  const last = b.last
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={\`Black has \${b.left[0]} checkers, White \${b.left[1]}\`}>
      <defs><Gingham id="ck-cloth" s={40} /></defs>
      <path d="M-40 14 H1440 V986 H-40Z" fill="url(#ck-cloth)" /><path d="M-40 14 H1440 M-40 986 H1440" stroke={CREAM} strokeWidth="14" strokeDasharray="26 12" />
      <rect x={BX - 36} y={BY - 34} width={Q * 8 + 84} height={Q * 8 + 86} rx="16" fill="#000" opacity=".28" />
      <rect x={BX - 44} y={BY - 44} width={Q * 8 + 88} height={Q * 8 + 88} rx="16" fill={NAVY} /><rect x={BX - 32} y={BY - 32} width={Q * 8 + 64} height={Q * 8 + 64} rx="8" fill="none" stroke="#e9b23f" strokeWidth="4" />
      {Array.from({ length: 64 }, (_, q) => { const { x, y } = spot(q); return <g key={q}><rect x={x - Q / 2} y={y - Q / 2} width={Q} height={Q} fill={dark(q) ? '#a83a30' : '#f2dfb8'} />{last?.path.includes(q) && <rect x={x - Q / 2} y={y - Q / 2} width={Q} height={Q} fill="#e9b23f" opacity=".45" />}{dark(q) && <text x={x - Q / 2 + 7} y={y - Q / 2 + 25} fontSize="24" fontWeight="600" fill="#f6c9b0" opacity=".75">{squareName(q)}</text>}</g> })}
      {b.cells.map((c, q) => (c && q !== last?.path.at(-1) ? <g key={q} transform={\`translate(\${spot(q).x} \${spot(q).y}) scale(1.1)\`}><Man side={sideOf(c)!} king={isKing(c)} /></g> : null))}
      {last && <Travel key={\`\${last.path}\${b.left}\${b.turn}\`} path={last.path.map(spot)}><g transform="scale(1.1)"><Man side={last.side} king={isKing(b.cells[last.path.at(-1)!]!)} /></g></Travel>}
      {side(0)}{side(1)}
    </svg>
  )
}
const TAG = 'M26 0 H188 L214 26 V470 Q214 496 188 496 H26 Q0 496 0 470 V26Z'
`;export{e as default};