var e=`import { useSvgId } from '../../../ui/planets'
import { Avatar } from '../../../ui/avatars'
import { findPlayer, type BoardProps } from '../../views'
import { COLS, ROWS, type Public } from './engine'
import { Awning, Bulbs, checkerOf, CREAM, GOLD, RED, TEAL } from './pieces'

const C = 118
const [GX, GY] = [287, 236]
const x = (c: number) => GX + (c + 0.5) * C
const y = (r: number) => GY + (r + 0.5) * C

/** A fairground stall: the enamel grid stands on the counter under a striped awning. */
export function Board({ board: b, players }: BoardProps<Public>) {
  const id = useSvgId()
  const seat = (i: 0 | 1) => {
    const p = findPlayer(players, b.seats[i])
    const active = b.phase === 'play' && b.turn === p.id
    const need = (b.config.bestOf + 1) / 2
    return (
      <g key={i} transform={\`translate(\${i ? 1270 : 130} 590)\`}>
        <rect x="-112" y="-270" width="224" height="500" rx="18" fill="#000" opacity=".3" transform="translate(5 9)" />
        <rect x="-112" y="-270" width="224" height="500" rx="18" fill={active ? CREAM : '#d9bfa0'} stroke={active ? GOLD : '#8a5a3a'} strokeWidth="8" />
        <foreignObject x="-58" y="-250" width="116" height="116"><Avatar avatar={p.avatar} colour={p.colour} className="block h-full w-full" /></foreignObject>
        <foreignObject x="-102" y="-126" width="204" height="44"><div style={{ font: '800 28px/44px var(--font-body)', color: '#2a1209', textAlign: 'center', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</div></foreignObject>
        <g transform="translate(0 -14)">{checkerOf(p)}</g>
        {b.config.bestOf > 1 && Array.from({ length: need }, (_, k) => <path key={k} transform={\`translate(\${(k - (need - 1) / 2) * 62} 92) scale(\${b.wins[i] > k ? 1.35 : 1.2})\`} className={b.wins[i] > k ? 'pop' : undefined} style={{ transformBox: 'fill-box' }} d="M0 -20 L6 -6 21 -5 9 5 13 20 0 11 -13 20 -9 5 -21 -5 -6 -6Z" fill={b.wins[i] > k ? RED : '#00000022'} />)}
        <text y="164" textAnchor="middle" fontSize="30" fontWeight="800" fill={active ? RED : '#6d4a35'}>{active ? 'To play' : b.phase !== 'play' && b.winner === p.id ? 'Winner' : ''}</text>
        <text y="204" textAnchor="middle" fontSize="26" fontWeight="700" fill="#6d4a35">{b.config.bestOf > 1 ? \`\${b.wins[i]} of \${need} wins\` : ''}</text>
      </g>
    )
  }
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={\`Game \${b.game}\`}>
      <defs>
        <mask id={id + 'm'}><rect x={GX - 24} y={GY - 24} width={C * COLS + 48} height={C * ROWS + 48} rx="26" fill="#fff" />{b.cells.map((_, i) => <circle key={i} cx={x(i % COLS)} cy={y(Math.floor(i / COLS))} r="47" fill="#000" />)}</mask>
        <linearGradient id={id + 'e'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2b949a" /><stop offset="1" stopColor="#155c62" /></linearGradient>
      </defs>
      {/* The counter. */}
      <rect x="0" y="962" width="1400" height="38" rx="8" fill="#8a4a2a" /><rect x="0" y="962" width="1400" height="10" rx="5" fill="#b56a3c" />
      <rect x={GX - 24} y={GY - 24} width={C * COLS + 48} height={C * ROWS + 48} rx="26" fill="#10262a" />
      {b.cells.map((c, i) => c === null ? null : (
        <g key={\`\${b.game}-\${i}\`} transform={\`translate(\${x(i % COLS)} \${y(Math.floor(i / COLS))}) scale(1.04)\`}>
          <g style={b.last === i ? { animation: \`drop \${0.28 + Math.floor(i / COLS) * 0.07}s cubic-bezier(.5,0,.8,.6) both\`, '--drop': \`\${-(Math.floor(i / COLS) + 1.2) * C}px\` } as React.CSSProperties : undefined}>{checkerOf(findPlayer(players, b.seats[c]))}</g>
        </g>
      ))}
      <g mask={\`url(#\${id}m)\`}>
        <rect x={GX - 24} y={GY - 24} width={C * COLS + 48} height={C * ROWS + 48} fill={\`url(#\${id}e)\`} />
        {b.cells.map((_, i) => <circle key={i} cx={x(i % COLS)} cy={y(Math.floor(i / COLS))} r="52" fill="none" stroke="#0f4a4f" strokeWidth="6" opacity=".7" />)}
      </g>
      <rect x={GX - 24} y={GY - 24} width={C * COLS + 48} height={C * ROWS + 48} rx="26" fill="none" stroke={CREAM} strokeWidth="7" />
      {[GX - 46, GX + C * COLS + 24].map((px) => <g key={px}><rect x={px} y={GY - 50} width="22" height={C * ROWS + 76} rx="11" fill="#d08a2c" /><rect x={px + 4} y={GY - 40} width="5" height={C * ROWS + 56} fill="#ffdf9a" opacity=".7" /></g>)}
      {b.line.map((i) => <circle key={\`l\${i}\`} className="glow" cx={x(i % COLS)} cy={y(Math.floor(i / COLS))} r="51" fill="none" stroke="#fff" strokeWidth="11" />)}
      <g><Awning w={1400} h={130} n={20} /><Bulbs x={40} y={152} w={1320} n={23} lit={b.line.length > 0} /></g>
      {Array.from({ length: COLS }, (_, c) => <g key={c} transform={\`translate(\${x(c)} \${GY - 26})\`}><circle r="22" fill={CREAM} stroke={TEAL} strokeWidth="5" /><text y="11" textAnchor="middle" fontSize="30" fontWeight="800" fill="#124a4f">{c + 1}</text></g>)}
      <g transform="translate(700 62)"><rect x="-330" y="-46" width="660" height="88" rx="16" fill="#2a0e14" stroke={GOLD} strokeWidth="6" /><text y="16" textAnchor="middle" fontWeight="600" fontSize="39" fill={GOLD} style={{ fontFamily: 'var(--font-display)' }}>{b.line.length ? 'Four in a row!' : b.phase !== 'play' ? 'A drawn game' : b.config.bestOf > 1 ? \`Game \${b.game}\` : 'Four in a row'}</text></g>
      {seat(0)}{seat(1)}
    </svg>
  )
}
`;export{e as default};