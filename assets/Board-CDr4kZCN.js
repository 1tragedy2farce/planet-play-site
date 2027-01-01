var e=`import { plural } from '../../../shared/game'
import { Avatar } from '../../../ui/avatars'
import { colourOf } from '../../../shared/protocol'
import { Say } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import { GEMS, GOLD, NOBLES } from './cards'
import type { Public } from './engine'
import { Back, BRASS, Development, Gem, gemName, IVORY, NIGHT, Noble, PEACOCK, Whiplash } from './pieces'

const W = 1.62, STEP = 178, ROW = 203
/** The counter of the shop: nobles above, three rows of cards, gems in front, and what everybody owns on the right. */
export function Board({ board: b, players }: BoardProps<Public>) {
  const name = (id: string) => findPlayer(players, id).name
  const l = b.last
  const said = b.phase === 'done' ? 'The shop is closed' : b.phase === 'return' ? \`\${name(b.turn)} returns tokens\` : b.phase === 'noble' ? \`\${name(b.turn)} chooses a noble\` : \`\${name(b.turn)} to go\`
  const news = !l ? 'Take gems, reserve a card or buy one' : l.noble !== null ? \`\${NOBLES[l.noble]!.name} visits \${name(l.playerId)}\` : l.type === 'take' ? \`\${name(l.playerId)} took \${l.gems.length === 2 && l.gems[0] === l.gems[1] ? \`2 of \${gemName(l.gems[0]!)}\` : l.gems.map(gemName).join(', ')}\` : l.type === 'reserve' ? \`\${name(l.playerId)} reserved a card\` : l.type === 'buy' ? \`\${name(l.playerId)} bought a card\` : \`\${name(l.playerId)} passed\`
  const h = Math.min(218, 870 / b.order.length)
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={\`\${said}. \${news}. \${b.order.map((id) => \`\${name(id)} has \${plural(b.hands[id]!.points, 'point')}\`).join(', ')}\`}>
      <rect x="8" y="14" width="916" height="980" rx="30" fill="#000" opacity=".4" /><rect x="8" y="6" width="916" height="980" rx="30" fill={PEACOCK} stroke={BRASS} strokeWidth="7" /><path d="M30 60 Q30 28 62 28 M870 28 Q902 28 902 60 M902 932 Q902 964 870 964 M62 964 Q30 964 30 932" fill="none" stroke={BRASS} strokeWidth="4" />
      {b.nobles.map((n, i) => <g key={n} transform={\`translate(\${466 + (i - (b.nobles.length - 1) / 2) * 164 - 74} 22) scale(1.48)\`}><Noble id={n} /></g>)}
      {[2, 1, 0].map((lv, r) => <g key={lv} transform={\`translate(28 \${184 + r * ROW})\`}>
        {b.decks[lv]! > 0 ? <g transform={\`scale(\${W})\`}><rect x="5" y="4" width="100" height="118" rx="9" fill={NIGHT} opacity=".6" /><Back level={lv + 1} /><circle cx="50" cy="55" r="22" fill={IVORY} stroke={NIGHT} strokeWidth="3" /><text x="50" y="64" textAnchor="middle" fontSize="25" fontWeight="900" fill={NIGHT}>{b.decks[lv]}</text></g> : <rect x="4" y="4" width="154" height="183" rx="14" fill="none" stroke={BRASS} strokeWidth="3" strokeDasharray="9 9" opacity=".5" />}
        {b.market[lv]!.map((c, i) => <g key={i} transform={\`translate(\${STEP * (i + 1)} 0)\`}>{c === null ? <rect x="4" y="4" width="154" height="183" rx="14" fill="none" stroke={BRASS} strokeWidth="3" strokeDasharray="9 9" opacity=".5" /> : <g key={c} className={l && l.level === lv + 1 && l.type !== 'take' ? 'pop' : undefined}><g transform={\`scale(\${W})\`}><Development id={c} /></g></g>}</g>)}
      </g>)}
      {[...GEMS.keys(), GOLD].map((g) => <g key={g} transform={\`translate(\${104 + g * 145} 880)\`}>
        <circle r="66" cy="6" fill="#000" opacity=".35" />{b.bank[g]! > 0 && <><circle r="66" fill={IVORY} stroke={BRASS} strokeWidth="7" /><g transform="translate(-9 -7)"><Gem g={g} r={43} /></g></>}{!b.bank[g] && <circle r="62" fill="none" stroke={BRASS} strokeWidth="4" strokeDasharray="9 9" />}
        <circle cx="42" cy="40" r="28" fill={NIGHT} stroke={BRASS} strokeWidth="4" /><text x="42" y="53" textAnchor="middle" fontSize="38" fontWeight="900" fill="#fff">{b.bank[g]}</text>
      </g>)}
      <g transform="translate(1162 0)">
        <Say x={-222} y={6} w={444} h={54} size={said.length > 23 ? 26 : said.length > 17 ? 32 : 40} colour="#F4D88D" font="var(--font-display)" weight={900}>{said}</Say>
        <Say x={-222} y={60} w={444} h={56} size={23} colour={IVORY}>{b.final && b.phase !== 'done' ? \`Last round! \${news}\` : news}</Say>
        {b.order.map((id, i) => { const p = findPlayer(players, id); const x = b.hands[id]!; const on = id === b.turn && b.phase !== 'done'; const c = colourOf(p.colour).hex; return (
          <g key={id} transform={\`translate(-222 \${120 + i * h})\`}>
            <rect width="444" height={h - 12} rx="18" fill="#33254a" stroke={on ? c : BRASS} strokeWidth={on ? 9 : 3} />
            <foreignObject x="12" y="10" width="58" height="58"><Avatar avatar={p.avatar} colour={p.colour} className="block h-full w-full" /></foreignObject>
            <Say x={80} y={8} w={212} h={62} size={p.name.length > 11 ? 25 : 30} colour="#fff" align="left">{p.name}</Say>
            {x.nobles.map((n, k) => <g key={n} transform={\`translate(\${312 - k * 40} 13) scale(.5)\`}><Noble id={n} /></g>)}
            <circle cx="400" cy="40" r="31" fill={IVORY} stroke={BRASS} strokeWidth="4" /><text x="400" y="54" textAnchor="middle" fontSize="38" fontWeight="900" fill={NIGHT}>{x.points}</text>
            {[...GEMS.keys(), GOLD].map((g) => <g key={g} transform={\`translate(\${42 + g * 60} 0)\`}>
              {g < 5 && <g opacity={x.bonus[g] ? 1 : 0.3}><rect x="-24" y="78" width="48" height="52" rx="7" fill={IVORY} stroke={NIGHT} strokeWidth="3" /><g transform="translate(0 104)"><Gem g={g} n={x.bonus[g]!} r={20} /></g></g>}
              <g transform="translate(0 165)" opacity={x.tokens[g] ? 1 : 0.3}><circle r="27" fill="#F0E2C0" stroke={BRASS} strokeWidth="4" /><Gem g={g} n={x.tokens[g]!} r={19} /></g>
            </g>)}
            <g transform="translate(400 0)">{x.reserved.map((lv, k) => <g key={k} transform={\`translate(\${-34 + k * 16} \${82 + k * 6}) scale(.45)\`}><Back level={lv} /></g>)}<text y="186" textAnchor="middle" fontSize="19" fontWeight="700" fill={IVORY}>{x.reserved.length ? \`\${x.reserved.length} held\` : ''}</text></g>
          </g>) })}
        {b.order.length < 4 && <g transform={\`translate(0 \${150 + b.order.length * h + 30})\`}><Whiplash /><Say x={-210} y={34} w={420} h={80} size={24} colour={IVORY}>{\`Squares are bonuses, circles are tokens. \${b.config.goal} points start the last round.\`}</Say></g>}
      </g>
    </svg>
  )
}
`;export{e as default};