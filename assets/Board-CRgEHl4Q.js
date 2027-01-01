var e=`import { colourOf } from '../../../shared/protocol'
import { Avatar } from '../../../ui/avatars'
import { Glide, Say } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import { FARES, PAWNS, SURFACE, WINDOWS, type Public } from './engine'
import { AMBER, City, CREAM, FOG, NIGHT, Pin, Badge, SLATE, Slip, spot, TICKET, trail } from './pieces'
import { ROUTES } from './city'

/** The city in the fog. Below it: what is going on, Mr. X's logbook, and the detectives with their tickets. */
export function Board({ board: b, players }: BoardProps<Public>) {
  const p = (id: string) => findPlayer(players, id)
  const hue = (id: string) => colourOf(p(id).colour).hex
  const x = b.x ? p(b.x).name : ''
  const now = b.ending ? b.ending.reason
    : b.phase === 'cast' ? 'Who will be Mr. X?'
    : b.phase === 'x' ? \`\${x} moves in secret\${b.halfway ? ' once more' : ''}\`
    : b.phase === 'surface' ? \`\${x} may show himself\`
    : b.phase === 'take' ? \`\${x} takes a ticket from \${PAWNS[b.pawn]}\`
    : \`\${p(b.active!).name} moves \${PAWNS[b.pawn]}\`
  const l = b.last
  const ride = l?.kind === 'pawn' && l.from && l.to ? ROUTES[l.from]!.find((r) => r.to === l.to && r.way === l.ticket) : undefined
  const path = b.ending?.path.map((at) => spot(at))
  const next = b.log.length
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={\`\${now}. \${b.pawns.map((q, i) => \`\${PAWNS[i]} at \${q.at}\`).join(', ')}. \${b.seen ? \`Mr. X was seen at \${b.seen.at} on move \${b.seen.move}\` : 'Mr. X has not been seen'}\`}>
      <defs><clipPath id="fg-map"><rect x="4" y="4" width="1392" height="792" rx="16" /></clipPath></defs>
      <g clipPath="url(#fg-map)">
        <City id="fg-tv" />
        {ride && <path key={l!.n} className="fade" d={trail(l!.from!, l!.to!, ride.way, ride.past)} fill="none" stroke="#fff" strokeWidth="6" strokeDasharray="4 12" strokeLinecap="round" />}
        {path && <><polyline points={path.map((q) => \`\${q.x},\${q.y}\`).join(' ')} fill="none" stroke={NIGHT} strokeWidth="13" strokeLinejoin="round" /><polyline points={path.map((q) => \`\${q.x},\${q.y}\`).join(' ')} fill="none" stroke="#fff" strokeWidth="7" strokeDasharray="2 13" strokeLinecap="round" strokeLinejoin="round" /></>}
        {b.seen && !b.ending && (() => { const s = spot(b.seen.at); return <g transform={\`translate(\${s.x} \${s.y})\`}><circle className="glow" r="29" fill="none" stroke="#fff" strokeWidth="6" strokeDasharray="12 7" />{b.showing === null && <g transform={\`translate(\${s.x > 1240 ? -76 : 76} \${s.y > 740 ? -8 : 8})\`}><rect x="-46" y="-17" width="92" height="34" rx="8" fill="#0c1216" stroke="#fff" strokeWidth="2.500" /><text y="8" textAnchor="middle" fontSize="22" fontWeight="800" fill="#fff">move {b.seen.move}</text></g>}</g> })()}
        {b.pawns.map((q, i) => { const s = spot(q.at); return <Glide key={i} x={s.x} y={s.y} ms={900}><g opacity={q.stranded ? 0.6 : 1}>{(b.phase === 'pawn' || b.phase === 'take') && b.pawn === i && <circle className="glow" cy="-40" r="30" fill="none" stroke="#fff" strokeWidth="6" />}<Pin pawn={i} ring={q.owner ? hue(q.owner) : FOG} /></g></Glide> })}
        {b.showing !== null && (() => { const s = spot(b.showing); return <g key={next} className="pop" transform={\`translate(\${s.x} \${s.y})\`}><Pin pawn="x" ring={b.x ? hue(b.x) : '#fff'} /></g> })()}
      </g>
      <rect x="4" y="4" width="1392" height="792" rx="16" fill="none" stroke={AMBER} strokeWidth="5" />
      <g transform="translate(4 804)">
        <rect width="1392" height="46" rx="10" fill={NIGHT} />
        <foreignObject x="12" y="0" width="1368" height="46"><div style={{ display: 'flex', alignItems: 'center', gap: 14, height: '100%', color: '#fff', font: '700 28px/1.1 var(--font-body)', whiteSpace: 'nowrap' }}>{b.active && <span style={{ width: 42, height: 42, flexShrink: 0 }}><Avatar avatar={p(b.active).avatar} colour={p(b.active).colour} className="block h-full w-full" /></span>}<span>{now}</span>{l && !b.ending && <span style={{ marginLeft: 'auto', color: '#ffdc94', fontWeight: 600, fontSize: 25, overflow: 'hidden', textOverflow: 'ellipsis' }}>{l.text}</span>}</div></foreignObject>
      </g>
      <g transform="translate(4 856)">
        <rect width="756" height="140" rx="10" fill="#0c1216" stroke={FOG} strokeWidth="2" />
        {Array.from({ length: WINDOWS }, (_, i) => {
          const e = b.log[i]
          const must = SURFACE.includes(i + 1)
          return (
            <g key={i} transform={\`translate(\${37 + (i % 12) * 62} \${37 + Math.floor(i / 12) * 66})\`}>
              <rect x="-29" y="-31" width="58" height="62" rx={must ? 29 : 6} fill={must ? '#4b616c' : SLATE} stroke={i === next && b.phase === 'x' ? '#fff' : must ? CREAM : 'none'} strokeWidth="3" />
              {e ? <g className="pop"><g transform={\`translate(0 \${e.at ? -9 : 0}) scale(\${e.at ? 0.78 : 0.9})\`}><Slip ticket={e.ticket} /></g>{e.at && <text y="25" textAnchor="middle" fontSize="22" fontWeight="800" fill="#fff">{e.at}</text>}</g> : <text y="8" textAnchor="middle" fontSize="23" fontWeight="700" fill={must ? CREAM : '#8ea3ac'}>{i + 1}</text>}
            </g>
          )
        })}
      </g>
      {b.phase === 'cast' ? <g transform="translate(768 856)"><rect width="628" height="140" rx="10" fill={NIGHT} stroke={AMBER} strokeWidth="3" /><Say x={14} y={6} w={600} h={128} size={28} colour="#fff">One of you is Mr. X. He shows himself after moves 3, 8, 13, 18 and 24.</Say></g>
        : b.pawns.map((q, i) => (
          <g key={i} transform={\`translate(\${768 + i * 126} 856)\`}>
            <rect width="122" height="140" rx="10" fill={NIGHT} stroke={q.owner ? hue(q.owner) : FOG} strokeWidth={b.active === q.owner && b.pawn === i ? 7 : 3} opacity={q.stranded ? 0.6 : 1} />
            <g transform="translate(30 32)"><Badge pawn={i} ring={q.owner ? hue(q.owner) : FOG} /></g>
            {q.owner && <foreignObject x="58" y="6" width="50" height="50"><Avatar avatar={p(q.owner).avatar} colour={p(q.owner).colour} className="block h-full w-full" /></foreignObject>}
            {q.stranded ? <Say x={4} y={60} w={114} h={76} size={23} colour="#fff">Stranded at {q.at}</Say> : <>{FARES.map((t, k) => <g key={t} transform={\`translate(\${23 + k * 38} 82)\`}><rect x="-17" y="-19" width="34" height="38" rx="5" fill={TICKET[t].fill} /><text y="9" textAnchor="middle" fontSize="25" fontWeight="800" fill={TICKET[t].ink}>{q.tickets[t]}</text></g>)}<text x="61" y="129" textAnchor="middle" fontSize="22" fontWeight="700" fill={CREAM}>at {q.at}</text></>}
          </g>
        ))}
    </svg>
  )
}
`;export{e as default};