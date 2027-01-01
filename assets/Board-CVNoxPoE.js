var e=`import { plural } from '../../../shared/game'
import { Plate, Say, Spots } from '../../kit/ui'
import { colourOf } from '../../../shared/protocol'
import { findPlayer, type BoardProps } from '../../views'
import { isResource, type Public, type Spot } from './engine'
import { NAME, PRESENT, RESOURCES, total, WORTH } from './goods'
import { Axe, BONE, Building, Card, Crew, DEEP, Figure, Goods, Hand, OCHRE, Place, PLACE_NAME, RUST, SOOT, Wall } from './pieces'

const GATHER = ['food', 'wood', 'clay', 'stone', 'gold'] as const, HOME = ['tool', 'hut', 'field'] as const
/** The valley painted on the cave wall, and the four tribes beside it. */
export function Board({ board: b, players }: BoardProps<Public>) {
  const who = (id: string) => findPlayer(players, id), name = (id: string) => who(id).name
  const l = b.last, over = !!b.end, w = b.waiting, at = (s: Spot) => b.figures[s] ?? []
  const title = over ? 'The tribes have settled' : b.phase === 'place' ? \`\${name(w)} sends out figures\` : b.phase === 'roll' ? \`\${name(w)} counts the dice\` : b.phase === 'gifts' ? \`\${name(w)} takes a gift\` : b.phase === 'feed' ? \`\${name(w)} has to feed the tribe\` : \`\${name(w)} puts them to work\`
  const where = (s?: Spot) => (!s ? '' : PLACE_NAME[s] ? \`the \${PLACE_NAME[s]!.toLowerCase()}\` : s[0] === 'c' ? 'a Civilization card' : 'a building')
  const what = over ? 'All points are counted' : !l ? 'Gather, grow, build and learn' : l.type === 'place' ? \`\${name(l.playerId)} sent \${l.n} to \${where(l.at)}\` : l.type === 'roll' ? \`\${name(l.playerId)} rolled \${total(l.roll!.dice)}\` : l.type === 'take' ? \`\${name(l.playerId)} rolled \${total(l.roll!.dice)}\${l.extra ? \` + \${l.extra}\` : ''} and got \${l.got} \${l.roll!.of === 'food' ? 'food' : NAME[l.roll!.of]}\` : l.type === 'use' ? (l.at === 'tool' ? \`\${name(l.playerId)} made a tool\` : l.at === 'hut' ? \`The tribe of \${name(l.playerId)} grew\` : \`\${name(l.playerId)} worked the field\`) : l.type === 'card' ? \`\${name(l.playerId)} took a Civilization card\` : l.type === 'build' ? \`\${name(l.playerId)} built for \${plural(l.points!, 'point')}\` : l.type === 'gift' ? \`\${name(l.playerId)} took \${PRESENT[l.n! - 1] === 'tool' ? 'a tool' : PRESENT[l.n! - 1] === 'field' ? 'a step on the Field' : NAME[PRESENT[l.n! - 1] as 'wood']}\` : l.type === 'starve' ? \`The tribe of \${name(l.playerId)} goes hungry: −10\` : l.type === 'feed' ? \`\${name(l.playerId)} traded resources for food\` : \`\${name(l.playerId)} left \${where(l.at)}\`
  const roll = b.roll, n = b.order.length, h = Math.min(272, 976 / n)
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={\`\${title}. \${what}. Round \${b.round}. \${b.order.map((id) => { const t = b.tribes[id]!; return \`\${name(id)}: \${t.score} points, \${t.figures} figures, \${t.food} food\` }).join('. ')}\`}>
      <Say x={10} y={0} w={1080} h={62} size={44} colour={BONE} font="var(--font-display)" weight={600}>{title}</Say>
      <Say x={10} y={60} w={1080} h={38} size={26} colour="#F6B94E" weight={600}>{what}</Say>
      <g transform="translate(6 102)"><Wall w={1084} h={892} /></g>
      {GATHER.map((s, i) => { const x = 126 + i * 208, on = !over && l?.at === s && ['roll', 'place'].includes(l.type); return <g key={s} transform={\`translate(\${x} 122)\`}>{on && <rect className="glow" x="-102" y="-2" width="204" height="300" rx="20" fill="none" stroke={BONE} strokeWidth="5" />}<g transform="translate(0 78) scale(1.1)"><Place at={s} /></g><text x="-8" y="134" textAnchor="middle" fontSize="24" fontWeight="700" fill={SOOT}>{PLACE_NAME[s]}</text><g transform="translate(82 124)"><text textAnchor="middle" y="9" fontSize="24" fontWeight="800" fill={RUST}>÷{WORTH[s]}</text></g><g transform="translate(0 170)"><Crew list={at(s)} who={who} /></g>{isResource(s) && !over && at(s).length < 3 && <text y={at(s).length * 40 + 172} textAnchor="middle" fontSize="19" fontWeight="600" fill={SOOT} opacity=".75">{7 - at(s).reduce((k, f) => k + f.n, 0)} of 7 free</text>}</g> })}
      {HOME.map((s, i) => <g key={s} transform={\`translate(\${126 + i * 208} 452)\`}><g transform="translate(-44 46) scale(.92)"><Place at={s} /></g><text x="60" y="38" textAnchor="middle" fontSize="23" fontWeight="700" fill={SOOT}>{s === 'tool' ? 'Tools' : PLACE_NAME[s]}</text><text x="60" y="64" textAnchor="middle" fontSize="19" fontWeight="600" fill={RUST}>{s === 'hut' ? 'takes 2' : 'takes 1'}</text><g transform="translate(0 112)"><Crew list={at(s)} who={who} /></g></g>)}
      <g transform="translate(860 520)">
        <rect x="-204" y="-74" width="408" height="152" rx="20" fill={DEEP} opacity=".82" stroke={SOOT} strokeWidth="4" />
        {roll ? <>{roll.dice.map((d, i) => { const m = roll.dice.length, k = m > 5 ? Math.ceil(m / 2) : m; return <g key={\`\${l?.count}-\${i}\`} className="pop" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}><g transform={\`translate(\${((i % k) - (k - 1) / 2) * 60} \${m > 5 ? (i < k ? -44 : 12) : -20}) scale(.5)\`}><rect x="-48" y="-48" width="96" height="96" rx="20" fill={BONE} stroke={SOOT} strokeWidth="6" /><Spots face={d} fill={SOOT} /></g></g> })}<g transform="translate(0 56)"><text x="-16" textAnchor="middle" fontSize="25" fontWeight="700" fill={BONE}>{total(roll.dice)} ÷ {WORTH[roll.of]} = {Math.floor(total(roll.dice) / WORTH[roll.of])}</text><g transform="translate(78 -8)"><Goods of={roll.of} s={0.85} /></g></g></>
          : b.gifts ? <>{b.gifts.dice.map((d, i) => { const g = PRESENT[d - 1]!; return <g key={i} transform={\`translate(\${(i - (b.gifts!.dice.length - 1) / 2) * 90} -8)\`}><rect x="-36" y="-36" width="72" height="72" rx="14" fill={BONE} stroke={SOOT} strokeWidth="4" />{g === 'tool' ? <Axe n="+1" s={1.1} /> : g === 'field' ? <g transform="scale(.6)"><Place at="field" /></g> : <Goods of={g} s={1.4} />}</g> })}<text y="60" textAnchor="middle" fontSize="21" fontWeight="600" fill={BONE}>Gifts for everybody</text></>
            : <><text y="-32" textAnchor="middle" fontSize="23" fontWeight="700" fill={BONE}>Round {b.round}</text>{RESOURCES.map((r, i) => <g key={r} transform={\`translate(\${-138 + i * 92} 8)\`}><Goods of={r} s={1.15} /><text y="46" textAnchor="middle" fontSize="19" fontWeight="600" fill="#F6B94E">{WORTH[r]}</text></g>)}</>}
      </g>
      <g transform="translate(0 632)">
        <text x="290" y="16" textAnchor="middle" fontSize="23" fontWeight="700" fill={SOOT}>Civilization cards: {b.deck} left</text><text x="816" y="16" textAnchor="middle" fontSize="23" fontWeight="700" fill={SOOT}>Buildings</text>
        {b.row.map((c, i) => <g key={i} transform={\`translate(\${94 + i * 134} 156)\`}>{c === null ? <rect x="-62" y="-96" width="124" height="192" rx="11" fill="none" stroke={SOOT} strokeWidth="3" strokeDasharray="9 9" opacity=".6" /> : <g key={c} className="pop" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}><Card c={c} /></g>}<g transform="translate(0 124)"><circle r="17" fill={DEEP} /><text y="8" textAnchor="middle" fontSize="22" fontWeight="800" fill={BONE}>{i + 1}</text></g><g transform="translate(0 164)"><Crew list={at(\`c\${i}\`)} who={who} w={78} /></g></g>)}
        {b.tops.map((t, i) => <g key={i} transform={\`translate(\${636 + i * 126} 128)\`}>{t === null ? <rect x="-60" y="-40" width="120" height="104" rx="11" fill="none" stroke={RUST} strokeWidth="4" strokeDasharray="9 9" /> : <><path d="M-54 58 v12 h116 v-88" fill="none" stroke={SOOT} strokeWidth="6" strokeLinejoin="round" /><g transform="scale(.93)"><Building b={t} /></g></>}<text y="104" textAnchor="middle" fontSize="20" fontWeight="700" fill={b.pileSizes[i]! < 2 ? RUST : SOOT}>{b.pileSizes[i] ? \`\${b.pileSizes[i]} left\` : 'empty'}</text><g transform="translate(0 140)"><Crew list={at(\`b\${i}\`)} who={who} w={78} /></g></g>)}
        <text x="816" y="320" textAnchor="middle" fontSize="19" fontWeight="600" fill={SOOT}>The game ends when a pile is empty.</text>
      </g>
      {b.order.map((id, i) => {
        const t = b.tribes[id]!, { hex } = colourOf(who(id).colour), e = b.end?.[id]
        return <g key={id} transform={\`translate(1100 \${12 + i * h})\`}>
          <rect y="26" width="290" height={h - 36} rx="12" fill="#1c0f0ad0" /><g transform={\`translate(252 \${h - 62})\`} opacity=".22"><Hand fill={hex} s={0.72} r={8} /></g>
          <g transform="translate(145 29)"><Plate p={who(id)} w={290} h={54} round={12} active={!over && id === w} fill="#4a2a1a" ink="#fff" accent="#F6B94E" value={t.score} /></g>
          <g fontSize="22" fontWeight="700" fill={BONE}>
            <g transform="translate(24 86)"><Figure hex={hex} s={0.95} /><text x="16" y="8">{b.phase === 'place' ? \`\${t.left}/\${t.figures}\` : t.figures}</text></g><g transform="translate(112 86)"><Goods of="food" s={0.72} /><text x="18" y="8">{t.food}</text></g><g transform="translate(196 84)"><g transform="scale(.32)"><Place at="field" /></g><text x="20" y="10">+{t.field}</text></g>
            {RESOURCES.map((r, k) => <g key={r} transform={\`translate(\${24 + k * 70} 132)\`} opacity={t.goods[k] ? 1 : 0.45}><Goods of={r} s={0.8} /><text x="19" y="8">{t.goods[k]}</text></g>)}
            {e ? <g transform="translate(14 172)" fontSize="19" fontWeight="600" fill="#D9B48A"><text>Signs {e.signs}, people {e.farmer + e.toolmaker + e.builder + e.shaman}</text><text y="26">Resources {e.goods}, buildings {t.buildings.length}</text></g>
              : <g transform="translate(26 182)">{t.tools.map((x, k) => <g key={k} transform={\`translate(\${k * 36} 0)\`}><Axe n={x} used={t.used[k]} s={0.78} /></g>)}{t.once.map((x, k) => <g key={\`o\${k}\`} transform={\`translate(\${(t.tools.length + k) * 36} 0)\`}><Axe n={x} s={0.78} /><path d="M-16 19 H16" stroke={OCHRE} strokeWidth="3" /></g>)}{!t.tools.length && !t.once.length && <text x="-12" y="6" fontSize="19" fontWeight="600" fill="#D9B48A">no tools</text>}</g>}
            {h > 236 && !e && <g transform="translate(14 230)" fontSize="19" fontWeight="600" fill="#D9B48A"><text>{plural(t.cards, 'card')}, {plural(t.buildings.length, 'building')}</text></g>}
          </g>
          {id === b.first && !over && <g transform="translate(276 58)"><circle r="14" fill={OCHRE} stroke={SOOT} strokeWidth="3" /><text y="7" textAnchor="middle" fontSize="18" fontWeight="800" fill={SOOT}>1</text></g>}
        </g>
      })}
    </svg>
  )
}
`;export{e as default};