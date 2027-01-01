var e=`import { Avatar } from '../../../ui/avatars'
import { Say } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import { SIDE_NAMES, SIZE, type Public } from './engine'
import { Bed, Bloom, Card, CREAM, DEEP, INK, LEAF, SIDES } from './pieces'

const [W, H] = [96, 95]
const spot = (at: number) => ({ x: (at % SIZE) * W + W / 2, y: Math.floor(at / SIZE) * H + H / 2 })
/** A hundred beds under glass, with the sides and the last card on the right. */
export function Board({ board: b, players }: BoardProps<Public>) {
  const name = (id: string) => findPlayer(players, id).name
  const l = b.last
  const said = b.ending ? (b.ending.side === null ? 'It is a draw' : \`\${SIDE_NAMES[b.ending.side]} win!\`) : l ? l.text : \`\${name(b.turn)} starts\`
  const big = b.order.length > 6
  const tall = b.sides === 3 ? 176 : 232
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={\`\${b.order.map((id) => \`\${name(id)}, \${b.tally![id]}\`).join('. ')}. \${said}\`}>
      <g transform="translate(16 24)">
        <rect x="-12" y="-14" width={W * SIZE + 24} height={H * SIZE + 28} rx="22" fill={DEEP} stroke="#a9cdb4" strokeWidth="5" />
        {b.chips.map((_, at) => <g key={at} transform={\`translate(\${(at % SIZE) * W} \${Math.floor(at / SIZE) * H})\`}><Bed at={at} w={W} h={H} /></g>)}
        {b.chips.map((side, at) => side !== null && <g key={\`\${at}-\${side}\`} transform={\`translate(\${spot(at).x} \${spot(at).y})\`}><g className={l?.cell === at ? 'pop' : ''}><Bloom side={side} r={40} /></g></g>)}
        {b.sequences.map((q) => { const [a, z] = [spot(q.cells[0]!), spot(q.cells[4]!)]; return <g key={q.cells.join()} strokeLinecap="round"><path d={\`M\${a.x} \${a.y}L\${z.x} \${z.y}\`} stroke={INK} strokeWidth="23" /><path d={\`M\${a.x} \${a.y}L\${z.x} \${z.y}\`} stroke="#fff" strokeWidth="15" /><path d={\`M\${a.x} \${a.y}L\${z.x} \${z.y}\`} stroke={SIDES[q.side]} strokeWidth="8" /></g> })}
        {l?.cell != null && <g key={l.n} transform={\`translate(\${(l.cell % SIZE) * W} \${Math.floor(l.cell / SIZE) * H})\`}><rect className="glow" x="-1" y="-1" width={W + 2} height={H + 2} rx="12" fill="none" stroke="#fff" strokeWidth="8" /><rect x="-1" y="-1" width={W + 2} height={H + 2} rx="12" fill="none" stroke={INK} strokeWidth="2.5" /></g>}
      </g>
      <g transform="translate(1004 14)">
        <rect width="386" height="232" rx="22" fill={CREAM} stroke={DEEP} strokeWidth="5" />
        {l?.card ? <g key={l.n} className="pop" transform="translate(20 22)"><Card card={l.card} w={132} /></g> : <g transform="translate(20 22)"><rect width="132" height="185" rx="14" fill={LEAF} stroke={DEEP} strokeWidth="4" /><g transform="translate(66 92)"><Bloom side={2} r={44} /></g></g>}
        <Say x={166} y={14} w={210} h={204} size={said.length > 32 ? 30 : 34} colour={INK} font="var(--font-display)" weight={600}>{said}</Say>
      </g>
      {Array.from({ length: b.sides }, (_, side) => {
        const team = b.order.filter((id) => b.side[id] === side)
        const have = b.sequences.filter((q) => q.side === side).length
        const cols = team.length > 4 ? 3 : 2
        const alone = team.length === 1
        return (
          <g key={side} transform={\`translate(1004 \${262 + side * (tall + 12)})\`}>
            <rect width="386" height={tall} rx="22" fill={DEEP} stroke={SIDES[side]} strokeWidth="6" />
            <g transform="translate(46 44)"><Bloom side={side} r={29} /></g><text x="86" y="55" fontWeight="600" fontSize="26" fill="#fff" style={{ fontFamily: 'var(--font-display)' }}>{SIDE_NAMES[side]}</text>
            {Array.from({ length: b.need }, (_, i) => <g key={i} transform={\`translate(\${326 - (b.need - 1 - i) * 62} 44)\`}><rect x="-26" y="-20" width="52" height="40" rx="12" fill={i < have ? SIDES[side] : '#ffffff14'} stroke="#fff" strokeOpacity={i < have ? 1 : 0.4} strokeWidth="3" /><path d="M-17 0 H17" stroke={i < have ? '#fff' : '#ffffff66'} strokeWidth="5" strokeDasharray="1 8" strokeLinecap="round" /></g>)}
            <foreignObject x="12" y="80" width="362" height={tall - 88}><div style={{ display: 'grid', gridTemplateColumns: \`repeat(\${alone ? 1 : cols}, minmax(0, 1fr))\`, gap: 6, alignContent: 'center', height: '100%' }}>
              {team.map((id) => <div key={id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 8px', borderRadius: 14, color: b.turn === id ? INK : '#fff', background: b.turn === id ? '#fff' : '#ffffff18', font: \`700 \${alone ? 32 : big ? 24 : 27}px/1.1 var(--font-body)\` }}><span style={{ width: alone ? 58 : 40, height: alone ? 58 : 40, flexShrink: 0 }}><Avatar avatar={findPlayer(players, id).avatar} colour={findPlayer(players, id).colour} className="block h-full w-full" /></span><span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', paddingBlock: 2 }}>{name(id)}</span></div>)}
            </div></foreignObject>
          </g>
        )
      })}
      <Say x={1004} y={262 + b.sides * (tall + 12) - 4} w={386} h={b.sides === 3 ? 170 : 230} size={27} colour="#e4f0dd">{b.need === 1 ? 'One sequence of five wins' : 'Two sequences of five win'}<span style={{ opacity: 0.8, fontWeight: 500 }}>{b.deck} cards in the deck</span></Say>
    </svg>
  )
}
`;export{e as default};