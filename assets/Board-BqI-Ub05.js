var e=`import { plural } from '../../../shared/game'
import { Glide, Plate, Say } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import { alive, pathOf, type Public } from './engine'
import { Along, Back, Button, Cloth, corner, Dragon, RED, route, Sewn, THREAD, Tile, where } from './pieces'

/** The cloth. Every tile stays where it was laid, and each player's own path is sewn over it in their colour. */
export function Board({ board: b, players }: BoardProps<Public>) {
  const player = (id: string) => findPlayer(players, id)
  const name = (id: string) => player(id).name
  const live = alive(b)
  const l = b.last
  const over = b.phase === 'done'
  const said = over ? (b.winners.length === 1 ? \`\${name(b.winners[0]!)} wins\` : 'Shared win') : b.phase === 'swap' ? \`\${name(b.turn)} may swap tiles\` : \`\${name(b.turn)} to go\`
  const gone = l?.trips.filter((t) => !t.end) ?? []
  const what = b.phase === 'start' ? 'Choose a start mark at the edge' : !l ? 'Lay a tile and follow the path' : gone.length ? \`\${gone.map((t) => name(t.id)).join(' and ')} \${gone.length === 1 ? (gone[0]!.met ? 'ran into a path' : 'went over the edge') : gone.some((t) => t.met) ? 'ran into each other' : 'went over the edge'}\` : \`\${name(l.playerId)} laid a tile\`
  const steps = Object.fromEntries(b.order.map((id) => [id, pathOf(b, id)]))
  const gap = b.order.length > 6 ? 82 : 92
  /** Where a marker stands now: at the next open square, or where its path ended. */
  const place = (id: string) => { const s = steps[id]!, e = s[s.length - 1]; return b.spots[id] ? where(b.spots[id]!) : e ? where({ cell: e.cell, point: e.to }) : b.starts[id] ? where(b.starts[id]!) : null }
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={\`\${plural(b.laid, 'tile')} on the board. Still in: \${live.map(name).join(', ') || 'nobody'}. \${said}\`}>
      <g transform="translate(48 50)">
        <Cloth />
        {b.board.map((t, c) => t && <g key={c} transform={\`translate(\${corner(c).x} \${corner(c).y})\`}><g className={l?.cell === c ? 'pop' : undefined} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}><Tile tile={t.tile} turn={t.turn} glow={l?.cell === c && !over ? '#3D62A8' : undefined} /></g></g>)}
        {b.order.map((id) => steps[id]!.length > 0 && <Sewn key={id} steps={steps[id]!} colour={player(id).colour} />)}
        {b.phase === 'tile' && b.spots[b.turn] && <rect className="glow" x={corner(b.spots[b.turn]!.cell).x + 6} y={corner(b.spots[b.turn]!.cell).y + 6} width="138" height="138" rx="10" fill="none" stroke={THREAD} strokeWidth="7" />}
        {b.order.map((id) => {
          const p = player(id), out = !live.includes(id) && b.phase !== 'start', trip = l?.trips.find((t) => t.id === id)
          if (trip) return <Along key={\`\${id}-\${b.laid}\`} d={route(trip.steps)} ms={500 + 450 * trip.steps.length}><Button p={p} out={out} /></Along>
          const at = place(id)
          return at && <Glide key={id} {...at}><Button p={p} out={out} /></Glide>
        })}
      </g>
      <Say x={1010} y={18} w={382} h={106} size={42} colour="#fff" font="var(--font-display)" weight={700}>{said}</Say>
      <Say x={1010} y={124} w={382} h={72} size={27} colour="#DDE6F5" weight={600}>{what}</Say>
      <g transform="translate(1052 208) scale(.52)">{[8, 4, 0].map((k) => b.pile > k && <g key={k} transform={\`translate(\${k} \${-k})\`}><Back /></g>)}{!b.pile && <rect x="2" y="2" width="146" height="146" rx="7" fill="none" stroke="#8FA6C9" strokeWidth="4" strokeDasharray="12 9" />}</g>
      <text x="1150" y="258" fontSize="27" fontWeight="600" fill="#fff">{b.pile ? \`\${plural(b.pile, 'tile')} to draw\` : 'No tiles to draw'}</text>
      {b.order.map((id, i) => {
        const out = !live.includes(id) && b.phase !== 'start'
        return <g key={id} transform={\`translate(1200 \${342 + i * gap})\`}><g opacity={out ? 0.6 : 1}><Plate p={player(id)} w={372} h={64} active={!over && id === b.turn} fill="#14213bee" ink="#fff" round={14} value={out ? 'Out' : <span style={{ display: 'flex', gap: 5 }}>{Array.from({ length: b.counts[id]! }, (_, k) => <i key={k} style={{ width: 17, height: 24, borderRadius: 3, background: '#2F4C82', border: \`2px solid \${THREAD}\` }} />)}</span>} accent={out ? '#FFB4A6' : undefined} /></g>{b.dragon === id && <g transform="translate(-196 -28) rotate(-8) scale(.4)"><Dragon /></g>}</g>
      })}
      {b.dragon && <text x="1200" y="988" textAnchor="middle" fontSize="25" fontWeight="600" fill="#fff"><tspan fill={RED} stroke="#fff" strokeWidth="1">■</tspan> Dragon tile: first to draw</text>}
    </svg>
  )
}
`;export{e as default};