var e=`import { Avatar } from '../../../ui/avatars'
import { findPlayer, type BoardProps } from '../../views'
import type { Public } from './engine'
import { Brush, Disc, PAPER, RED, Seal, SUMI } from './pieces'

const B = 900
const [BX, BY] = [250, 62]

/** A sheet of rice paper ruled in ink, with a hanging scroll for each player. */
export function Board({ board: b, players }: BoardProps<Public>) {
  const n = b.config.boardSize
  const cell = B / n
  const at = (i: number) => \`translate(\${BX + (i % n) * cell + cell / 2} \${BY + Math.floor(i / n) * cell + cell / 2})\`
  const line = (k: number) => k * cell + Math.sin(k * 7) * 1.6
  const scroll = (seat: 0 | 1) => {
    const id = b.sides[seat]
    const p = findPlayer(players, id)
    const active = b.turn === id && !b.over
    return (
      <g key={seat} transform={\`translate(\${seat ? 1186 : 18} 120)\`}>
        <rect x="6" y="10" width="196" height="760" fill="#000" opacity=".35" />
        <rect width="196" height="760" fill={active ? '#f7eed9' : '#cfc3ab'} /><rect x="12" width="172" height="760" fill="none" stroke={active ? RED : '#8d8069'} strokeWidth={active ? 6 : 2} />
        <rect x="-10" y="-14" width="216" height="24" rx="12" fill="#5b2b1f" /><rect x="-10" y="750" width="216" height="24" rx="12" fill="#5b2b1f" />
        <foreignObject x="48" y="36" width="100" height="100"><Avatar avatar={p.avatar} colour={p.colour} className="block h-full w-full" /></foreignObject>
        <text x="98" y="184" textAnchor="middle" fontSize="28" fontWeight="700" fill={SUMI} textLength={p.name.length > 11 ? 168 : undefined} lengthAdjust="spacingAndGlyphs">{p.name}</text>
        <g transform="translate(98 330) scale(2.3)"><g key={b.counts[seat]} className="pop"><Brush colour={active ? RED : '#8d8069'} width={0.7} /></g></g>
        <text x="98" y="362" textAnchor="middle" fontWeight="600" fontSize="76" fill={SUMI} style={{ fontFamily: 'var(--font-display)' }}>{b.counts[seat]}</text>
        <g transform="translate(98 520) scale(1.05)"><Disc side={(seat + 1) as 1 | 2} /></g>
        <text x="98" y="612" textAnchor="middle" fontSize="32" fontWeight="700" fill={SUMI}>{seat ? 'White' : 'Black'}</text>
        <foreignObject x="16" y="634" width="164" height="100"><div style={{ height: '100%', display: 'grid', placeItems: 'center', textAlign: 'center', font: '700 26px/1.15 var(--font-body)', color: active ? '#a52a1a' : '#5c5241' }}>{active ? 'To play' : b.passed === id ? 'No move, so misses a turn' : ''}</div></foreignObject>
      </g>
    )
  }
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={\`Black \${b.counts[0]}, White \${b.counts[1]}\`}>
      <rect x={BX - 34} y={BY - 40} width={B + 72} height={B + 84} fill="#000" opacity=".35" transform="translate(8 12)" />
      <path d={\`M\${BX - 36} \${BY - 42} l240 5 l250 -6 l230 4 l252 -3 l-3 300 l5 280 l-4 402 l-250 -5 l-240 5 l-250 -4 l-230 4 l3 -330 l-6 -280 Z\`} fill={PAPER} />
      {/* Fibres in the paper, and a mountain in thin wash behind the squares. */}
      {Array.from({ length: 34 }, (_, i) => <path key={i} d={\`M\${BX + ((i * 263) % 880)} \${BY + ((i * 389) % 880)} q\${8 + (i % 5) * 5} \${-9 + (i % 7) * 3} \${26 + (i % 4) * 8} \${(i % 3) * 6 - 6}\`} stroke="#b59f78" strokeWidth="2" fill="none" opacity=".45" />)}
      <path d={\`M\${BX - 30} 800 Q420 690 540 560 Q620 460 700 520 Q770 580 850 480 Q930 400 1010 560 Q1090 700 1180 760 V\${BY + B + 36} H\${BX - 30} Z\`} fill="#8f8a92" opacity=".16" /><circle cx="960" cy="260" r="96" fill={RED} opacity=".13" />
      {Array.from({ length: n + 1 }, (_, k) => <g key={k} stroke={SUMI} strokeWidth={k === 0 || k === n ? 8 : 4} strokeLinecap="round" opacity={k === 0 || k === n ? 1 : 0.75}><path d={\`M\${BX + line(k)} \${BY - 3} V\${BY + B + 3}\`} /><path d={\`M\${BX - 3} \${BY + line(k)} H\${BX + B + 3}\`} /></g>)}
      {n > 6 && [[2, 2], [n - 2, 2], [2, n - 2], [n - 2, n - 2]].map(([x, y]) => <circle key={\`\${x}\${y}\`} cx={BX + x! * cell} cy={BY + y! * cell} r="9" fill={SUMI} />)}
      {Array.from({ length: n }, (_, k) => <g key={k} fontSize="26" fontWeight="700" fill="#6b5d4a" textAnchor="middle"><text x={BX + (k + 0.5) * cell} y={BY - 12}>{'ABCDEFGHIJ'[k]}</text><text x={BX - 20} y={BY + (k + 0.5) * cell + 9}>{k + 1}</text></g>)}
      {b.open.map((i) => <g key={\`o\${i}\`} transform={at(i)} className="glow"><circle r={cell * 0.13} fill={RED} opacity=".8" /></g>)}
      {b.cells.map((c, i) => c ? <g key={i} transform={\`\${at(i)} scale(\${cell / 104})\`}><g key={c} className="pop" style={{ animationDelay: b.last && b.last.cell !== i && b.last.flipped.includes(i) ? \`\${120 + b.last.flipped.indexOf(i) * 70}ms\` : undefined }}><Disc side={c} /></g>{b.last?.cell === i && <g transform="scale(1.1)"><Seal /></g>}</g> : null)}
      {scroll(0)}{scroll(1)}
    </svg>
  )
}
`;export{e as default};