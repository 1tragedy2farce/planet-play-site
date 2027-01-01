var e=`import { plural } from '../../../shared/game'
import { clock, Plate, Say, useSeconds } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import type { Public } from './engine'
import { Awning, CREAM, DEEP, SEA, SUN, Tile } from './pieces'
import { handValue } from './tiles'

const W = 1310
const H = 726
/** Lays the sets out in rows, as large as they will go. */
function lay(sets: readonly (readonly number[])[]) {
  for (let size = 78; ; size -= 2) {
    const [th, gap] = [size * 1.4, size * 0.55]
    const rows: { set: readonly number[]; i: number; x: number }[][] = [[]]
    let x = 0
    sets.forEach((set, i) => {
      const w = set.length * size
      if (x && x + w > W) { rows.push([]); x = 0 }
      rows.at(-1)!.push({ set, i, x })
      x += w + gap
    })
    if (rows.length * th <= H || size <= 30) return { size, th, rows }
  }
}
const signed = (n: number) => (n > 0 ? \`+\${n}\` : String(n))

export function Board({ board: b, players }: BoardProps<Public>) {
  const seconds = useSeconds(b.left, \`\${b.round}-\${b.turns}\`)
  const n = b.order.length
  const w = Math.min(430, 1340 / n - 12)
  const { size, th, rows } = lay(b.table)
  const top = 190 + Math.max(0, (H - rows.length * th) / 2)
  const fresh = new Set(b.last?.tiles)
  const round = b.rounds.at(-1)
  const text = b.last?.text ?? \`\${findPlayer(players, b.opening.starter).name} drew a \${b.opening.n} and goes first\`
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={text}>
      <rect x="10" y="20" width="1380" height="972" rx="44" fill="#000" opacity=".3" /><rect y="8" width="1400" height="976" rx="44" fill="#e9dcbd" /><rect x="22" y="30" width="1356" height="932" rx="28" fill={SEA} />
      {/* Glazed table top. */}
      {Array.from({ length: 13 }, (_, i) => <path key={i} d={\`M\${22 + (i + 1) * 97} 30 V962\`} stroke="#ffffff14" strokeWidth="4" />)}{Array.from({ length: 9 }, (_, i) => <path key={i} d={\`M22 \${30 + (i + 1) * 97} H1378\`} stroke="#ffffff14" strokeWidth="4" />)}
      <path d="M22 700 L700 30 H1180 L250 962 H22Z" fill="#fff" opacity=".05" />
      <g transform="translate(0 8)"><Awning w={1400} h={50} /></g>
      {b.order.map((id, i) => <g key={id} transform={\`translate(\${700 + (i - (n - 1) / 2) * (w + 12)} 110)\`}><Plate p={findPlayer(players, id)} w={w} h={78} fill={DEEP} ink={CREAM} accent={SUN} active={b.phase === 'play' && b.turn === id} round={18} value={b.rounds.length && n < 4 ? \`\${plural(b.counts[id]!, 'tile')}, \${signed(b.scores[id]!)}\` : plural(b.counts[id]!, 'tile')} /></g>)}
      {!b.table.length && b.phase === 'play' && <g transform="translate(700 540)"><circle r="190" fill="none" stroke="#ffffff30" strokeWidth="5" strokeDasharray="14 16" /><Say x={-170} y={-120} w={340} h={240} size={36} colour={CREAM}>The first play must be worth 30 points</Say></g>}
      {rows.map((row, r) => {
        const last = row.at(-1)
        const width = last ? last.x + last.set.length * size : 0
        return row.map(({ set, i, x }) => <g key={\`\${i}-\${set.join()}\`} transform={\`translate(\${700 - width / 2 + x} \${top + (r + 0.5) * th})\`}><rect x={-size * 0.1} y={-th * 0.46} width={set.length * size + size * 0.2} height={th * 0.94} rx={size * 0.16} fill={DEEP} opacity=".5" />{set.map((t, k) => <g key={t} transform={\`translate(\${(k + 0.5) * size} 0) scale(\${size / 80})\`}><g className={fresh.has(t) ? 'pop' : undefined}><Tile t={t} fresh={fresh.has(t)} /></g></g>)}</g>)
      })}
      <g transform="translate(22 916)">
        <rect width="1356" height="60" rx="16" fill={DEEP} /><text x="30" y="40" fontSize="29" fontWeight="700" fill={SUN}>{plural(b.pouch, 'tile')} in the pouch</text>
        <Say key={text} x={360} y={2} w={690} h={56} size={28} colour={CREAM}><span className="rise">{text}</span></Say>
        {b.config.clock > 0 && b.phase === 'play' && <text x="1326" y="43" textAnchor="end" fontSize="38" fontWeight="800" fill={seconds <= 15 ? '#ffb29d' : CREAM}>{clock(seconds)}</text>}
      </g>
      {b.shown && round && (
        <g className="rise">
          <rect x="180" y="186" width="1040" height={170 + n * 128} rx="30" fill="#000" opacity=".4" transform="translate(8 12)" /><rect x="180" y="186" width="1040" height={170 + n * 128} rx="30" fill={CREAM} stroke={SUN} strokeWidth="8" />
          <text x="700" y="262" textAnchor="middle" fontSize="37" fontWeight="700" fill={DEEP} style={{ fontFamily: 'var(--font-display)' }}>{findPlayer(players, round.winner).name} {round.emptied ? 'played every tile' : 'had the lowest rack'}</text>
          {b.order.map((id, i) => {
            const rack = b.shown![id]!
            const step = Math.min(44, 396 / Math.max(1, rack.length))
            return <g key={id} transform={\`translate(210 \${350 + i * 128})\`}><g transform="translate(150 0)"><Plate p={findPlayer(players, id)} w={290} h={74} fill={DEEP} ink={CREAM} round={18} /></g>{rack.map((t, k) => <g key={t} transform={\`translate(\${340 + k * step} 0) scale(.56)\`}><Tile t={t} /></g>)}{!rack.length && <text x="330" y="12" fontSize="32" fontWeight="700" fill={DEEP}>An empty rack</text>}<text x="980" y="0" textAnchor="end" fontSize="46" fontWeight="800" fill={round.points[id]! < 0 ? '#b3321f' : '#1b6b3a'}>{signed(round.points[id]!)}</text><text x="980" y="34" textAnchor="end" fontSize="25" fontWeight="700" fill="#5b6b70">{rack.length ? \`held \${handValue(rack)}, \` : ''}total {signed(b.scores[id]!)}</text></g>
          })}
        </g>
      )}
    </svg>
  )
}
`;export{e as default};