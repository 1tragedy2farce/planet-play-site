var e=`import { colourOf } from '../../../shared/protocol'
import { darken, mix } from '../../../ui/colour'
import { Glide, Mark, Plate, Say } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import { CARD_TEXT, movesFor, type Public } from './engine'
import { HOME, SAFE, SLIDES, START, TRACK } from './moves'
import { CREAM, HEDGE, Invite, InviteBack, LAWN, Pawn, Rose } from './pieces'

const U = 62.5
/** Turns a place given along (u) and in from (v) one side of the lawn into board coordinates. Side 0 is at the top. */
function turn(side: number, u: number, v: number) {
  let [x, y] = [(u + 0.5) * U - 500, (v + 0.5) * U - 500]
  for (let i = 0; i < side; i++) [x, y] = [-y, x]
  return { x: x + 500, y: y + 500 }
}
const four = (i: number, d: number) => [i % 2 ? d : -d, i > 1 ? d : -d] as const
function spot(side: number, at: number, i: number) {
  if (at === START || at === HOME) { const c = at === START ? turn(side, 4.2, 2.35) : turn(side, 2, 7.1); const [dx, dy] = four(i, 27); return { x: c.x + dx, y: c.y + dy } }
  return at >= SAFE ? turn(side, 2, at - SAFE + 1) : turn(Math.floor(at / 15), at % 15, 0)
}

/** A croquet lawn: a chalked track round the edge, flower beds in the corners and the invitation card in the middle. */
export function Board({ board: b, players }: BoardProps<Public>) {
  const owner = (side: number) => b.order.find((id) => b.sides[id] === side)
  const tint = (side: number) => { const id = owner(side); return id ? colourOf(findPlayer(players, id).colour).hex : ['#b9a98c', '#a7a39b', '#c9b7a0', '#9fa88f'][side]! }
  const can = b.phase === 'move' && b.card !== null ? new Set(movesFor(b, b.turn, b.card).flatMap((m) => (m.type === 'split' ? [m.pawn, m.pawn2] : [m.pawn]))) : new Set<number>()
  const show = b.last ? b.last.card : null
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={b.last?.note ?? 'Beg Pardon!'}>
      <rect width="1000" height="1000" rx="26" fill={LAWN} />{Array.from({ length: 5 }, (_, i) => <rect key={i} x={62 + i * 194} y="0" width="97" height="1000" fill="#7eb468" opacity=".6" />)}
      {Array.from({ length: TRACK }, (_, i) => { const p = turn(Math.floor(i / 15), i % 15, 0); return <rect key={i} x={p.x - U / 2 + 2.5} y={p.y - U / 2 + 2.5} width={U - 5} height={U - 5} rx="9" fill={CREAM} stroke="#d8c8a0" strokeWidth="2" /> })}
      {[0, 1, 2, 3].map((side) => {
        const hex = tint(side)
        const id = owner(side)
        return (
          <g key={side} transform={\`rotate(\${side * 90} 500 500)\`}>
            {SLIDES.filter((s) => s.side === side).map((s) => { const [x, y, w] = [(s.from % 15) * U, U / 2, (s.length - 1) * U]; return <g key={s.from}><rect x={x + 15} y={y - 14} width={w + 30} height="28" rx="14" fill={hex} stroke={darken(hex, 0.35)} strokeWidth="2.500" /><path d={\`M\${x + 10} \${y - 25} L\${x + 50} \${y} L\${x + 10} \${y + 25}Z\`} fill={hex} stroke={darken(hex, 0.35)} strokeWidth="2.500" strokeLinejoin="round" /><circle cx={x + w + U / 2} cy={y} r="23" fill={hex} stroke={darken(hex, 0.35)} strokeWidth="2.500" /></g> })}
            {[1, 2, 3, 4, 5].map((v) => <rect key={v} x={2 * U + 2.5} y={v * U + 2.5} width={U - 5} height={U - 5} rx="9" fill={mix(CREAM, hex, 0.55)} stroke={darken(hex, 0.3)} strokeWidth="2.500" />)}
            <circle cx={2.5 * U} cy={7.6 * U} r="69" fill={hex} stroke={CREAM} strokeWidth="6" /><circle cx={2.5 * U} cy={7.6 * U} r="60" fill={darken(hex, 0.35)} />
            <path d={\`M\${4.5 * U - 24} \${U - 2} h48 v44 h-48Z\`} fill={hex} /><circle cx={4.7 * U} cy={2.85 * U} r="69" fill={hex} stroke={CREAM} strokeWidth="6" /><circle cx={4.7 * U} cy={2.85 * U} r="60" fill={mix(hex, CREAM, 0.6)} />
            <circle cx={4.5 * U} cy={0.5 * U} r="24" fill="none" stroke={darken(hex, 0.2)} strokeWidth="5" />
            {id && <g transform={\`translate(\${2.5 * U} \${7.6 * U}) rotate(\${-side * 90})\`}><Mark colour={findPlayer(players, id).colour} r={30} fill={mix(hex, CREAM, 0.4)} /></g>}
          </g>
        )
      })}
      {[0, 1, 2, 3].map((side) => { const [s, h] = [turn(side, 4.2, 2.35), turn(side, 2, 7.1)]; const ink = HEDGE; const off = [[0, 98], [-98, 0], [0, -86], [98, 0]][side]!; return <g key={side} fontSize="28" textAnchor="middle" fill={ink} fontWeight="800" stroke="#8fc278" strokeWidth="6" paintOrder="stroke">{side % 2 === 0 ? <><text x={s.x + 30} y={s.y + off[1]!}>Start</text><text x={h.x} y={h.y + off[1]!}>Home</text></> : <><text x={s.x} y={s.y + 98}>Start</text><text x={h.x} y={h.y + (side === 1 ? 98 : 98)}>Home</text></>}</g> })}
      {[[690, 330], [672, 650], [322, 330], [330, 668]].map(([x, y], i) => <g key={i} transform={\`translate(\${x} \${y}) scale(.5)\`} opacity=".9"><Rose fill={i % 2 ? '#fff3d6' : '#e7859c'} /></g>)}
      <g transform="translate(500 440)"><g transform="translate(-100 0) rotate(-5) scale(.84)"><InviteBack /></g>{show !== null && <g transform="translate(92 0) rotate(3)"><g key={b.last!.n} className="land"><Invite card={show} /></g></g>}</g>
      <rect x="318" y="598" width="364" height="116" rx="20" fill={CREAM} stroke={HEDGE} strokeWidth="4" /><Say x={330} y={602} w={340} h={108} size={26} colour={HEDGE}>{b.last?.note ?? \`\${findPlayer(players, b.turn).name} goes first\`}</Say>
      {b.order.flatMap((id) => b.pawns[id]!.map((at, i) => { const go = id === b.turn && can.has(i); return <Glide key={\`\${id}-\${i}\`} {...spot(b.sides[id]!, at, i)} ms={750}>{go && <circle className="glow" r="37" fill="none" stroke="#fff" strokeWidth="9" />}<Pawn p={findPlayer(players, id)} n={i + 1} r={at === START || at === HOME ? 24 : 27} /></Glide> }))}

      <g transform="translate(1208 0)">
        <text y="74" textAnchor="middle" fontWeight="600" fontSize="45" fill="#f0c04c" style={{ fontFamily: 'var(--font-display)' }}>Beg Pardon!</text>
        <rect x="-178" y="108" width="356" height="188" rx="20" fill={HEDGE} stroke="#86a682" strokeWidth="3" /><Say x={-164} y={112} w={328} h={180} size={30} colour={CREAM}>{show !== null ? CARD_TEXT[show] : 'Draw a card to begin. A 1 or a 2 brings a pawn out.'}</Say>
        {b.order.map((id, i) => <g key={id} transform={\`translate(0 \${370 + i * 146})\`}><Plate p={findPlayer(players, id)} w={350} h={70} active={b.turn === id && b.phase !== 'done'} fill={HEDGE} ink="#fff" accent="#f0c04c" value={b.points && b.phase === 'done' ? b.points[id] : undefined} />{[0, 1, 2, 3].map((k) => <circle key={k} cx={-96 + k * 64} cy="66" r="18" fill={b.pawns[id]!.filter((p) => p === HOME).length > k ? colourOf(findPlayer(players, id).colour).hex : '#0e1f15'} stroke="#86a682" strokeWidth="4" />)}</g>)}
      </g>
    </svg>
  )
}
`;export{e as default};