var e=`import { darken, mix } from '../../ui/colour'
import { useSvgId } from '../../ui/planets'
import { findPlayer, type BoardProps } from '../views'
import { Disc } from './Disc'
import { isKing, seatOf, type DraughtsState } from './engine'

export type DraughtsPublic = Omit<DraughtsState, 'positions'> & { movable: number[] }

export function DraughtsBoard({ board: b, players, theme }: BoardProps<DraughtsPublic>) {
  const id = useSvgId()
  const n = b.config.boardSize
  const at = (i: number) => [(i % n) * 100 + 50, Math.floor(i / n) * 100 + 50] as const
  const colours = b.order.map((p) => findPlayer(players, p).colour)
  const size = n * 100
  const last = b.last
  return (
    <svg viewBox={\`-70 -70 \${size + 140} \${size + 140}\`} className="h-full w-full" role="img" aria-label="Draughts board">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={mix(theme.primary, theme.secondary, 0.35)} /><stop offset=".5" stopColor={darken(theme.secondary, 0.3)} /><stop offset="1" stopColor={darken(theme.secondary, 0.6)} /></linearGradient>
      </defs>
      <rect x="-64" y="-58" width={size + 128} height={size + 128} rx="44" fill="#03050f" opacity=".5" />
      <rect x="-64" y="-64" width={size + 128} height={size + 128} rx="44" fill={\`url(#\${id})\`} />
      <rect x="-8" y="-8" width={size + 16} height={size + 16} rx="12" fill={darken(theme.secondary, 0.75)} />
      {b.board.map((_, i) => {
        const [x, y] = at(i)
        const dark = (Math.floor(i / n) + (i % n)) % 2 === 1
        const from = last?.from === i
        return <rect key={i} x={x - 49} y={y - 49} width="98" height="98" rx="7" fill={from ? mix(theme.accent, theme.ground, 0.62) : dark ? mix(theme.ground, '#070A1A', 0.5) : mix(theme.accent, theme.ground, 0.24)} />
      })}
      {!b.outcome && b.movable.map((i) => { const [x, y] = at(i); return <circle key={i} className="glow" cx={x} cy={y} r="45" fill="none" stroke="#fff" strokeWidth="5" /> })}
      {last?.captured != null && (() => { const [x, y] = at(last.captured); return <g key={\`cap\${b.moves}\`} transform={\`translate(\${x} \${y})\`}><g style={{ animation: 'fade .5s .2s reverse both' }}><Disc colour={colours[1 - seatOf(b.board[last.to]!)] ?? 'white'} king={false} /></g></g> })()}
      {b.board.map((p, i) => {
        if (!p) return null
        const [x, y] = at(i)
        const moved = last?.to === i
        const [fx, fy] = moved ? at(last.from) : [x, y]
        return (
          <g key={moved ? \`m\${b.moves}\` : i} transform={\`translate(\${x} \${y})\`}>
            <g style={moved ? { ['--dx' as string]: \`\${fx - x}px\`, ['--dy' as string]: \`\${fy - y}px\`, ['--hop' as string]: last.captured !== null ? '46px' : '0px', animation: 'glide .48s cubic-bezier(.4,0,.3,1) both' } : undefined}>
              <Disc colour={colours[seatOf(p)] ?? 'white'} king={isKing(p)} />
            </g>
          </g>
        )
      })}
      <g fill="#FFF3E0" fontFamily="'Unbounded Variable'" fontWeight="600" fontSize="27" textAnchor="middle">
        {Array.from({ length: n }, (_, i) => <g key={i}><text x={i * 100 + 50} y={size + 46}>{String.fromCharCode(65 + i)}</text><text x="-36" y={i * 100 + 60}>{n - i}</text></g>)}
      </g>
    </svg>
  )
}
`;export{e as default};