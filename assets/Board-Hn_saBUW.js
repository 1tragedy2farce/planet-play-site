var e=`import { plural } from '../../../shared/game'
import { Plate, Say } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import { sinkable, type Public } from './engine'
import { Creature, Find, HexRing, INK, LAVA, SAND, Scene, spot } from './pieces'

const DOES: Record<Public['phase'], string> = { people: 'puts people on the island', boats: 'puts out a boat', move: 'moves', sink: 'sinks a land piece', roll: 'rolls the die', beast: 'may move a creature', defend: 'may play a message', done: '' }
/** The bay from above, with the island in the middle and a safe island in every corner. */
export function Board({ board: b, players }: BoardProps<Public>) {
  const player = (id: string) => findPlayer(players, id)
  const who = b.phase === 'defend' ? b.attack!.asked[0]! : b.turn
  const over = b.phase === 'done'
  const setup = b.phase === 'people' || b.phase === 'boats'
  const said = over ? b.ending! : \`\${player(who).name} \${DOES[b.phase]}\`
  const near = b.phase === 'sink' ? sinkable(b.land) : []
  const l = b.last
  const beast = b.phase === 'beast' && b.die
  /** The turn may be over already when nothing on the board fits the die, so the words tell which side came up. */
  const rolled = b.die ?? (/rolls a/.test(l.text) ? (['shark', 'whale', 'serpent'] as const).find((k) => l.text.includes(k)) : undefined)
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={\`\${b.order.map((id) => \`\${player(id).name}: \${b.saved[id]} safe\`).join('. ')}. \${plural(Object.keys(b.land).length, 'land piece')} left. \${said}\`}>
      <g transform="translate(538 500) scale(.985)">
        <Scene b={b} players={players} sunk={<>
          {near.map((n) => <HexRing key={n} n={n} stroke="#fff" w={4} />)}
          {l.at !== null && !over && <HexRing key={\`l\${l.n}\`} n={l.at} stroke="#FFE27A" w={6} />}
          {beast && Object.entries(b.creatures).flatMap(([i, c]) => (c.kind === beast ? [<HexRing key={i} n={c.at} stroke="#FFE27A" glow />] : []))}
          {b.attack && <HexRing n={b.attack.to} stroke={LAVA} w={9} glow />}
          {l.from !== undefined && l.at !== null && <path key={\`f\${l.n}\`} d={\`M\${spot(l.from).x} \${spot(l.from).y} L\${spot(l.at).x} \${spot(l.at).y}\`} stroke="#FFE27A" strokeWidth="7" strokeDasharray="4 14" strokeLinecap="round" />}
        </>} />
        {l.under && l.at !== null && l.under !== 'message' && !over && <g key={\`u\${l.n}\`} transform={\`translate(\${spot(l.at).x} \${spot(l.at).y})\`}>{l.under === 'whirlpool' && <g className="pop" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}><Find under="whirlpool" /></g>}</g>}
      </g>
      <Say x={1086} y={14} w={308} h={156} size={38} colour="#fff" font="var(--font-display)" weight={600}>{said}</Say>
      <g transform="translate(1240 256)">
        <rect x="-150" y="-74" width="300" height="148" rx="18" fill={SAND} stroke={INK} strokeWidth="4" />
        {l.under ? <g key={l.n} className="pop" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}><g transform="translate(-88 0) scale(.9)"><Find under={l.under} /></g></g> : rolled ? <g transform="translate(-90 4)"><rect x="-44" y="-48" width="88" height="88" rx="16" fill="#fff" stroke={INK} strokeWidth="4" /><g transform="translate(-1 4) scale(.84)"><Creature kind={rolled} /></g></g> : null}
        <Say x={l.under || rolled ? -36 : -140} y={-70} w={l.under || rolled ? 180 : 280} h={140} size={25} colour={INK} weight={700}>{l.text}</Say>
      </g>
      {!setup && !over && <g transform="translate(1240 366)"><text textAnchor="middle" fontSize="25" fontWeight="700" fill={SAND}>{b.phase === 'move' ? \`\${plural(b.points, 'move')} left\` : b.next ? \`Next to sink: \${b.next === 'forest' ? 'forest' : b.next === 'beach' ? 'beach' : 'mountains'}\` : ''}</text></g>}
      {b.order.map((id, i) => {
        const left = b.people.filter((p) => p.owner === id && ['land', 'sea', 'boat'].includes(p.place.on)).length
        const points = b.people.reduce((n, p) => n + (p.owner === id && p.place.on === 'safe' ? (p.value ?? 0) : 0), 0)
        const note = setup ? (b.phase === 'people' ? \`\${plural(b.ready[id]!, 'person', 'people')} to place\` : \`\${plural(2 - b.boatsPut[id]!, 'boat')} to put out\`) : over ? \`\${plural(points, 'point')}, \${b.saved[id]} safe\` : \`\${b.saved[id]} safe, \${left} to save\`
        return (
          <g key={id} transform={\`translate(1240 \${436 + i * 146})\`}>
            <Plate p={player(id)} w={300} h={64} active={!over && id === who} fill="#0b2530ee" ink="#fff" round={14} />
            <text y="62" x="-146" fontSize="26" fontWeight="600" fill="#fff">{note}</text>
            {!over && b.messages[id]! > 0 && <g transform="translate(118 54)"><g transform="scale(.5)"><Find under="message" /></g><text x="26" y="9" fontSize="25" fontWeight="800" fill="#fff">{b.messages[id]}</text></g>}
          </g>
        )
      })}
    </svg>
  )
}
`;export{e as default};