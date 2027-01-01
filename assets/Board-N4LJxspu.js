var e=`import { colourOf } from '../../../shared/protocol'
import { Avatar } from '../../../ui/avatars'
import { Mark, Say } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import { COLUMNS, HEIGHT, type Public } from './engine'
import { Climber, Die, DUSK, ICE, NAVY, ORANGE, ROCK, SAND, Tent } from './pieces'

const W = 88, H = 61
const X0 = 26, BASE = 936
const colX = (c: number) => X0 + (c - 2) * W + W / 2
const rowY = (h: number) => BASE - 44 - (h - 0.5) * H

/** Eleven routes up one mountain, the seven to the very top. */
export function Board({ board: b, players }: BoardProps<Public>) {
  const p = findPlayer(players, b.turn)
  const cols = Object.keys(b.markers).map(Number)
  const said = b.phase === 'done' ? \`\${p.name} wins!\` : b.phase === 'blown' ? \`\${p.name} has blown it!\` : b.phase === 'start' ? \`\${p.name} to roll\` : b.phase === 'pick' ? \`\${p.name} picks a route\` : 'Roll again or stop?'
  const ridge = COLUMNS.map((c) => \`L\${colX(c) - W / 2 - 10} \${rowY(HEIGHT[c]!) - 74} L\${colX(c)} \${rowY(HEIGHT[c]!) - 100} L\${colX(c) + W / 2 + 10} \${rowY(HEIGHT[c]!) - 74}\`).join(' ')
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={said}>
      <circle cx="250" cy="230" r="120" fill={DUSK} opacity=".9" />
      <path d={\`M-20 1000 V\${BASE - 200} \${ridge} L1040 1000Z\`} fill={ROCK} stroke={NAVY} strokeWidth="6" strokeLinejoin="round" />
      {[5, 6, 7, 8, 9].map((c) => <path key={c} d={\`M\${colX(c)} \${rowY(HEIGHT[c]!) - 97} l\${-W / 2 - 4} 24 v36 l18 -14 l14 22 l20 -24 l20 22 l18 -16 v-26Z\`} fill={ICE} />)}
      <path d={\`M-20 1000 V\${BASE - 30} Q300 \${BASE - 54} 520 \${BASE - 34} T1040 \${BASE - 36} V1000Z\`} fill={NAVY} />
      {COLUMNS.map((c) => {
        const won = b.won[c]
        const hex = won ? colourOf(findPlayer(players, won).colour).hex : ''
        const top = rowY(HEIGHT[c]!)
        return (
          <g key={c}>
            {Array.from({ length: HEIGHT[c]! }, (_, i) => <rect key={i} x={colX(c) - W / 2 + 4} y={rowY(i + 1) - H / 2 + 3} width={W - 8} height={H - 6} rx="7" fill={won ? hex : i + 1 === HEIGHT[c] ? DUSK : SAND} opacity={won ? 0.5 : 0.94} />)}
            <g transform={\`translate(\${colX(c)} \${top - 48})\`}><path d="M-34 -22 H34 V14 L0 28 L-34 14Z" fill={won ? hex : ORANGE} stroke={NAVY} strokeWidth="5" strokeLinejoin="round" /><text y="13" textAnchor="middle" fontWeight="600" fontSize="33" fill={won ? NAVY : '#fff8e8'} style={{ fontFamily: 'var(--font-display)' }}>{c}</text></g>
            <text x={colX(c)} y={BASE + 24} textAnchor="middle" fontWeight="600" fontSize="36" fill={won ? hex : SAND} style={{ fontFamily: 'var(--font-display)' }}>{c}</text>
            {won && <g transform={\`translate(\${colX(c)} \${(top + rowY(1)) / 2})\`}><circle r="32" fill={hex} stroke={NAVY} strokeWidth="6" /><Mark colour={findPlayer(players, won).colour} r={18} fill={NAVY} /></g>}
          </g>
        )
      })}
      {b.order.map((id, k) => Object.entries(b.squares[id]!).map(([c, h]) => b.won[Number(c)] ? null : <g key={\`\${id}\${c}\`} transform={\`translate(\${colX(Number(c)) + (k - (b.order.length - 1) / 2) * (b.order.length > 3 ? 19 : 25)} \${rowY(h)}) scale(\${b.order.length > 3 ? 0.36 : 0.42})\`}><g key={h} className="pop"><Tent colour={findPlayer(players, id).colour} /></g></g>))}
      {cols.map((c) => <g key={c} style={{ transform: \`translate(\${colX(c)}px, \${rowY(b.markers[c]!)}px)\`, transition: 'transform .5s cubic-bezier(.3,1.4,.6,1)' }}><g className="pop"><rect x={-W / 2 + 3} y={-H / 2 + 2} width={W - 6} height={H - 4} rx="8" fill="#fff8e8" stroke={ORANGE} strokeWidth="6" /><g transform={b.phase === 'blown' ? 'rotate(120) scale(.5)' : 'scale(.53)'}><Climber colour={p.colour} /></g></g></g>)}
      <g transform="translate(1016 20)">
        <rect width="368" height="352" rx="14" fill={b.phase === 'blown' ? '#a8322b' : NAVY} stroke={SAND} strokeWidth="5" />
        <Say x={12} y={10} w={344} h={108} size={38} colour={SAND} font="var(--font-display)" weight={600}>{said}</Say>
        {(b.dice.length ? b.dice : [1, 1, 1, 1]).map((d, i) => <g key={i} transform={\`translate(\${64 + i * 80} 178) rotate(\${[-6, 4, -3, 7][i]})\`} opacity={b.dice.length ? 1 : 0.25}><g key={\`\${b.turns}-\${b.rolls}\`} className={b.dice.length ? 'pop' : undefined}><g transform="scale(.8)"><Die face={d} /></g></g></g>)}
        <Say x={12} y={232} w={344} h={108} size={27} colour="#f3cf9a" weight={600}>{b.phase === 'blown' ? 'Everything since the last camp is lost' : b.phase === 'start' ? 'Three markers are ready' : \`Roll \${b.rolls}. \${cols.length ? \`On \${cols.join(', ')}. \` : ''}\${3 - cols.length ? \`\${3 - cols.length} left to place\` : 'All markers placed'}\`}</Say>
      </g>
      {b.order.map((id, i) => {
        const q = findPlayer(players, id)
        const has = COLUMNS.filter((c) => b.won[c] === id)
        const active = b.turn === id && b.phase !== 'done'
        const h = b.order.length > 3 ? 140 : 180
        return (
          <g key={id} transform={\`translate(1016 \${390 + i * (h + 10)})\`}>
            <rect width="368" height={h} rx="14" fill="#16303f" stroke={active ? colourOf(q.colour).hex : '#56798a'} strokeWidth={active ? 8 : 3} />
            <foreignObject x="14" y={h / 2 - 42} width="84" height="84"><Avatar avatar={q.avatar} colour={q.colour} className="block h-full w-full" /></foreignObject>
            <text x="112" y={h / 2 - 20} fontSize="31" fontWeight="700" fill={SAND} textLength={q.name.length > 13 ? 240 : undefined} lengthAdjust="spacingAndGlyphs">{q.name}</text>
            {Array.from({ length: Math.max(b.config.goal, has.length) }, (_, k) => <g key={k} transform={\`translate(\${142 + k * 74} \${h / 2 + 30})\`}><path d="M-30 -24 H30 V14 L0 28 L-30 14Z" fill={has[k] ? colourOf(q.colour).hex : 'none'} stroke={has[k] ? NAVY : '#56798a'} strokeWidth="4" strokeDasharray={has[k] ? undefined : '7 6'} />{has[k] && <text y="12" textAnchor="middle" fontWeight="600" fontSize="30" fill={NAVY} style={{ fontFamily: 'var(--font-display)' }}>{has[k]}</text>}</g>)}
          </g>
        )
      })}
    </svg>
  )
}
`;export{e as default};