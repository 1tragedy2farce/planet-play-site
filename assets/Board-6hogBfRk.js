var e=`import { plural } from '../../../shared/game'
import { Glide, Plate, Say } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import { cardName, type Public } from './engine'
import { METER, PLACES, ROLE, SKULL, TREASURE, TREASURES } from './island'
import { cell, FOAM, INK, Land, NIGHT, Pawn, Relic, ROSE, SAND, Ticket } from './pieces'

const C = 145, X0 = 270, Y0 = 122
const CORNER = [[0.6, 0.6], [5.4, 0.6], [0.6, 5.28], [5.38, 5.28]] as const
/** The island in the middle, a treasure in each corner, the crew on the left and the rising water on the right. */
export function Board({ board: b, players }: BoardProps<Public>) {
  const player = (id: string) => findPlayer(players, id)
  const name = (id: string) => player(id).name
  const l = b.last, over = !!b.end, w = b.waiting
  const title = over ? (b.end!.won ? 'You made it!' : 'The island wins') : b.swim.length ? \`\${name(w)} has to swim!\` : b.over5 ? \`\${name(w)} has too many cards\` : b.phase === 'draw' ? \`\${name(w)} draws Treasure cards\` : b.phase === 'flood' ? \`\${name(w)} draws Flood cards\` : \`\${name(w)}: \${plural(b.actions, 'action')} left\`
  const at = (p?: number) => (p === undefined ? '' : PLACES[p]!.name)
  const what = over ? b.end!.reason : !l ? 'Bring everybody home with four treasures' : l.type === 'flood' ? (b.tiles[l.place!]!.sunk ? \`\${at(l.place)} sinks for good\` : \`\${at(l.place)} is flooded\`) : l.type === 'draw' ? (l.card === 'rise' ? 'Waters Rise!' : \`\${name(l.playerId)} drew \${cardName(l.card!)}\`) : l.type === 'shore' ? \`\${name(l.playerId)} shored up \${at(l.place)}\` : l.type === 'move' ? \`\${name(l.who ?? l.playerId)} went to \${at(l.place)}\` : l.type === 'give' ? \`\${name(l.playerId)} gave \${name(l.who!)} a card\` : l.type === 'capture' ? \`\${name(l.playerId)} captured \${TREASURE[l.card as 'cup'].name}\` : l.type === 'swim' ? \`\${name(l.playerId)} swam to \${at(l.place)}\` : l.type === 'lift' ? \`Helicopter to \${at(l.place)}\` : \`\${name(l.playerId)} discarded \${cardName(l.card!)}\`
  const rowH = b.order.length > 3 ? 216 : 236, tick = 50
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={\`\${title}. \${what}. Water level \${b.water + 1}. \${plural(b.taken.length, 'treasure')} captured.\`}>
      <Say x={270} y={2} w={860} h={66} size={48} colour="#fff" font="var(--font-display)" weight={600}>{title}</Say>
      <Say x={270} y={68} w={860} h={42} size={27} colour="#FBECCB" weight={600}>{what}</Say>
      {TREASURES.map((t, i) => { const [x, y] = CORNER[i]!, own = b.taken.includes(t); return <g key={t} transform={\`translate(\${X0 + x * C} \${Y0 + y * C})\`}><circle r="62" fill={own ? '#0b212999' : SAND} stroke={own ? '#5fa3a3' : INK} strokeWidth="5" strokeDasharray={own ? '9 8' : undefined} /><g transform="scale(1.02)"><Relic t={t} grey={own} /></g><text y="88" textAnchor="middle" fontSize="22" fontWeight="700" fill="#FBECCB">{TREASURE[t].short}</text>{own && <g transform="translate(40 36)"><Pawn p={player(b.holder[t]!)} /></g>}</g> })}
      <g transform={\`translate(\${X0} \${Y0})\`}>
        {PLACES.map((_, p) => { const { x, y } = cell(b.spot[p]!, C), now = l?.place === p && ['flood', 'shore'].includes(l.type), t = b.tiles[p]!; return <g key={p} transform={\`translate(\${x} \${y})\`}><g key={now ? l!.n : \`\${t.flooded}\${t.sunk}\`} className={now ? 'pop' : undefined} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}><Land place={p} tile={t} /></g>{now && !over && !t.sunk && <rect className="glow" x="-72" y="-72" width="144" height="144" rx="12" fill="none" stroke="#fff" strokeWidth="6" />}</g> })}
        {b.order.map((id) => { const here = b.order.filter((o) => b.at[o] === b.at[id]), i = here.indexOf(id), { x, y } = cell(b.spot[b.at[id]!]!, C); return <Glide key={id} x={x + (i - (here.length - 1) / 2) * 34} y={y + 25 + (here.length > 2 && i % 2 ? 8 : 0)}><g transform="scale(1.08)">{!over && id === w && <ellipse className="glow" cy="2" rx="27" ry="11" fill="none" stroke="#fff" strokeWidth="6" />}<Pawn p={player(id)} /></g></Glide> })}
      </g>
      {b.order.map((id, i) => {
        const hand = [...b.hands[id]!].sort(), step = Math.min(45, 184 / Math.max(1, hand.length - 1))
        return <g key={id} transform={\`translate(10 \${118 + i * rowH})\`}>
          <rect y="22" width="256" height={rowH - 36} rx="14" fill="#0b2129c4" /><g transform="translate(128 28)"><Plate p={player(id)} w={256} h={54} round={12} active={!over && id === w} fill="#0b2129f0" ink="#fff" /></g>
          <text x="128" y="82" textAnchor="middle" fontSize="22" fontWeight="700" fill="#FFCB6B">{ROLE[b.roles[id]!].name}</text>
          {hand.length ? hand.map((c, j) => <g key={j} transform={\`translate(\${128 + (j - (hand.length - 1) / 2) * step} \${rowH > 220 ? 146 : 138}) scale(.62)\`}><Ticket c={c} /></g>) : <text x="128" y="146" textAnchor="middle" fontSize="21" fill="#A9D3CC">no cards</text>}
        </g>
      })}
      <g transform="translate(1150 118)">
        <rect width="240" height="566" rx="16" fill="#0b2129c4" /><text x="120" y="32" textAnchor="middle" fontSize="23" fontWeight="700" fill="#FBECCB">Water Meter</text>
        <rect x="26" y={48} width="74" height={tick * 10 + 2} rx="12" fill={SAND} stroke={INK} strokeWidth="4" />
        <rect x="32" style={{ transition: 'all 900ms ease' }} y={50 + (SKULL - Math.min(b.water, SKULL)) * tick} width="62" height={(Math.min(b.water, SKULL) + 1) * tick - 4} rx="8" fill="#1F7FA6" />
        <g transform="translate(63 74)" stroke={INK} strokeWidth="3"><path d="M-17 0 Q-17 -19 0 -19 Q17 -19 17 0 L12 7 V15 H-12 V7Z" fill="#fff" /><circle cx="-7" cy="-2" r="4.500" fill={INK} /><circle cx="7" cy="-2" r="4.500" fill={INK} /></g>
        {METER.map((n, i) => <g key={i} transform={\`translate(0 \${74 + (SKULL - i) * tick})\`}><path d="M26 -25 H100" stroke={INK} strokeWidth="2.500" opacity=".5" /><text x="63" y="10" textAnchor="middle" fontSize="29" fontWeight="800" fill={i <= b.water ? '#fff' : NIGHT}>{n}</text></g>)}
        <Glide x={104} y={74 + (SKULL - b.water) * tick}><path d="M0 0 L24 -17 V17Z" fill={ROSE} stroke={INK} strokeWidth="4" strokeLinejoin="round" /><text x="32" y="-1" fontSize="21" fontWeight="700" fill="#fff">{b.water >= SKULL ? 'Too late' : \`\${b.perTurn} cards\`}</text>{b.water < SKULL && <text x="32" y="22" fontSize="19" fontWeight="600" fill="#A9D3CC">a turn</text>}</Glide>
      </g>
      <g transform="translate(1150 700)">
        <rect width="240" height="288" rx="16" fill="#0b2129c4" />
        <text x="120" y="32" textAnchor="middle" fontSize="22" fontWeight="700" fill="#FBECCB">{b.drawn.length ? 'Drawn this turn' : 'Decks'}</text>
        {b.drawn.length ? b.drawn.map((c, i) => <g key={\`\${b.turns}-\${i}\`} className="pop" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}><g transform={\`translate(\${b.drawn.length > 1 ? 66 + i * 108 : 120} 112) scale(.94)\`}><Ticket c={c} /></g></g>) : <g transform="translate(120 112)"><path d="M-62 -36 h50 v72 h-50Z M12 -36 h50 v72 h-50Z" fill={NIGHT} stroke={FOAM} strokeWidth="4" strokeLinejoin="round" /><g transform="translate(-37 0) scale(.4)"><Relic t="cup" /></g><path d="M20 0 q6 -7 11 0 t11 0 t11 0" fill="none" stroke={FOAM} strokeWidth="4" /></g>}
        <text x="120" y="216" textAnchor="middle" fontSize="22" fontWeight="600" fill="#FBECCB">{plural(b.deck, 'Treasure card')}</text><text x="120" y="246" textAnchor="middle" fontSize="22" fontWeight="600" fill="#A9D3CC">{plural(b.flood, 'Flood card')}</text>
        {!over && b.phase === 'flood' && <text x="120" y="274" textAnchor="middle" fontSize="21" fontWeight="700" fill="#FFCB6B">{\`\${b.toFlood} still to flood\`}</text>}
      </g>
    </svg>
  )
}
`;export{e as default};