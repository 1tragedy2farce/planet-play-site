var e=`import { Glide, Plate, Say } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import { FIELDS, NAMES } from './army'
import type { Public } from './engine'
import { CORAL, Ground, ICE, Kid, NIGHT, SNOW, WOOL } from './pieces'

const RANKS = [10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 11, 0]

export function Board({ board: b, players }: BoardProps<Public>) {
  const field = FIELDS[b.config.size]
  const n = field.n
  const k = 900 / (n * 100)
  const place = (c: number): [number, number] => [(c % n) * 100 + 50, Math.floor(c / n) * 100 + 50]
  const side = (i: 0 | 1) => {
    const p = findPlayer(players, b.seats[i])
    const lost = b.lost[i]
    return (
      <g transform={\`translate(\${i ? 1156 : 8} 24)\`}>
        <rect width="236" height="622" rx="22" fill={NIGHT} opacity=".88" /><rect width="236" height="14" rx="7" fill={WOOL[i]![0]} />
        <g transform="translate(118 62)"><Plate p={p} w={222} h={64} fill="#0f1930" ink={SNOW} round={16} active={b.phase !== 'done' && (b.phase === 'place' ? !b.ready[i] : b.turn === i)} /></g>
        <text x="118" y="130" textAnchor="middle" fontSize="28" fontWeight="700" fill={ICE}>{i ? 'Blue' : 'Red'} has lost {b.lostCount[i]}</text>
        {lost ? RANKS.filter((r) => field.army.includes(r)).map((r, j) => { const total = field.army.filter((x) => x === r).length; const gone = lost.filter((x) => x === r).length; return <g key={r} transform={\`translate(\${j % 2 ? 160 : 46} \${188 + Math.floor(j / 2) * 78})\`} opacity={gone ? 1 : 0.38}><g transform="translate(-14 -4) scale(.56)"><Kid side={i} rank={r} /></g><text x="16" y="12" fontSize="26" fontWeight="800" fill={SNOW}>{gone}/{total}</text></g> }) : <Say x={14} y={180} w={208} h={200} size={27} colour={ICE}>Silent defence. Losses stay secret</Say>}
      </g>
    )
  }
  const l = b.last
  const wins = l && (l.outcome === 'both' ? 'Both are out' : l.outcome === 'attacker' ? 'The attacker wins' : 'The defender wins')
  const who = l ? (b.seats.indexOf(l.playerId) as 0 | 1) : 0
  const text = b.phase === 'place' ? 'Both sides are lining up in secret' : b.phase === 'rescue' ? \`\${findPlayer(players, b.seats[b.turn]).name} may rescue a captured piece\` : b.phase === 'done' ? 'The war is over' : \`\${b.turn ? 'Blue' : 'Red'} to move\`
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={text}>
      <rect x="248" y="42" width="904" height="930" rx="40" fill="#0d1830" opacity=".4" /><rect x="244" y="30" width="912" height="932" rx="40" fill={SNOW} />
      <g transform={\`translate(250 40) scale(\${k})\`}>
        <Ground n={n} lakes={field.lakes} rows={field.rows} />
        {b.moved && b.phase !== 'place' && <g>{[b.moved.from, b.moved.to].map((c, i) => { const [x, y] = place(c); return <rect key={i} x={x - 46} y={y - 46} width="92" height="92" rx="22" fill={CORAL} opacity={i ? 0.55 : 0.28} /> })}</g>}
        {b.field.map((p) => { const [x, y] = place(p.cell); return <Glide key={p.id} x={x} y={y}><Kid side={p.side} {...(p.rank === undefined ? {} : { rank: p.rank })} /></Glide> })}
        {l && <g key={l.n} transform={\`translate(\${place(l.to).join(' ')})\`}><g className="glow"><path d={Array.from({ length: 16 }, (_, i) => { const a = (i * Math.PI) / 8; const r = i % 2 ? 50 : 66; return \`\${i ? 'L' : 'M'}\${(Math.cos(a) * r).toFixed(1)} \${(Math.sin(a) * r).toFixed(1)}\` }).join(' ') + 'Z'} fill="none" stroke={CORAL} strokeWidth="8" /></g></g>}
      </g>
      {side(0)}{side(1)}
      <g transform="translate(8 662)"><rect width="236" height="312" rx="22" fill={NIGHT} opacity=".88" /><text x="118" y="42" textAnchor="middle" fontSize="28" fontWeight="700" fill={ICE}>Last strike</text>
        {l ? <g key={l.n}>{[[who, l.attacker, 64], [1 - who, l.defender, 172]].map(([s, r, x], i) => <g key={i} transform={\`translate(\${x} 118)\`} className="pop"><g opacity={(l.outcome === 'attacker' && i) || (l.outcome === 'defender' && !i) || l.outcome === 'both' ? 0.5 : 1}><Kid side={s!} rank={r!} /></g></g>)}<Say x={8} y={176} w={220} h={62} size={25} colour={SNOW}>{NAMES[l.attacker]} strikes {l.defender === null ? 'a secret' : NAMES[l.defender]}</Say><Say x={8} y={238} w={220} h={64} size={25} colour="#ffc3a6">{wins}</Say></g>
          : <Say x={12} y={70} w={212} h={210} size={26} colour={ICE}>{b.phase === 'place' ? 'None yet' : 'Nobody was struck'}</Say>}
      </g>
      <g transform="translate(1156 662)"><rect width="236" height="312" rx="22" fill={NIGHT} opacity=".88" /><Say key={text} x={12} y={20} w={212} h={170} size={32} colour={SNOW} font="var(--font-display)"><span className="rise">{text}</span></Say><Say x={12} y={196} w={212} h={100} size={25} colour={ICE}>{b.phase === 'place' ? (b.ready.includes(true) ? \`\${b.ready[0] ? 'Red' : 'Blue'} is ready\` : 'Tap to swap on your phone') : \`Turn \${b.turns + 1}\`}</Say></g>
    </svg>
  )
}
`;export{e as default};