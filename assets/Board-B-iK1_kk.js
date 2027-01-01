var e=`import { plural } from '../../../shared/game'
import { colourOf } from '../../../shared/protocol'
import { Mark, Plate, Say } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import { citySpaces, HOUSE, SPACES, type Public } from './engine'
import { BUILDINGS, GOOD, GOODS, ROLE } from './town'
import { Barrel, Chip, Colonist, CORAL, Doubloon, Front, Hull, INK, layCity, NIGHT, PLASTER, Plot, RoleSign, SAND, SUN } from './pieces'

const TW = 47, CW = 88
/** One strip of coast for every player; the harbour, the roles and the market on the right. */
export function Board({ board: b, players }: BoardProps<Public>) {
  const who = (id: string) => findPlayer(players, id), name = (id: string) => who(id).name
  const l = b.last, over = !!b.end, w = b.queue[0] ?? b.picker, role = b.role ? ROLE[b.role].name : ''
  const title = over ? 'The harbour closes' : b.phase === 'role' ? \`\${name(b.picker)} chooses a role\` : b.phase === 'mayor' ? 'Everybody places colonists' : b.phase === 'store' ? \`\${name(w)} stores goods\` : \`\${role}: \${name(w)}\`
  const me = l ? name(l.playerId) : ''
  const what = over ? b.ending ?? 'All points are counted' : !l ? 'Plant, build, produce and ship' : l.type === 'role' ? \`\${me} is the \${ROLE[l.role!].name}. \${ROLE[l.role!].all}\` : l.type === 'tile' ? \`\${me} planted \${l.tile === 'quarry' ? 'nothing, but has a quarry' : l.tile}\` : l.type === 'build' ? \`\${me} built the \${BUILDINGS[l.b!]!.name}\` : l.type === 'sell' ? \`\${me} sold \${l.good} for \${plural(l.coins!, 'doubloon')}\` : l.type === 'load' ? \`\${me} loaded \${l.n} \${l.good}\` : l.type === 'boat' ? \`\${me} shipped \${l.n} \${l.good} from the Boatyard\` : l.type === 'bonus' ? \`\${me} made one more \${l.good}\` : l.type === 'keep' ? \`\${me} stored what fits\` : \`\${me} passed\`
  const n = b.order.length, h = 886 / n, th = Math.min(74, (h - 22) / 2), sh = Math.min(104, (h - 22) / 2)
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={\`\${title}. \${what}. Round \${b.round}. \${b.order.map((id) => { const e = b.estates[id]!; return \`\${name(id)}: \${e.coins} doubloons, \${e.island.length} island tiles, \${plural(e.city.length, 'building')}\` }).join('. ')}\`}>
      <Say x={10} y={0} w={1020} h={62} size={46} colour={PLASTER} font="var(--font-display)" weight={600}>{title}</Say>
      <Say x={10} y={60} w={1020} h={38} size={25} colour={SUN} weight={600}>{b.ending && !over ? \`Last round. \${what}\` : what}</Say>
      {b.order.map((id, i) => {
        const e = b.estates[id]!, on = !over && b.queue.includes(id) && (b.phase === 'mayor' || id === w), t = b.end?.[id], spots = layCity(e.city), top = (h - 10 - sh * 2 - 4) / 2, ttop = (h - 10 - th * 2 - 4) / 2
        return <g key={id} transform={\`translate(10 \${106 + i * h})\`}>
          <rect width="1022" height={h - 10} rx="14" fill="#07212ac4" stroke={on ? colourOf(who(id).colour).hex : 'none'} strokeWidth="5" />
          <g transform="translate(110 34)"><Plate p={who(id)} w={204} h={48} round={12} active={on} fill="#15505b" ink="#fff" /></g>
          <g transform="translate(0 82)" fontSize="23" fontWeight="800" fill={PLASTER}>
            <g transform="translate(28 0)"><Doubloon s={0.85} /><text x="18" y="8">{e.coins}</text></g><g transform="translate(94 0)"><Colonist /><text x="16" y="8">{e.quay ? \`\${e.quay} idle\` : e.island.filter((x) => x.on).length + e.city.reduce((k, c) => k + c.on, 0)}</text></g>{(e.points !== null || t) && <g transform="translate(166 0)"><Chip s={0.85} /><text x="18" y="8">{t ? t.shipped + t.buildings + t.large : e.points}</text></g>}
          </g>
          <g transform={\`translate(0 \${Math.min(124, h - 40)})\`} fontSize="20" fontWeight="800" fill={PLASTER}>{e.goods.some(Boolean) ? GOODS.map((g, k) => ({ g, n: e.goods[k]! })).filter((x) => x.n).map(({ g, n: q }, k) => <g key={g} transform={\`translate(\${22 + k * 41} 0)\`}><Barrel of={g} s={0.74} /><g transform="translate(9 13)"><circle r="10.500" fill={NIGHT} /><text y="6" textAnchor="middle" fontSize="16.500">{q}</text></g></g>) : <text x="14" y="8" fontSize="19" fontWeight="600" fill="#A8DCD3">{t ? \`\${t.shipped} shipped\` : 'no goods'}</text>}</g>
          {h > 190 && <text x="14" y={174} fontSize="19" fontWeight="600" fill="#A8DCD3">{t ? \`\${t.buildings} + \${t.large} buildings\` : \`City \${citySpaces(e)} of \${SPACES}\`}</text>}
          <g transform={\`translate(216 \${ttop})\`}>{Array.from({ length: SPACES }, (_, k) => { const x = e.island[k]; return <g key={k} transform={\`translate(\${(k % 6) * TW} \${Math.floor(k / 6) * (th + 4)})\`}>{x ? <g key={x.tile} className="pop" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}><Plot tile={x.tile} on={x.on} w={TW - 2} h={th} /></g> : <rect x="2" y="2" width={TW - 6} height={th - 4} rx="6" fill="#ffffff10" />}</g> })}</g>
          <g transform={\`translate(\${216 + 6 * TW + 6} \${top})\`}>{Array.from({ length: SPACES }, (_, k) => <rect key={k} x={(k % 6) * CW * 0.97 + 2} y={Math.floor(k / 6) * (sh + 4) + 2} width={CW * 0.97 - 6} height={sh - 4} rx="6" fill="#ffffff10" />)}{e.city.map((c, k) => { const { col, row, span } = spots[k]!; return <g key={c.b} transform={\`translate(\${col * CW * 0.97} \${row * (sh + 4)})\`}><g className="pop" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}><Front b={c.b} on={c.on} w={CW * 0.97 * span - 3} h={sh} /></g></g> })}</g>
          {id === b.governor && !over && <g transform="translate(208 12)"><circle r="15" fill={CORAL} stroke={INK} strokeWidth="3" /><path d="M-8 5 L-9 -6 L-3 0 L0 -8 L3 0 L9 -6 L8 5Z" fill={PLASTER} /></g>}
        </g>
      })}
      <g transform="translate(1044 10)">
        {b.roles.map((r, i) => { const p = r.by ? who(r.by) : null; return <g key={r.role} transform={\`translate(\${(i % 2) * 176} \${Math.floor(i / 2) * 60})\`}><rect width="170" height="54" rx="12" fill={r.role === b.role ? CORAL : p ? '#07212a88' : '#07212ad8'} stroke={r.role === b.role ? PLASTER : 'none'} strokeWidth="3" /><g transform="translate(25 27)" opacity={p && r.role !== b.role ? 0.5 : 1}><RoleSign role={r.role} s={0.76} /></g><text x="47" y="35" fontSize="20" fontWeight="700" fill={r.role === b.role ? INK : p ? '#8DB9B8' : PLASTER}>{ROLE[r.role].name}</text>{p ? <g transform="translate(158 9)"><circle r="13" fill={colourOf(p.colour).hex} stroke={INK} strokeWidth="2.500" /><Mark colour={p.colour} r={7.5} fill={INK} /></g> : r.coins > 0 && <g transform="translate(158 9)"><Doubloon n={\`+\${r.coins}\`} s={0.95} /></g>}</g> })}
      </g>
      <g transform="translate(1044 268)">
        <rect width="346" height="206" rx="14" fill="#07212ac4" /><text x="14" y="28" fontSize="22" fontWeight="700" fill={SUN}>Cargo ships</text>
        {b.ships.map((x, i) => <g key={x.size} transform={\`translate(12 \${58 + i * 54}) scale(.92)\`}><Hull {...x} /></g>)}
      </g>
      <g transform="translate(1044 484)">
        <rect width="346" height="96" rx="14" fill="#07212ac4" /><text x="14" y="28" fontSize="22" fontWeight="700" fill={SUN}>Trading house</text>
        {Array.from({ length: HOUSE }, (_, i) => <g key={i} transform={\`translate(\${36 + i * 48} 64)\`}>{b.house[i] ? <Barrel of={b.house[i]!} s={0.95} /> : <rect x="-17" y="-19" width="34" height="38" rx="7" fill="none" stroke={PLASTER} strokeWidth="2" strokeDasharray="5 5" opacity=".6" />}</g>)}
        <text x="334" y="57" textAnchor="end" fontSize="19" fontWeight="600" fill="#A8DCD3">{HOUSE - b.house.length} free</text>
      </g>
      <g transform="translate(1044 590)">
        <rect width="346" height="134" rx="14" fill="#07212ac4" /><text x="14" y="28" fontSize="22" fontWeight="700" fill={SUN}>Plantations</text><text x="332" y="28" textAnchor="end" fontSize="19" fontWeight="600" fill="#A8DCD3">{plural(b.quarries, 'quarry', 'quarries')}</text>
        {b.row.map((t, i) => <g key={\`\${i}-\${t}\`} transform={\`translate(\${14 + i * 54} 40)\`}><Plot tile={t} on={false} w={50} h={56} /></g>)}{!b.row.length && <text x="14" y="76" fontSize="20" fill="#A8DCD3">none left</text>}
        <text x="14" y="122" fontSize="19" fontWeight="600" fill="#A8DCD3">{b.tiles} more face down</text>
      </g>
      <g transform="translate(1044 734)">
        <rect width="346" height="254" rx="14" fill="#07212ac4" />
        <g fontSize="22" fontWeight="700" fill={PLASTER}>
          <g transform="translate(30 34)"><Colonist s={1.2} /><text x="24" y="8">{b.ship} on the ship</text></g><text x="332" y="42" textAnchor="end" fontSize="20" fontWeight="600" fill="#A8DCD3">{b.colonists} to come</text>
          <g transform="translate(30 82)"><Chip /><text x="24" y="8">{plural(b.chips, 'victory point')}</text></g>
          <text x="14" y="134" fontSize="20" fill={SUN}>Goods left</text>
          {GOODS.map((g, i) => <g key={g} transform={\`translate(\${38 + i * 66} 172)\`}><Barrel of={g} s={0.95} /><text y="46" textAnchor="middle" fontSize="21">{b.supply[i]}</text><text y="68" textAnchor="middle" fontSize="18" fontWeight="600" fill={SAND}>{GOOD[g].price ? \`+\${GOOD[g].price}\` : '0'}</text></g>)}
        </g>
      </g>
    </svg>
  )
}
`;export{e as default};