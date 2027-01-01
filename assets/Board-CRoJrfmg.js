var e=`import { plural } from '../../../shared/game'
import { Plate, Say } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import { cardName, EPIDEMIC, EVENT, eventOf, OUTBREAKS, RATE, ROLE, supply, type Public } from './engine'
import { DISEASE, DISEASES, TOWNS } from './islands'
import { BRASS, Cube, Curve, EventPicture, FEVER, Flask, INK, Isles, MINT, PAINT, PAPER, TILE } from './pieces'

/** The sea chart on the left. The team, the cures, the fever curve and the thermometer hang on the right. */
export function Board({ board: b, players }: BoardProps<Public>) {
  const who = (id: string) => findPlayer(players, id), name = (id: string) => who(id).name, town = (t?: number) => (t === undefined ? '' : TOWNS[t]!.name)
  const l = b.last, over = !!b.end, w = b.waiting
  const title = over ? (b.end!.won ? 'All four cures found!' : 'The fever wins') : b.epidemics.length ? 'Epidemic!' : b.peeking ? \`\${name(b.peeking)} reads the forecast\` : b.over7 ? \`\${name(w)} has too many cards\` : b.phase === 'draw' ? \`\${name(w)} draws Player cards\` : b.phase === 'infect' ? \`\${name(w)} infects towns\` : \`\${name(w)}: \${plural(b.actions, 'action')} left\`
  const burst = b.news.filter((n) => n.outbreak), fresh = b.news.at(-1)
  const what = over ? b.end!.reason
    : burst.length ? \`Outbreak in \${burst.map((n) => town(n.town)).join(', ')}\`
      : b.epidemics[0] === 'new' ? 'Increase, infect, intensify' : b.epidemics[0] === 'shuffle' ? \`\${town(fresh?.town)} is hit. Next, the discarded cards go back on top\`
        : fresh && l?.type === 'infect' ? (fresh.safe ? \`\${town(fresh.town)} stays safe\` : \`\${plural(fresh.cubes, 'new cube')} in \${town(fresh.town)}\`)
          : !l ? 'Find four cures before the fever wins'
            : l.type === 'go' ? (l.who === l.playerId ? \`\${name(l.playerId)} went to \${town(l.town)}\` : \`\${name(l.playerId)} sent \${name(l.who!)} to \${town(l.town)}\`) : l.type === 'build' ? \`New research station in \${town(l.town)}\` : l.type === 'treat' ? \`\${name(l.playerId)} treated \${DISEASE[l.disease!].name} in \${town(l.town)}\` : l.type === 'cure' ? \`\${name(l.playerId)} found the \${DISEASE[l.disease!].name} cure!\` : l.type === 'share' ? \`\${name(l.playerId)} and \${name(l.who!)} shared \${cardName(l.card!)}\` : l.card !== undefined && eventOf(l.card) ? \`\${name(l.playerId)}: \${cardName(l.card)}\` : \`\${name(l.playerId)} is thinking\`
  const n = b.order.length, h = n > 3 ? 112 : 128, y = 12 + n * h
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={\`\${title}. \${what}. \${b.cured.length} of 4 cures, \${b.outbreaks} of \${OUTBREAKS} outbreaks, \${b.deck} Player cards left.\`}>
      <Say x={10} y={0} w={1080} h={60} size={48} colour={b.epidemics.length ? '#FF9C8E' : PAPER} font="var(--font-display)" weight={600}>{title}</Say>
      <Say x={10} y={58} w={1080} h={38} size={26} colour={MINT} weight={600}>{what}</Say>
      <svg x="8" y="104" width="1080" height="886" viewBox="-36 -36 1160 894" preserveAspectRatio="none"><Isles cubes={b.cubes} stations={b.stations} at={b.at} order={b.order} who={who} active={over ? null : w} news={over ? [] : b.news} turn={b.last?.n ?? 0} /></svg>
      <rect x="8" y="104" width="1080" height="886" rx="10" fill="none" stroke={BRASS} strokeWidth="7" />
      {b.order.map((id, i) => {
        const hand = b.hands?.[id] ? [...b.hands[id]!].sort((x, z) => x - z) : null, count = b.count[id]!, step = Math.min(38, 262 / Math.max(1, count))
        return <g key={id} transform={\`translate(1100 \${12 + i * h})\`}>
          <rect y="24" width="290" height={h - 34} rx="10" fill="#0b2422cc" /><g transform="translate(145 27)"><Plate p={who(id)} w={290} h={50} round={10} active={!over && id === w} fill={TILE} ink="#fff" accent="#FFD25E" value={count} /></g>
          <text x="14" y="72" fontSize="20" fontWeight="700" fill="#FFD25E">{ROLE[b.roles[id]!].name}</text>{b.roles[id] === 'planner' && b.stored && <g transform="translate(262 74) scale(.55)"><EventPicture e={b.stored} /></g>}
          {Array.from({ length: count }, (_, j) => { const c = hand?.[j], e = c === undefined ? null : eventOf(c); return <g key={j} transform={\`translate(\${14 + j * step} 81)\`}><rect width="32" height={h > 120 ? 30 : 18} rx="4" fill={c === undefined ? BRASS : e ? '#fff' : PAINT[TOWNS[c]!.colour]} stroke={INK} strokeWidth="2.500" />{c === undefined ? <path d={\`M7 \${h > 120 ? 15 : 9} H25\`} stroke={INK} strokeWidth="2.500" /> : e ? <g transform={\`translate(16 \${h > 120 ? 15 : 9}) scale(.32)\`}><EventPicture e={e} /></g> : <text x="16" y={h > 120 ? 21 : 14.5} textAnchor="middle" fontSize="15" fontWeight="700" fill="#fff">{TOWNS[c]!.name.slice(0, 2)}</text>}</g> })}
        </g>
      })}
      <g transform={\`translate(1100 \${y})\`}>
        <rect width="290" height="136" rx="10" fill="#0b2422cc" />
        {DISEASES.map((d, i) => <g key={d} transform={\`translate(\${40 + i * 70} 48)\`}><Flask d={d} state={b.eradicated.includes(d) ? 'gone' : b.cured.includes(d) ? 'cured' : 'open'} /><g transform="translate(-16 68)"><Cube d={d} s={0.85} /><text x="17" y="7" fontSize="20" fontWeight="700" fill={supply(b, d) < 6 ? '#FF9C8E' : '#fff'}>{supply(b, d)}</text></g></g>)}
      </g>
      <g transform={\`translate(1100 \${y + 148})\`}><text x="4" y="16" fontSize="21" fontWeight="700" fill={PAPER}>Outbreaks</text><g transform="translate(0 24)"><Curve n={Math.min(b.outbreaks, OUTBREAKS)} h={h > 112 && n > 2 ? 104 : 112} /></g></g>
      <g transform={\`translate(1100 \${y + 296})\`}>
        <text x="4" y="12" fontSize="21" fontWeight="700" fill={PAPER}>Infection Rate: {b.perTurn} a turn</text>
        <path d="M36 26 H274 a14 14 0 0 1 0 28 H36 a21 21 0 1 1 0 -28Z" fill={PAPER} stroke={INK} strokeWidth="3" /><path d={\`M24 40 H\${58 + b.rate * 35}\`} stroke={FEVER} strokeWidth="13" strokeLinecap="round" style={{ transition: 'all 700ms ease' }} /><circle cx="21" cy="40" r="13" fill={FEVER} />
        {RATE.map((r, i) => <text key={i} x={58 + i * 35} y="47" textAnchor="middle" fontSize="20" fontWeight="800" fill={i <= b.rate ? '#fff' : INK}>{r}</text>)}
      </g>
      <g transform={\`translate(1100 \${y + 368})\`}>
        {[{ x: 0, t: 'Player cards', v: String(b.deck), low: b.deck < 8 }, { x: 149, t: 'Infected', v: String(b.infected.length), low: false }].map((d) => <g key={d.t} transform={\`translate(\${d.x} 0)\`}><rect width="141" height="68" rx="10" fill="#0b2422cc" stroke={d.low ? FEVER : 'none'} strokeWidth="4" /><text x="70" y="32" textAnchor="middle" fontSize="29" fontWeight="800" fill={d.low ? '#FF9C8E' : '#fff'}>{d.v}</text><text x="70" y="56" textAnchor="middle" fontSize="19" fontWeight="600" fill={MINT}>{d.t}</text></g>)}
      </g>
      {b.drawn.length > 0 && !over && b.phase === 'draw' && n < 4 && <g transform={\`translate(1100 \${y + 448})\`}><text x="4" y="20" fontSize="21" fontWeight="700" fill={PAPER}>Just drawn</text>{b.drawn.map((c, i) => <g key={i} transform={\`translate(\${i * 149} 30)\`}><rect width="141" height="40" rx="8" fill={c === EPIDEMIC ? FEVER : c < 0 ? BRASS : eventOf(c) ? '#fff' : PAINT[TOWNS[c]!.colour]} stroke={INK} strokeWidth="3" /><text x="70" y="27" textAnchor="middle" fontSize="18" fontWeight="700" fill={c < 0 || eventOf(c) ? INK : '#fff'}>{c < 0 ? 'A card' : eventOf(c) ? EVENT[eventOf(c)!].name : cardName(c)}</text></g>)}</g>}
    </svg>
  )
}
`;export{e as default};