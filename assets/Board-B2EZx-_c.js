var e=`import { plural } from '../../../shared/game'
import { Plate, Say } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import { POWER, RACE } from './beasts'
import type { Public } from './engine'
import { Camp, Coin, GOLD, Hero, INK, LandMap, LEATHER, Shield, TERRAIN, VELLUM, Vine } from './pieces'
import { regionsOf } from './engine'

/** The painted page on the left; players and the row of banners on the right. */
export function Board({ board: b, players }: BoardProps<Public>) {
  const who = (id: string) => findPlayer(players, id), name = (id: string) => who(id).name
  const l = b.last, over = !!b.end, w = b.waiting, map = regionsOf(b), side = b.sides[b.turn]!
  const combo = side.race && side.power ? \`\${POWER[side.power].name} \${RACE[side.race].name}\` : ''
  const title = over ? 'There is no elbow room left' : b.phase === 'retreat' ? \`\${name(w)} regroups\` : b.phase === 'pick' ? \`\${name(w)} picks a race\` : b.phase === 'conquer' ? \`\${name(w)} conquers\` : b.phase === 'deploy' ? \`\${name(w)} redeploys\` : \`\${name(w)} thinks it over\`
  const place = l?.at !== undefined ? \`a \${TERRAIN[map[l.at]!.terrain]}\` : ''
  const what = over ? 'All Victory coins are on the table' : !l ? 'Pick a race and a power, and make some room' : l.type === 'pick' ? \`\${name(l.playerId)} leads the \${POWER[l.power!].name} \${RACE[l.race!].name}\` : l.type === 'decline' ? \`\${name(l.playerId)} goes In Decline\` : l.type === 'score' ? \`\${name(l.playerId)} earned \${plural(l.coins!, 'coin')}\` : l.type === 'roll' || l.type === 'die' ? \`The die shows \${l.die}\${l.at === undefined ? '' : l.won ? \`: \${place} is taken\` : ': not enough'}\` : l.type === 'abandon' ? \`\${name(l.playerId)} left \${place}\` : l.type === 'peace' ? (l.who ? \`\${name(l.playerId)} makes peace with \${name(l.who)}\` : '') : l.type === 'charm' ? \`The Foxes charmed \${place}\` : l.type === 'dragon' ? \`The Dragon takes \${place}\` : l.at !== undefined && l.type === 'conquer' ? \`\${combo || name(l.playerId)} took \${place}\` : \`\${name(l.playerId)} is busy\`
  const n = b.order.length, h = n > 4 ? 92 : n > 3 ? 104 : 116, y = 14 + n * h
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={\`\${title}. \${what}. Turn \${b.round} of \${b.rounds}. \${b.order.map((id) => { const s = b.sides[id]!; return \`\${name(id)}: \${s.race ? \`\${POWER[s.power!].name} \${RACE[s.race].name}\` : 'no active race'}, \${b.plots.filter((p) => p.owner === id).length} Regions\` }).join('. ')}\`}>
      <Say x={10} y={0} w={1080} h={62} size={54} colour={VELLUM} font="var(--font-display)" weight={600}>{title}</Say>
      <Say x={10} y={60} w={1080} h={38} size={26} colour="#F6CB5D" weight={600}>{what}</Say>
      <rect x="8" y="104" width="1080" height="886" rx="8" fill={VELLUM} stroke={GOLD} strokeWidth="6" /><rect x="22" y="118" width="1052" height="858" rx="4" fill="none" stroke={INK} strokeWidth="2" />
      <g transform="translate(66 143)"><Vine w={960} /></g>
      <g transform="translate(34 166)"><g transform="scale(1.028 1.0)"><LandMap land={b.land} plots={b.plots} who={who} fresh={over ? [] : l?.at !== undefined && ['conquer', 'roll', 'dragon', 'charm'].includes(l.type) && l.won !== false ? [l.at] : []} n={l?.n ?? 0} /></g></g>
      <g transform="translate(40 956)" fontWeight="700" fill={INK}>{Array.from({ length: b.rounds }, (_, i) => <g key={i} transform={\`translate(\${146 + i * 44} -7)\`}><circle r="17" fill={i + 1 === b.round && !over ? GOLD : i + 1 < b.round || over ? '#CBB88E' : 'none'} stroke={INK} strokeWidth="2.500" /><text y="7" textAnchor="middle" fontSize="20">{i + 1}</text></g>)}<text x="6" y="0" fontSize="23">Game turn</text><text x="1024" y="0" textAnchor="end" fontSize="21">{b.die !== null && !over ? \`The die waits: \${b.die}\` : over ? '' : [...Object.entries(b.peace).map(([x, z]) => \`Peace: \${name(x)} and \${name(z)}\`), \`\${plural(b.taken.length, 'conquest')} this turn\`].join('. ')}</text></g>
      {b.order.map((id, i) => {
        const s = b.sides[id]!, spare = s.hand + s.oldHand, lands = b.plots.filter((p) => p.owner === id).length
        return <g key={id} transform={\`translate(1100 \${12 + i * h})\`}>
          <rect y="24" width="290" height={h - 32} rx="10" fill="#260d0dd0" /><g transform="translate(145 25)"><Plate p={who(id)} w={290} h={48} round={10} active={!over && id === w} fill={LEATHER} ink="#fff" accent="#F6CB5D" value={over ? <>{b.end![id]} coins</> : <>{lands} {lands === 1 ? 'Region' : 'Regions'}</>} /></g>
          <g transform={\`translate(26 \${h - 29})\`}>{s.race ? <Shield race={s.race} n={spare} s={0.62} /> : null}</g>
          <text x={s.race ? 48 : 12} y={h - 22} fontSize="20" fontWeight="700" fill={VELLUM}>{s.race ? \`\${POWER[s.power!].name} \${RACE[s.race].name}\` : 'No Active race'}</text>
          {s.declined.map((d, k) => <g key={d.race} transform={\`translate(\${264 - k * 36} \${h - 29})\`}><Shield race={d.race} old s={0.5} /></g>)}
          {s.camps > 0 && <g transform="translate(270 66) scale(.8)"><Camp n={s.camps} /></g>}{s.heroes > 0 && <g transform="translate(240 66) scale(.8)"><Hero /></g>}
        </g>
      })}
      <g transform={\`translate(1100 \${y + 8})\`}>
        <text x="4" y="16" fontSize="22" fontWeight="700" fill="#F6CB5D">Races and powers</text>
        {b.combos.map((c, i) => { const H = Math.min(82, (940 - y) / 6); return <g key={\`\${c.race}-\${c.power}\`} transform={\`translate(0 \${26 + i * H})\`}><rect width="290" height={H - 8} rx="9" fill={VELLUM} stroke={GOLD} strokeWidth="3" /><g transform={\`translate(34 \${(H - 8) / 2 - 2})\`}><Shield race={c.race} s={0.8} /></g><text x="70" y={(H - 8) / 2 - 4} fontSize="21" fontWeight="700" fill={INK}>{POWER[c.power].name}</text><text x="70" y={(H - 8) / 2 + 20} fontSize="21" fontWeight="700" fill="#7A2A1A">{RACE[c.race].name}</text><text x={c.coins ? 208 : 274} y={(H - 8) / 2 + 9} textAnchor="end" fontSize="28" fontWeight="800" fill={INK}>{POWER[c.power].tokens + RACE[c.race].tokens}</text>{c.coins > 0 && <g transform={\`translate(238 \${(H - 8) / 2})\`}><Coin r={13} /><text x="17" y="8" fontSize="22" fontWeight="800" fill={INK}>{c.coins}</text></g>}</g> })}
      </g>
    </svg>
  )
}
`;export{e as default};