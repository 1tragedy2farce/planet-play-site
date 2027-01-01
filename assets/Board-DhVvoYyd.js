var e=`import { colourOf } from '../../shared/protocol'
import { lighten } from '../../ui/colour'
import { useSvgId } from '../../ui/planets'
import { findPlayer, type BoardProps } from '../views'
import type { StellarState } from './engine'
import { Mark } from './marks'

export function StellarBoard({ board: b, players, theme }: BoardProps<StellarState>) {
  const id = useSvgId()
  const n = b.config.boardSize
  const colours = b.order.map((p) => colourOf(findPlayer(players, p).colour).hex)
  const at = (i: number) => [(i % n) * 100 + 50, Math.floor(i / n) * 100 + 50] as const
  const size = n * 100
  // One mark can complete two lines at once. Then every cell lights up, but no single stroke fits.
  const straight = b.line.every((c, i) => i < 2 || c - b.line[i - 1]! === b.line[1]! - b.line[0]!)
  const ends = b.line.length && straight ? [at(b.line[0]!), at(b.line.at(-1)!)] as const : null
  return (
    <div className="flex h-full min-h-0 w-full flex-col items-center gap-[1.2rem]">
      <svg viewBox={\`-56 -34 \${size + 72} \${size + 50}\`} className="min-h-0 w-full flex-1" role="img" aria-label={\`Star chart, \${n} by \${n}\`}>
        <defs>
          <radialGradient id={id} cx=".5" cy=".3" r=".9"><stop offset="0" stopColor={theme.ground} stopOpacity=".95" /><stop offset="1" stopColor={theme.sky} stopOpacity=".9" /></radialGradient>
        </defs>
        <rect x="-10" y="-10" width={size + 20} height={size + 20} rx="34" fill="#050817" opacity=".75" />
        {b.cells.map((v, i) => {
          const [x, y] = at(i)
          const lit = b.line.includes(i)
          return (
            <g key={i} transform={\`translate(\${x} \${y})\`}>
              <rect x="-46" y="-46" width="92" height="92" rx="20" fill={lit ? lighten(theme.primary, 0.15) : \`url(#\${id})\`} fillOpacity={lit ? 0.4 : 1} stroke={i === b.lastCell ? '#fff' : theme.primary} strokeOpacity={i === b.lastCell ? 0.95 : 0.32} strokeWidth={i === b.lastCell ? 3 : 1.6} />
              {v === -1 ? <circle r="2.600" fill={theme.primary} opacity=".7" /> : (
                <g key={\`\${b.round}-\${v}\`} style={{ ['--drop' as string]: b.config.gravity ? \`\${-(Math.floor(i / n) + 1) * 100}px\` : '-26px', animation: \`drop \${b.config.gravity ? 0.55 : 0.35}s cubic-bezier(.4,.1,.6,1) both\` }}>
                  <Mark seat={v} colour={colours[v] ?? '#7480bd'} />
                </g>
              )}
            </g>
          )
        })}
        {ends && <line x1={ends[0][0]} y1={ends[0][1]} x2={ends[1][0]} y2={ends[1][1]} pathLength={1} strokeDasharray="1" stroke="#fff" strokeWidth="9" strokeLinecap="round" style={{ animation: 'draw .7s .25s both' }} />}
        <g fill="#c5d2ff" fontFamily="'Unbounded Variable'" fontWeight="600" fontSize={Math.max(17, n * 3.4)} textAnchor="middle">
          {Array.from({ length: n }, (_, i) => <g key={i}><text x={i * 100 + 50} y={-17}>{String.fromCharCode(65 + i)}</text><text x={-32} y={i * 100 + 57}>{i + 1}</text></g>)}
        </g>
      </svg>
      {b.config.bestOf > 1 && (
        <div className="flex items-center gap-8 font-display font-bold">
          {b.order.map((p, seat) => (
            <span key={p} className="flex items-center gap-2" aria-label={\`\${findPlayer(players, p).name}: \${b.wins[seat]} rounds\`}>
              <svg viewBox="-50 -50 100 100" className="h-8 w-8"><Mark seat={seat} colour={colours[seat]!} /></svg>
              {Array.from({ length: Math.floor(b.config.bestOf / 2) + 1 }, (_, i) => <span key={i} className="h-4 w-4 rounded-full border-2" style={{ borderColor: colours[seat], background: i < b.wins[seat]! ? colours[seat] : 'transparent' }} />)}
            </span>
          ))}
          <span className="text-haze">Round {b.round} of {b.config.bestOf}</span>
        </div>
      )}
    </div>
  )
}
`;export{e as default};