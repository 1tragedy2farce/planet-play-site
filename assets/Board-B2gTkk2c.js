var e=`import { colourOf } from '../../../shared/protocol'
import { Plate, Say, Spots } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import type { Hand, Public } from './engine'
import { AMBER, GlassDie, Isle, LEAD, PEARL, PLUM, Res, TEAL, Works } from './glass'

/** A few resource signs with their amounts, starting at 0,0. */
const Bundle = ({ hand, size = 44, ink = PEARL }: { hand: Hand; size?: number; ink?: string }) => <g>{hand.flatMap((n, r) => (n ? [{ n, r }] : [])).map(({ n, r }, i) => <g key={r} transform={\`translate(\${i * size * 1.75} 0)\`}><g transform={\`translate(\${size / 2} 0) scale(\${size / 100})\`}><Res r={r} /></g><text x={size + 4} y={size * 0.24} fontSize={size * 0.66} fontWeight="800" fill={ink}>{n}</text></g>)}</g>

export function Board({ board: b, players }: BoardProps<Public>) {
  const sum = b.dice ? b.dice[0] + b.dice[1] : null
  const n = b.order.length
  const h = n > 3 ? 148 : 186
  const actor = findPlayer(players, b.actor)
  const text = b.last?.text ?? \`\${actor.name} goes first\`
  const owing = Object.keys(b.owe).filter((id) => b.owe[id])
  const doing = b.phase === 'setup' ? \`\${actor.name} places a \${b.fresh === null ? 'settlement' : 'road'}\` : b.phase === 'roll' ? \`\${actor.name} throws the dice\` : b.phase === 'discard' ? \`\${owing.map((id) => findPlayer(players, id).name).join(' and ')} must give back half\` : b.phase === 'robber' ? \`\${actor.name} moves the robber\` : b.phase === 'offer' ? 'A trade is on offer' : b.phase === 'done' ? \`\${findPlayer(players, b.winner ?? undefined).name} wins\` : \`\${actor.name} may trade and build\`
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={text}>
      {/* A round window, lit from behind. */}
      <defs><radialGradient id="iog-sea"><stop offset="0" stopColor="#9fe0d8" /><stop offset=".62" stopColor="#3f9aa6" /><stop offset="1" stopColor="#1d5a72" /></radialGradient></defs>
      <circle cx="502" cy="500" r="494" fill={LEAD} /><circle cx="502" cy="500" r="478" fill="url(#iog-sea)" />
      {Array.from({ length: 24 }, (_, i) => <path key={i} d={\`M502 500 L\${502 + 478 * Math.cos((i * Math.PI) / 12)} \${500 + 478 * Math.sin((i * Math.PI) / 12)}\`} stroke={LEAD} strokeWidth="3" opacity=".5" />)}{[470, 424, 372].map((r) => <circle key={r} cx="502" cy="500" r={r} fill="none" stroke={LEAD} strokeWidth="3" opacity=".5" />)}
      <g transform="translate(502 500) scale(.945) translate(-346.4 -300)"><Isle land={b.land} numbers={b.numbers} harbours={b.harbours} hot={b.phase !== 'setup' && sum !== 7 ? sum : null} /><Works b={b} players={players} /></g>
      <g transform="translate(1010 18)">
        <rect width="380" height="172" rx="18" fill={PLUM} stroke={LEAD} strokeWidth="6" /><path d="M0 60 L70 0 M380 110 L300 172" stroke="#ffffff22" strokeWidth="3" />
        {b.dice ? <g key={\`\${b.turns}-\${b.dice.join()}\`}>{b.dice.map((d, i) => <g key={i} transform={\`translate(\${64 + i * 92} 62) scale(.78)\`}><g className="tumble"><GlassDie><Spots face={d} fill={LEAD} /></GlassDie></g></g>)}<text x="286" y="84" textAnchor="middle" fontSize="60" fontWeight="800" fill={sum === 7 ? '#ff9f86' : AMBER} style={{ fontFamily: 'var(--font-display)' }}>{sum}</text></g> : <Say x={12} y={6} w={356} h={106} size={38} colour={AMBER} font="var(--font-display)" weight={600}>{b.phase === 'setup' ? 'Settling the isle' : 'Isle of Glass'}</Say>}
        <Say key={doing} x={10} y={112} w={360} h={56} size={25} colour={PEARL}>{doing}</Say>
      </g>
      {b.order.map((id, i) => {
        const p = findPlayer(players, id)
        const on = b.phase !== 'done' && (b.phase === 'discard' ? owing.includes(id) : b.actor === id)
        const facts: [string, number | string, boolean][] = [['Cards', b.counts[id]!, false], ['Dev.', b.cards[id]!, false], ['Knights', b.knights[id]!, b.army === id], ['Road', b.road.lengths[id] ?? 0, b.road.holder === id]]
        return (
          <g key={id} transform={\`translate(1010 \${206 + i * h})\`}>
            <rect width="380" height={h - 12} rx="16" fill={LEAD} opacity=".9" stroke={colourOf(p.colour).hex} strokeWidth="3" />
            <g transform={\`translate(190 \${n > 3 ? 34 : 38})\`}><Plate p={p} w={366} h={n > 3 ? 54 : 60} fill={PLUM} ink={PEARL} round={12} active={on} accent={AMBER} value={\`\${b.points[id]} \${b.points[id] === 1 ? 'point' : 'points'}\`} /></g>
            {facts.map(([label, v, best], k) => <g key={label} transform={\`translate(\${50 + k * 93} \${n > 3 ? 78 : 92})\`}>{best && <rect x="-44" y="-2" width="88" height="62" rx="10" fill={AMBER} />}<text y="25" textAnchor="middle" fontSize="28" fontWeight="800" fill={best ? LEAD : PEARL}>{v}</text><text y="51" textAnchor="middle" fontSize="24" fontWeight="600" fill={best ? LEAD : '#b9bfd8'}>{label}</text></g>)}
          </g>
        )
      })}
      <g transform="translate(1010 806)">
        <rect width="380" height="180" rx="18" fill={PLUM} stroke={LEAD} strokeWidth="6" />
        {b.phase === 'offer' && b.offer ? <><text x="20" y="42" fontSize="26" fontWeight="700" fill={AMBER}>{actor.name} gives</text><g transform="translate(20 70)"><Bundle hand={b.offer.give} size={38} /></g><text x="20" y="126" fontSize="26" fontWeight="700" fill={AMBER}>and wants</text><g transform="translate(20 152)"><Bundle hand={b.offer.want} size={38} /></g></>
          : <><Say key={text} x={12} y={6} w={356} h={78} size={25} colour={PEARL}><span className="rise">{text}</span></Say><path d="M14 88 H366" stroke="#ffffff30" strokeWidth="3" />{b.bank.map((c, r) => <g key={r} transform={\`translate(\${42 + r * 60} 118)\`}><g transform="scale(.42)"><Res r={r} /></g><text y="50" textAnchor="middle" fontSize="25" fontWeight="800" fill={c ? PEARL : '#ff9f86'}>{c}</text></g>)}<g transform="translate(342 118)"><rect x="-16" y="-21" width="32" height="42" rx="6" fill={TEAL} stroke={LEAD} strokeWidth="4" /><path d="M0 -12 L8 0 L0 12 L-8 0Z" fill={AMBER} /><text y="50" textAnchor="middle" fontSize="25" fontWeight="800" fill={PEARL}>{b.deck}</text></g></>}
      </g>
    </svg>
  )
}
`;export{e as default};