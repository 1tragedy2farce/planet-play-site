var e=`import { plural } from '../../../shared/game'
import { Plate, Say } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import { bucket, PICKS, type Public } from './engine'
import { INK, LEAF, PAPER, SAYS, Spinner, Tree } from './pieces'

/** A row of trees under a big spinner. Cherries slide from the tree into the bucket, and sometimes back. */
export function Board({ board: b, players }: BoardProps<Public>) {
  const name = (id: string) => findPlayer(players, id).name
  const n = b.order.length, wide = 1400 / n, size = [0, 0, 1.55, 1.38, 1.16][n]!
  const l = b.last
  const said = b.winner ? \`\${name(b.winner)} has a full bucket!\` : b.phase === 'spin' ? \`\${name(b.turn)}, spin the arrow\` : b.phase === 'pick' ? \`\${name(b.turn)}, pick \${plural(b.left, 'cherry', 'cherries')}\` : \`\${name(b.turn)}, put \${plural(b.left, 'cherry', 'cherries')} back\`
  const what = !l ? 'Who fills a bucket first?' : b.phase === 'spin' ? (PICKS[l.spin] ? \`\${name(l.playerId)} got \${SAYS[l.spin].toLowerCase()}\` : l.n ? \`\${SAYS[l.spin]}! \${plural(l.n, 'cherry', 'cherries')} back for \${name(l.playerId)}\` : \`\${SAYS[l.spin]}! But the bucket of \${name(l.playerId)} was empty\`) : b.winner ? 'Hooray!' : l.spin === 'bird' ? 'The bird wants a snack' : l.spin === 'dog' ? 'The dog wants to play' : l.spin === 'spill' ? 'Oh no, the bucket fell over' : 'Pick any you like'
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={\`\${b.order.map((id) => \`\${name(id)}: \${plural(bucket(b.trees[id]!), 'cherry', 'cherries')} in the bucket\`).join('. ')}. \${said}\`}>
      <path d="M-20 900 Q350 846 700 884 T1420 872 V1010 H-20Z" fill={LEAF} stroke={INK} strokeWidth="6" /><path d="M-20 950 Q400 910 760 938 T1420 930 V1010 H-20Z" fill="#2F6B45" />
      <g stroke="#8CC07A" strokeWidth="5" strokeLinecap="round">{Array.from({ length: 24 }, (_, i) => <path key={i} d={\`M\${30 + i * 59} \${908 + (i % 3) * 12} l-5 -15 M\${38 + i * 59} \${908 + (i % 3) * 12} l5 -17\`} />)}</g>
      <g transform="translate(700 202) scale(.98)"><Spinner spin={b.spin} spins={b.spins} /></g>
      <Say x={16} y={70} w={470} h={240} size={52} colour="#fff" font="var(--font-display)" weight={600}>{said}</Say>
      <Say x={914} y={70} w={470} h={240} size={38} colour="#FFE59A" font="var(--font-display)" weight={600}>{what}</Say>
      {b.order.map((id, i) => {
        const on = id === b.turn && b.phase !== 'done'
        const x = wide * (i + 0.5), top = 900 - 350 * size
        return (
          <g key={id}>
            {(on || b.winner === id) && <circle cx={x} cy={top + 120 * size} r={172 * size} fill="#FFE59A" opacity=".75" />}
            <g transform={\`translate(\${x - 150 * size} \${top}) scale(\${size})\`}><Tree tree={b.trees[id]!} /></g>
            <g transform={\`translate(\${x} 950)\`}><Plate p={findPlayer(players, id)} w={Math.min(400, wide - 24)} h={66} active={on} fill={PAPER} ink={INK} round={16} /></g>
          </g>
        )
      })}
    </svg>
  )
}
`;export{e as default};