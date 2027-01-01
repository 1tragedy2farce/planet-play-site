var e=`import { colourOf } from '../../../shared/protocol'
import { darken, mix } from '../../../ui/colour'
import { Glide, Mark, Plate, Say } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import { HOME, movable, spaceOf, TRACK, type Public } from './engine'
import { Bubble, Cap, CHERRY, CHROME, crown, NIGHT } from './pieces'

const C = 500
const R = 356
const angle = (space: number) => ((space / TRACK) * 360 + 225 + 180 / TRACK) * (Math.PI / 180)
const polar = (a: number, r: number) => ({ x: C + Math.cos(a) * r, y: C + Math.sin(a) * r })
const CORNERS = [[112, 112], [888, 112], [888, 888], [112, 888]] as const
/** Where a peg stands: its crate at Home, a cap on the counter, or its Finish line towards the middle. */
function spot(side: number, at: number, peg: number) {
  if (at === HOME) { const [x, y] = CORNERS[side]!; return { x: x + (peg % 2 ? 41 : -41), y: y + (peg > 1 ? 41 : -41) } }
  const space = spaceOf(side, at)
  return space !== null ? polar(angle(space), R) : polar(angle(side * 7 + TRACK - 1), R - 62 - (at - TRACK) * 56)
}

/** A round chrome counter seen from above, with a crate of caps in every corner and the bubble in the middle. */
export function Board({ board: b, players }: BoardProps<Public>) {
  const owner = (side: number) => b.order.find((id) => b.sides[id] === side)
  const tint = (side: number) => { const id = owner(side); return id ? colourOf(findPlayer(players, id).colour).hex : '#c9bfae' }
  const ready = b.phase === 'move' && b.die ? movable(b, b.turn, b.die) : []
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={b.last?.note ?? 'Fizz Pop'}>
      <rect width="1000" height="1000" rx="40" fill="#fff6e8" />
      {Array.from({ length: 100 }, (_, i) => (i + Math.floor(i / 10)) % 2 ? <rect key={i} x={(i % 10) * 100} y={Math.floor(i / 10) * 100} width="100" height="100" rx={i === 9 || i === 90 || i === 0 || i === 99 ? 40 : 0} fill="#f3c9bf" /> : null)}
      <circle cx={C} cy={C + 10} r="448" fill="#000" opacity=".22" /><circle cx={C} cy={C} r="444" fill="#93a6aa" /><circle cx={C} cy={C} r="438" fill={CHROME} /><circle cx={C} cy={C} r="424" fill="#1f8f89" /><circle cx={C} cy={C} r="424" fill="none" stroke="#15706b" strokeWidth="8" /><circle cx={C} cy={C} r="292" fill="#27a29b" />
      {[0, 1, 2, 3].map((side) => { const [x, y] = CORNERS[side]!; const hex = tint(side); return (
        <g key={side} opacity={owner(side) ? 1 : 0.55}>
          <rect x={x - 96} y={y - 88} width="192" height="192" rx="18" fill="#000" opacity=".3" /><rect x={x - 96} y={y - 96} width="192" height="192" rx="18" fill="#9a5b32" /><rect x={x - 84} y={y - 84} width="168" height="168" rx="10" fill="#6b3a1e" />{[0, 1, 2, 3].map((k) => <circle key={k} cx={x + (k % 2 ? 41 : -41)} cy={y + (k > 1 ? 41 : -41)} r="36" fill="#47230f" stroke={hex} strokeWidth="4" />)}
          {Array.from({ length: 4 }, (_, k) => { const p = spot(side, TRACK + k, 0); return <g key={k} transform={\`translate(\${p.x} \${p.y})\`}><circle r="27" fill={mix('#ffffff', hex, 0.35)} stroke={hex} strokeWidth="6" /></g> })}
        </g>) })}
      {Array.from({ length: TRACK }, (_, i) => { const p = polar(angle(i), R); const start = i % 7 === 0 ? i / 7 : null; return (
        <g key={i} transform={\`translate(\${p.x} \${p.y})\`}><path d={crown(37)} fill={start !== null ? darken(tint(start), 0.12) : '#e8d9c0'} /><circle r="29" fill={start !== null ? tint(start) : '#fffaf0'} />{start !== null && owner(start) && <Mark colour={findPlayer(players, owner(start)).colour} r={16} fill={NIGHT} />}</g>) })}
      <g transform={\`translate(\${C} \${C}) scale(.94)\`}>{b.phase === 'pop' && <circle className="glow" r="118" fill="none" stroke="#fff" strokeWidth="8" />}<Bubble face={b.die} n={b.pops} /></g>
      {b.order.flatMap((id) => b.pegs[id]!.map((at, i) => { const p = spot(b.sides[id]!, at, i); const go = id === b.turn && ready.includes(i); return <Glide key={\`\${id}-\${i}\`} {...p} ms={700}>{go && <circle className="glow" r="45" fill="none" stroke="#fff" strokeWidth="9" />}<Cap p={findPlayer(players, id)} n={i + 1} r={at >= TRACK ? 30 : 34} /></Glide> }))}

      <g transform="translate(1206 0)">
        <rect x="-180" y="20" width="360" height="236" rx="34" fill={CHERRY} /><rect x="-168" y="32" width="336" height="212" rx="26" fill="none" stroke="#fff6e8" strokeWidth="5" /><text y="98" textAnchor="middle" fontWeight="600" fontSize="37" fill="#fff6e8" style={{ fontFamily: 'var(--font-display)' }}>Fizz Pop</text>
        <Say x={-150} y={112} w={300} h={122} size={29} colour="#fff">{b.last?.note ?? \`\${b.order.length > 1 ? \`\${findPlayer(players, b.opening.starter).name} popped a \${b.opening.total} and goes first\` : ''}\`}</Say>
        {b.order.map((id, i) => <g key={id} transform={\`translate(0 \${336 + i * 150})\`}><Plate p={findPlayer(players, id)} w={350} h={70} active={b.turn === id && b.phase !== 'done'} fill="#143b40" ink="#fff" accent="#ffd08a" value={b.finished.includes(id) ? ['1st', '2nd', '3rd'][b.finished.indexOf(id)] : undefined} />{[0, 1, 2, 3].map((k) => <circle key={k} cx={-96 + k * 64} cy="66" r="18" fill={b.pegs[id]!.filter((p) => p >= TRACK).length > k ? colourOf(findPlayer(players, id).colour).hex : '#09191c'} stroke="#7ea8a8" strokeWidth="4" />)}</g>)}
      </g>
    </svg>
  )
}
`;export{e as default};