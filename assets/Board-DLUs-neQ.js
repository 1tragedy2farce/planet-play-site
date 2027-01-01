var e=`import { memo } from 'react'
import { Avatar } from '../../../ui/avatars'
import { colourOf } from '../../../shared/protocol'
import { Counter, Say, Spots, Travel, useSeconds } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import { HUB, SPACES } from './wheel'
import type { Public } from './engine'
import { CATEGORIES } from './questions'
import { CHERRY, CREAM, DARK, FLAVOUR, GOLD, Icon, INK, Pie, Wheel } from './pieces'

const Table = memo(Wheel)
export const LETTERS = 'ABCDEFGHIJKLMNOP'

export function Board({ board: b, players }: BoardProps<Public>) {
  const P = (id: string) => findPlayer(players, id), name = (id: string) => P(id).name
  const q = b.asked, left = useSeconds(q?.left ?? 0, \`\${b.last.n}-\${b.phase}\`), n = b.order.length
  const h = Math.min(190, 890 / n - 8)
  const place = (id: string) => { const at = b.at[id]!, same = b.order.filter((o) => b.at[o] === at), k = same.indexOf(id), s = SPACES[at]!; if (same.length === 1) return { x: s.x, y: s.y }; const t = (k / same.length) * Math.PI * 2, r = at === HUB ? 50 : 20; return { x: s.x + r * Math.sin(t), y: s.y - r * Math.cos(t) } }
  const card = b.last.card
  const title = b.phase === 'done' ? 'Dessert is served' : b.phase === 'vote' ? 'The others choose the category' : b.phase === 'choose' ? \`\${name(b.turn)} chooses a category\` : b.phase === 'roll' ? \`\${name(b.turn)} to roll\` : b.phase === 'move' ? \`\${name(b.turn)} moves \${b.die}\` : ''
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label="The pie wheel">
      <Table />
      {b.goes.map((g, i) => { const s = SPACES[g.to]!; return <g key={g.to} transform={\`translate(\${s.x} \${s.y})\`}><g className="pop" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}><circle r="27" fill={INK} stroke={GOLD} strokeWidth="5" /><text y="10" textAnchor="middle" fontSize="28" fontWeight="800" fill={GOLD} fontFamily="var(--font-display)">{LETTERS[i]}</text></g></g> })}
      {[...b.order].sort((x, y) => Number(x === b.turn) - Number(y === b.turn)).map((id) => {
        const to = place(id), me = id === b.turn, walked = b.last.id === id && b.last.spaces.length > 1
        const path = walked ? [...b.last.spaces.slice(0, -1).map((i) => ({ x: SPACES[i]!.x, y: SPACES[i]!.y })), to] : [to]
        const k = b.at[id] === HUB && n > 3 ? 0.8 : 1
        return <Travel key={\`\${id}-\${walked ? b.last.n : 'still'}-\${b.at[id]}\`} path={path} ms={230}><g transform={\`scale(\${k})\`}>{me && <circle r="44" fill="none" stroke={INK} strokeWidth="6" className="glow" />}<Pie wedges={b.wedges[id]!} r={38} /><Counter p={P(id)} r={19} /></g></Travel>
      })}

      {b.order.map((id, i) => {
        const p = P(id), y = 104 + i * (h + 8), on = b.active.includes(id), r = Math.min(66, h / 2 - 10), won = b.winners.includes(id)
        return (
          <g key={id} transform={\`translate(1012 \${y})\`}>
            <rect width="380" height={h} rx="18" fill={id === b.turn ? '#6A1A2E' : '#3A1420dd'} stroke={on || won ? (won ? GOLD : colourOf(p.colour).hex) : '#ffffff26'} strokeWidth={on || won ? 6 : 2} />
            <g transform={\`translate(\${r + 16} \${h / 2})\`}><Pie wedges={b.wedges[id]!} r={r} /></g>
            <foreignObject x={r * 2 + 30} y={h / 2 - 46} width={340 - r * 2} height="50"><div style={{ display: 'flex', alignItems: 'center', gap: 9, height: '100%', color: CREAM, font: '700 26px/1 var(--font-body)' }}><span style={{ width: 44, height: 44, flexShrink: 0 }}><Avatar avatar={p.avatar} colour={p.colour} className="block h-full w-full" /></span><span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', paddingBlock: 5 }}>{p.name}</span></div></foreignObject>
            <Say x={r * 2 + 32} y={h / 2 + 6} w={330 - r * 2} h={36} size={22} colour={GOLD} align="left">{b.wedges[id]!.length >= b.config.wedges ? 'To the hub!' : q?.reader === id ? 'reads the question' : \`\${b.wedges[id]!.length} of \${b.config.wedges}, \${b.asks[id]!.right} right\`}</Say>
          </g>
        )
      })}
      <g transform="translate(1012 8)"><rect width="380" height="86" rx="18" fill={CHERRY} stroke={CREAM} strokeWidth="4" /><Say x={12} y={4} w={b.die !== null ? 280 : 356} h={78} size={25} colour={CREAM} weight={800}>{title || (q!.win ? 'The last question!' : CATEGORIES[q!.cat])}</Say>
        {b.die !== null && <g key={b.last.n} className="pop" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}><g transform="translate(332 43) scale(.62)"><rect x="-50" y="-50" width="100" height="100" rx="20" fill={CREAM} /><Spots face={b.die} fill={CHERRY} /></g></g>}</g>

      {q && <g key={\`\${b.last.n}-q\`} className="pop" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
        <rect x="112" y="262" width="776" height="476" rx="34" fill="#00000066" /><rect x="100" y="248" width="800" height="476" rx="34" fill={CREAM} stroke={FLAVOUR[q.cat]} strokeWidth="12" />
        <path d="M100 348 V282 Q100 248 134 248 H866 Q900 248 900 282 V348Z" fill={FLAVOUR[q.cat]} /><g transform="translate(160 298) scale(1.7)"><Icon cat={q.cat} /></g>
        <Say x={206} y={254} w={q.left || b.config.clock ? 560 : 660} h={88} size={38} colour={q.cat === 2 ? INK : CREAM} weight={800} align="left" font="var(--font-display)">{CATEGORIES[q.cat]}</Say>
        {b.config.clock > 0 && <text x="850" y="313" textAnchor="end" fontSize="44" fontWeight="800" fill={q.cat === 2 ? INK : CREAM} fontFamily="var(--font-body)">{q.typed === null ? left : ''}</text>}
        <Say x={140} y={360} w={720} h={250} size={47} colour={INK} weight={700}>{q.q}</Say>
        <Say x={140} y={618} w={720} h={88} size={28} colour={DARK[q.cat]!} weight={700}>{q.typed !== null ? (q.typed ? \`“\${q.typed}”\` : 'Time is up') : b.config.clock && !left ? 'Time is up' : \`\${name(b.turn)}, \${b.config.answers === 'typed' ? 'type your answer' : 'what do you say?'}\`}</Say>
      </g>}
      {!q && card && <g key={b.last.n} className="pop" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
        <rect x="170" y="716" width="660" height="196" rx="26" fill={CREAM} stroke={card.right ? '#3FA36C' : '#C2273C'} strokeWidth="10" /><Say x={190} y={722} w={620} h={60} size={23} colour={INK} weight={600}>{card.q}</Say><Say x={190} y={782} w={620} h={66} size={38} colour={card.right ? '#22663F' : '#A31E31'} weight={800}>{card.a}</Say><Say x={190} y={850} w={620} h={50} size={24} colour={INK}>{b.last.text}</Say>
      </g>}
      {b.phase === 'vote' && <g className="pop" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}><rect x="170" y="700" width="660" height="130" rx="26" fill={CREAM} stroke={GOLD} strokeWidth="10" /><Say x={190} y={710} w={620} h={110} size={30} colour={INK}>{\`\${name(b.turn)} has every wedge. The others choose the last category: \${b.votes} of \${n - 1} have.\`}</Say></g>}
    </svg>
  )
}
`;export{e as default};