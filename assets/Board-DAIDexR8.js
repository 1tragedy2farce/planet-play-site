var e=`import { Plate, Say } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import type { Public } from './engine'
import { N, SHIPS, shipOf, type Berth, type ShipId } from './fleet'
import { BRASS, Compass, NAVY, PAPER, Peg, RED, SEA, Ship } from './pieces'

const C = 58
const GY = 206
/** Puts a ship on a grid whose squares are \`cell\` wide. */
export const Moored = ({ id, berth, cell, sunk }: { id: ShipId; berth: Berth; cell: number; sunk?: boolean }) => <g transform={\`translate(\${((berth.cell % N) + (berth.across ? 0 : 0.5)) * cell} \${(Math.floor(berth.cell / N) + (berth.across ? 0.5 : 0)) * cell}) rotate(\${berth.across ? 0 : 90}) scale(\${cell / 100})\`}><Ship id={id} sunk={sunk} /></g>

/** Two admiralty charts on the plotting table, one for each player's waters. */
export function Board({ board: b, players }: BoardProps<Public>) {
  const chart = (seat: 0 | 1) => {
    const id = b.seats[seat]
    const p = findPlayer(players, id)
    const under = b.phase === 'battle' && b.turn !== id
    const firing = b.phase === 'battle' && b.turn === id
    const fresh = b.last && b.last.playerId !== id ? new Set(b.last.cells) : new Set<number>()
    return (
      <g key={seat} transform={\`translate(\${seat ? 716 : 24} 0)\`}>
        <rect x="6" y="20" width="660" height="976" rx="8" fill="#000" opacity=".35" /><rect y="12" width="660" height="976" rx="8" fill={PAPER} /><rect x="10" y="22" width="640" height="956" fill="none" stroke={NAVY} strokeWidth="3" /><rect x="16" y="28" width="628" height="944" fill="none" stroke={NAVY} strokeWidth="1.500" />
        <g transform="translate(330 80)"><Plate p={p} w={560} h={76} active={firing} fill={NAVY} ink="#fff" accent={BRASS} value={b.phase === 'place' ? (b.ready[id] ? 'In position' : \`\${b.placed[id]} of 5 placed\`) : \`\${5 - b.sunk[id]!.length} afloat\`} /></g>
        {b.last && b.phase !== 'place' && b.last.playerId !== id ? <g key={b.last.n} className="pop"><Say x={24} y={122} w={612} h={52} size={28} colour={NAVY}>{b.last.text}</Say></g> : <text x="330" y="156" textAnchor="middle" fontWeight="600" fontSize="24" fill={NAVY} style={{ fontFamily: 'var(--font-display)' }} letterSpacing="2">{seat ? 'EASTERN' : 'WESTERN'} WATERS</text>}
        <g transform={\`translate(56 \${GY})\`}>
          <rect width={C * N} height={C * N} fill={SEA} />
          <path d="M0 120 Q120 60 210 150 T420 130 T580 200 M0 300 Q150 220 260 320 T580 340 M0 470 Q160 400 300 480 T580 470" fill="none" stroke="#8fb0a8" strokeWidth="3" /><path d={seat ? 'M580 0 H470 Q440 40 480 70 Q520 90 510 130 Q540 160 580 150Z' : 'M0 580 H120 Q150 540 110 510 Q70 500 76 460 Q40 430 0 446Z'} fill="#e3d3a4" stroke="#a89262" strokeWidth="3" />
          <g transform={\`translate(\${seat ? 110 : 470} \${seat ? 470 : 110}) scale(.8)\`} opacity=".35"><Compass /></g>
          {Array.from({ length: N + 1 }, (_, k) => <g key={k} stroke={NAVY} strokeWidth={k % N ? 2 : 5} opacity={k % N ? 0.55 : 1}><path d={\`M\${k * C} 0 V\${C * N} M0 \${k * C} H\${C * N}\`} /></g>)}
          {Array.from({ length: N }, (_, k) => <g key={k} fontSize="28" fontWeight="800" fill={NAVY} textAnchor="middle"><text x={(k + 0.5) * C} y="-10">{k + 1}</text><text x="-22" y={(k + 0.5) * C + 10}>{'ABCDEFGHIJ'[k]}</text></g>)}
          {SHIPS.map((s) => b.shown[id]?.[s.id] && <g key={s.id} className="rise"><Moored id={s.id} berth={b.shown[id]![s.id]!} cell={C} sunk={b.sunk[id]!.includes(s.id)} /></g>)}
          {under && b.aim.map((c) => <g key={\`a\${c}\`} transform={\`translate(\${((c % N) + 0.5) * C} \${(Math.floor(c / N) + 0.5) * C})\`} className="pop"><circle r="22" fill="none" stroke={RED} strokeWidth="6" /><path d="M-31 0 H-12 M12 0 H31 M0 -31 V-12 M0 12 V31" stroke={RED} strokeWidth="6" /></g>)}
          {b.at[id]!.map((s) => <g key={s.cell} transform={\`translate(\${((s.cell % N) + 0.5) * C} \${(Math.floor(s.cell / N) + 0.5) * C}) scale(.84)\`}>{fresh.has(s.cell) && <circle className="glow" r="34" fill="none" stroke={s.hit ? RED : NAVY} strokeWidth="7" />}<g className={fresh.has(s.cell) ? 'pop' : undefined}><Peg hit={s.hit} /></g></g>)}
          {b.phase === 'place' && <g><rect x="60" y="232" width="460" height="116" rx="14" fill={NAVY} /><Say x={70} y={236} w={440} h={108} size={32} colour={PAPER}>{b.ready[id] ? 'Fleet hidden and ready' : 'Hiding the fleet'}</Say></g>}
        </g>
        {/* The fleet list: a ship is struck through once it goes down. */}
        {SHIPS.map((s, i) => { const gone = b.sunk[id]!.includes(s.id); const [x, y] = [[46, 256, 456, 46, 346][i]!, i < 3 ? 850 : 930]; return <g key={s.id} transform={\`translate(\${x} \${y})\`} opacity={gone ? 0.9 : 1}><g transform={\`translate(0 -22) scale(.34)\`}><Ship id={s.id} sunk={gone} /></g><text y="18" fontSize="25" fontWeight="700" fill={gone ? RED : NAVY} textDecoration={gone ? 'line-through' : undefined}>{shipOf(s.id).name}</text></g> })}
      </g>
    )
  }
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={b.last?.text ?? 'Broadside'}>
      {chart(0)}{chart(1)}
    </svg>
  )
}
`;export{e as default};