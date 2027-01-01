var e=`import { plural } from '../../../shared/game'
import { colourOf } from '../../../shared/protocol'
import { Glide, Plate, Say } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import { xy, type Public } from './engine'
import { Field, Hurdle, mid, PITCH, Sheep, SQ, WOOL } from './pieces'

const SIZE = 9 * PITCH - 14
const [X, Y] = [50, 40]
/** The field from above. Every player's greener grass is a stripe in their colour on the far side. */
export function Board({ board: b, players }: BoardProps<Public>) {
  const name = (id: string) => findPlayer(players, id).name
  const l = b.last
  const said = b.winner ? \`\${name(b.winner)} is across!\` : \`\${name(b.turn)} to go\`
  const what = !l ? 'Move your sheep, or put up a fence' : l.type === 'move' ? \`\${name(l.playerId)} moved\` : l.type === 'fence' ? \`\${name(l.playerId)} put up a fence\` : \`\${name(l.playerId)} could not move\`
  const strip = (side: number, hex: string) => { const [x, y, w, h] = [[0, -26, SIZE, 14], [SIZE + 12, 0, 14, SIZE], [0, SIZE + 12, SIZE, 14], [-26, 0, 14, SIZE]][side]!; return <rect key={side} x={x} y={y} width={w} height={h} rx="7" fill={hex} stroke="#2a2a24" strokeWidth="3" /> }
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={\`\${b.order.map((id) => \`\${name(id)}: \${plural(b.steps[id]!, 'step')} to go, \${plural(b.left[id]!, 'fence')}\`).join('. ')}. \${said}\`}>
      <g transform={\`translate(\${X} \${Y})\`}>
        <Field />
        {b.order.map((id) => strip(b.side[id]!, colourOf(findPlayer(players, id).colour).hex))}
        {l?.type === 'move' && l.playerId in b.at && <g opacity=".55"><rect x={xy(l.from!).x * PITCH + 6} y={xy(l.from!).y * PITCH + 6} width={SQ - 12} height={SQ - 12} rx="9" fill="none" stroke={WOOL} strokeWidth="6" strokeDasharray="12 10" /></g>}
        {b.fences.map((f, i) => { const p = players.find((q) => q.id === f.by); return <g key={\`\${f.x},\${f.y}\`} className={i === b.fences.length - 1 && l?.type === 'fence' ? 'pop' : undefined} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}><Hurdle f={f} colour={p ? colourOf(p.colour).hex : undefined} /></g> })}
        {b.order.map((id) => { const { x, y } = xy(b.at[id]!); return <Glide key={id} x={mid(x)} y={mid(y)}>{id === b.turn && !b.winner && <circle className="glow" r="47" fill="none" stroke="#fff" strokeWidth="6" />}<Sheep p={findPlayer(players, id)} /></Glide> })}
      </g>
      <Say x={1040} y={30} w={350} h={130} size={44} colour="#fff" font="var(--font-display)" weight={800}>{said}</Say>
      <Say x={1040} y={160} w={350} h={80} size={28} colour="#e9f3d8" weight={600}>{what}</Say>
      {b.order.map((id, i) => { const p = findPlayer(players, id); const y = 320 + i * 170; return <g key={id} transform={\`translate(1215 \${y})\`}><Plate p={p} w={340} h={66} active={id === b.turn && !b.winner} fill="#22381fee" ink="#fff" round={16} /><g transform="translate(-160 50)">{Array.from({ length: b.left[id]! }, (_, k) => <g key={k} transform={\`translate(\${(k % 5) * 65} \${Math.floor(k / 5) * 34})\`}><rect width="56" height="10" rx="2" fill="#B98452" stroke="#2a2a24" strokeWidth="2" /><rect y="10" width="56" height="10" rx="2" fill="#B98452" stroke="#2a2a24" strokeWidth="2" /></g>)}{b.left[id] === 0 && <text y="18" fontSize="23" fontWeight="600" fill="#e9f3d8">No fences left</text>}</g></g> })}
    </svg>
  )
}
`;export{e as default};