var e=`import { colourOf } from '../../../shared/protocol'
import { Glide, Plate, Say, Travel } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import { type Public } from './engine'
import { CREAM, DARK, Die, Marble, placeOf, RED, star, Table } from './pieces'

const plates = (n: number) => (n > 4 ? 62 : 76)
/** The six-armed table fills the left. The die, the news and the players are on the right. */
export function Board({ board: b, players }: BoardProps<Public>) {
  const name = (id: string) => findPlayer(players, id).name
  const l = b.last
  const seats = Object.fromEntries(b.order.map((id) => [b.arms[id]!, findPlayer(players, id)]))
  const teams = new Set(b.order.map((id) => b.team[id])).size < b.order.length
  const said = b.phase === 'done' ? \`\${b.winners.map(name).join(' and ')} \${b.winners.length > 1 ? 'win' : 'wins'}!\` : l ? l.text : \`\${name(b.turn)} rolled highest and starts\`
  const h = plates(b.order.length)
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={\`\${b.order.map((id) => \`\${name(id)}: \${b.tally![id]}\`).join(', ')}. \${said}\`}>
      <g transform="translate(500 500) scale(.93)">
        <Table seats={seats} marbles={b.config.marbles} />
        {b.order.flatMap((id) => b.marbles[id]!.map((at, i) => {
          const p = placeOf(b.arms[id]!, at, i + (4 - b.config.marbles) / 2)
          const moving = l && l.playerId === id && l.marble === i && l.path.length > 1
          const body = <Marble p={findPlayer(players, id)} r={at >= 0 && at < 84 ? 23 : 21} glow={b.phase === 'move' && b.mover === id && at >= 0 && at < 84} {...(b.phase === 'move' && b.mover === id ? { tag: i + 1 } : {})} />
          return moving ? <Travel key={\`\${id}-\${i}-\${l.n}\`} ms={260} path={l.path.map((q) => placeOf(b.arms[id]!, q, i + (4 - b.config.marbles) / 2))}>{body}</Travel> : <Glide key={\`\${id}-\${i}\`} x={p.x} y={p.y}>{body}</Glide>
        }))}
      </g>
      <g transform="translate(1196 140)"><path d={star(132, 0.74)} fill={RED} stroke={CREAM} strokeWidth="6" strokeLinejoin="round" /><g key={b.rolls} className="pop"><Die face={b.die} size={108} /></g></g>
      <rect x="1000" y="276" width="392" height="180" rx="22" fill={CREAM} stroke={DARK} strokeWidth="6" /><Say x={1014} y={284} w={364} h={164} size={said.length > 48 ? 31 : 37} colour={DARK} font="var(--font-display)" weight={600}>{said}</Say>
      {b.order.map((id, i) => <g key={id} transform={\`translate(1196 \${500 + h / 2 + i * (h + 18)})\`}><Plate p={findPlayer(players, id)} w={384} h={h} fill={DARK} ink="#fff" accent={CREAM} active={b.phase !== 'done' && id === (b.phase === 'move' ? b.mover : b.turn)} value={b.tally![id]!.replace(' Home', '')} />{teams && <g transform={\`translate(-196 \${-h / 2 + 4})\`}><circle r="17" fill={CREAM} stroke={DARK} strokeWidth="4" /><text textAnchor="middle" y="9" fontSize="25" fontWeight="900" fill={DARK}>{'ABC'[b.team[id]!]}</text></g>}</g>)}
      {b.mover !== b.turn && b.phase !== 'done' && <Say x={1000} y={462} w={392} h={36} size={25} colour={colourOf(findPlayer(players, b.turn).colour).hex}>{\`\${name(b.turn)} rolls for \${name(b.mover)}\`}</Say>}
    </svg>
  )
}
`;export{e as default};