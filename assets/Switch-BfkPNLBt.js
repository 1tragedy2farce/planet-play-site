var e=`const CORDS = ['#e94f37', '#f3dfae', '#4aa79a', '#e2b259']
/** The switchboard: rows of brass sockets, some with cords in them. \`lit\` lamps glow. */
export const Switch = ({ width, rows, lit = 0, cords = 4, y = 0 }: { width: number; rows: number; lit?: number; cords?: number; y?: number }) => {
  const n = Math.floor(width / 100)
  const at = (i: number) => ({ x: 50 + (i % n) * ((width - 100) / (n - 1)), y: 60 + Math.floor(i / n) * 100 })
  const plugs = Array.from({ length: cords }, (_, i) => [at((i * 5 + 1) % (n * rows)), at((i * 7 + 4) % (n * rows))] as const)
  return (
    <g transform={\`translate(0 \${y})\`}>
      <rect width={width} height={rows * 100 + 30} rx="16" fill="#3b2314" stroke="#1d1008" strokeWidth="8" /><rect x="14" y="14" width={width - 28} height={rows * 100 + 2} rx="8" fill="#2a180d" />
      {Array.from({ length: n * rows }, (_, i) => { const p = at(i); const on = (i * 7 + 3) % (n * rows) < lit; return <g key={i}><circle cx={p.x} cy={p.y + 8} r="21" fill="#c8963e" /><circle cx={p.x} cy={p.y + 8} r="12" fill="#120a05" /><circle cx={p.x} cy={p.y - 28} r="8" fill={on ? '#ffd76a' : '#6b4a2a'} />{on && <circle cx={p.x} cy={p.y - 28} r="19" fill="#ffd76a" opacity=".3" />}</g> })}
      {plugs.map(([a, b], i) => <g key={i}><path d={\`M\${a.x} \${a.y + 8}C\${a.x} \${a.y + 190} \${b.x} \${b.y + 190} \${b.x} \${b.y + 8}\`} fill="none" stroke="#0006" strokeWidth="18" transform="translate(4 8)" /><path d={\`M\${a.x} \${a.y + 8}C\${a.x} \${a.y + 190} \${b.x} \${b.y + 190} \${b.x} \${b.y + 8}\`} fill="none" stroke={CORDS[i % 4]} strokeWidth="14" />{[a, b].map((p, j) => <g key={j}><circle cx={p.x} cy={p.y + 8} r="19" fill="#1d1008" /><circle cx={p.x} cy={p.y + 8} r="11" fill={CORDS[i % 4]} /></g>)}</g>)}
    </g>
  )
}
`;export{e as default};