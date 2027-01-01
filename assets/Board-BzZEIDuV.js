var e=`import { plural } from '../../../shared/game'
import { Plate } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import { COLOURS, type Public } from './engine'
import { BEDS, CREAM, Garden, LEAF, NIGHT, Piece, STRAW } from './garden'
import { buds, N, PIECES, SIZE } from './pieces'

/** Lays the pieces that are left in rows, \`w\` wide. */
function shelf(left: readonly number[], w: number, unit: number) {
  let [x, y, tall] = [0, 0, 0]
  return [...left].sort((a, b) => b - a).map((piece) => {
    const shape = PIECES[piece]![0]!
    const [pw, ph] = [(Math.max(...shape.map((c) => c[0])) + 1) * unit, (Math.max(...shape.map((c) => c[1])) + 1) * unit]
    if (x + pw > w) { x = 0; y += tall + unit * 0.7; tall = 0 }
    const at = { piece, x, y }
    x += pw + unit * 0.9
    tall = Math.max(tall, ph)
    return at
  })
}

export function Board({ board: b, players }: BoardProps<Public>) {
  const start = b.grid.every((c) => c < 0) || !b.grid.includes(b.turn)
  const fresh = b.last
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={b.done ? 'The garden is full' : \`\${findPlayer(players, b.player).name} plays \${COLOURS[b.turn]}\`}>
      {/* The raised bed, framed in old timber. */}
      <rect x="22" y="30" width="940" height="956" rx="14" fill="#000" opacity=".35" /><rect x="12" y="14" width="946" height="960" rx="12" fill="#a8794b" /><path d="M12 40 H958 M12 948 H958 M36 14 V974 M932 14 V974" stroke="#8a5e36" strokeWidth="4" />
      {[[26, 28], [944, 28], [26, 960], [944, 960]].map(([x, y]) => <circle key={\`\${x}\${y}\`} cx={x} cy={y} r="7" fill="#5c3c20" />)}
      <g transform="translate(47 56) scale(1.095)">
        <Garden grid={b.grid} />
        {!b.done && (start ? buds(b.grid, b.turn) : []).map((c) => <rect key={c} className="glow" x={(c % N) * 40 + 3} y={Math.floor(c / N) * 40 + 3} width="34" height="34" rx="6" fill="none" stroke={CREAM} strokeWidth="5" />)}
        {fresh && <g key={fresh.n} className="glow">{fresh.cells.map((c) => { const [x, y] = [c % N, Math.floor(c / N)]; const has = (dx: number, dy: number) => fresh.cells.includes((y + dy) * N + x + dx) && x + dx >= 0 && x + dx < N; return <path key={c} d={\`\${has(0, -1) ? '' : \`M\${x * 40} \${y * 40} h40 \`}\${has(0, 1) ? '' : \`M\${x * 40} \${y * 40 + 40} h40 \`}\${has(-1, 0) ? '' : \`M\${x * 40} \${y * 40} v40 \`}\${has(1, 0) ? '' : \`M\${x * 40 + 40} \${y * 40} v40\`}\`} stroke="#fff" strokeWidth="6" strokeLinecap="round" fill="none" /> })}</g>}
      </g>
      {COLOURS.map((name, c) => {
        const owner = b.owners[c]
        const p = findPlayer(players, owner ?? b.player)
        const on = !b.done && b.turn === c
        const squares = b.left[c]!.reduce((n, x) => n + SIZE[x]!, 0)
        const gone = owner !== null && owner !== undefined && !b.order.includes(owner)
        return (
          <g key={name} transform={\`translate(980 \${14 + c * 243})\`}>
            <rect x="5" y="8" width="406" height="232" rx="16" fill="#000" opacity=".3" /><rect width="406" height="231" rx="16" fill={CREAM} stroke={on ? '#fff' : BEDS[c]![1]} strokeWidth={on ? 8 : 4} /><rect width="406" height="12" rx="6" fill={BEDS[c]![0]} />
            <g transform="translate(203 52)">{owner ? <Plate p={p} w={384} h={60} fill={NIGHT} ink={CREAM} round={12} active={on} accent="#ffd98c" value={gone ? 'Left' : b.out[c] ? 'Finished' : name} /> : <><rect x="-192" y="-30" width="384" height="60" rx="12" fill={NIGHT} /><text y="11" textAnchor="middle" fontSize="28" fontWeight="700" fill={CREAM}>{on ? \`\${p.name} plays \${name}\` : \`Shared \${name}\`}</text></>}</g>
            <g transform="translate(14 92)" opacity={b.out[c] ? 0.45 : 1}>{shelf(b.left[c]!, 378, 10.5).map(({ piece, x, y }) => <g key={piece} transform={\`translate(\${x} \${y}) scale(.2625)\`}><Piece piece={piece} c={c} plants={false} /></g>)}</g>
            <text x="392" y="219" textAnchor="end" fontSize="25" fontWeight="800" fill={b.out[c] ? '#a03222' : '#5b4a30'}>{b.done || b.out[c] ? \`\${plural(b.points[c]!, 'point')}\` : \`\${squares} squares left\`}</text>
          </g>
        )
      })}
      {b.done && <g className="rise"><rect x="225" y="896" width="520" height="92" rx="18" fill={LEAF} stroke={STRAW} strokeWidth="7" /><text x="485" y="956" textAnchor="middle" fontWeight="600" fontSize="32" fill={CREAM} style={{ fontFamily: 'var(--font-display)' }}>No more room to plant</text></g>}
    </svg>
  )
}
`;export{e as default};