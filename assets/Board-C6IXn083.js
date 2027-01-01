var e=`import type { ReactNode } from 'react'
import { plural } from '../../../shared/game'
import { colourOf } from '../../../shared/protocol'
import { Avatar } from '../../../ui/avatars'
import { Counter, Glide, Say, Spots } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import { DAYS, spaceName } from './cards'
import { due, money, monsters, type Public } from './engine'
import { BRICK, BROWN, DealCard, GOLD, Jar, Magnet, OLIVE, ORANGE, PAPER, Post, Sticker } from './pieces'

const [CW, CH] = [138, 166]
const cell = (day: number) => ({ x: (day % 7) * CW, y: Math.floor(day / 7) * CH })
const Row = ({ a, b, strong }: { a: ReactNode; b: ReactNode; strong?: boolean }) => <span style={{ display: 'flex', justifyContent: 'space-between', gap: 10, fontWeight: strong ? 800 : 600 }}><span>{a}</span><span style={{ whiteSpace: 'nowrap' }}>{b}</span></span>

/** The calendar on the fridge door, with today's card and everybody's purse beside it. */
export function Board({ board: b, players }: BoardProps<Public>) {
  const p = (id: string) => findPlayer(players, id)
  const name = (id: string) => p(id).name
  const who = name(b.turn)
  const now = { roll: \`\${who} rolls\`, neighbor: \`\${who} chooses a neighbor to pay\`, mad: \`\${who} chooses who pays up\`, move: \`\${who} moves to a Deal or a buyer\`, deal: \`\${who} is offered a Deal\`, buyer: \`\${who} has found a buyer\`, ante: 'Lottery! Who plays for $100?', pick: \`Lottery: \${b.waiting[0] ? name(b.waiting[0]) : who} picks a number\`, draw: \`\${who} rolls for the Lottery\`, radio: \`Radio Phone-In Contest: \${b.waiting[0] ? name(b.waiting[0]) : who} rolls for a 3\`, walk: 'Walk for Charity: everybody else rolls', payday: \`\${who} settles up on Pay Day\`, done: 'The money is counted' }[b.phase]
  const on: Record<number, string[]> = {}
  for (const id of b.order) (on[b.players[id]!.day] ??= []).push(id)
  const l = b.lottery
  const focus = b.offer !== null ? <DealCard card={b.offer} />
    : b.card !== null ? <Post card={b.card} />
    : l ? <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10 }}>{[1, 2, 3, 4, 5, 6].map((n) => { const by = Object.keys(l.picks).find((x) => l.picks[x] === n); return <div key={n} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, height: 74, borderRadius: 14, background: l.winner && by === l.winner ? GOLD : '#fffaf0', border: \`4px solid \${by ? colourOf(p(by).colour).hex : '#d8c79a'}\`, fontSize: 40, fontWeight: 800 }}>{n}{by && <span style={{ width: 44, height: 44 }}><Avatar avatar={p(by).avatar} colour={p(by).colour} className="block h-full w-full" /></span>}</div> })}<span style={{ gridColumn: '1 / 4', textAlign: 'center' }}>{l.in.length} playing, prize {money(1000 + l.in.length * 100)}</span></div>
    : b.phase === 'radio' || b.phase === 'walk' || b.contest.length ? <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>{b.contest.slice(-8).map((c, i) => <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 4 }}><span style={{ width: 46, height: 46 }}><Avatar avatar={p(c.playerId).avatar} colour={p(c.playerId).colour} className="block h-full w-full" /></span><svg viewBox="-50 -50 100 100" style={{ width: 52 }}><rect x="-46" y="-46" width="92" height="92" rx="18" fill="#fff" stroke={BROWN} strokeWidth="6" /><Spots face={c.die} fill={BROWN} /></svg></span>)}{!b.contest.length && <span>Rolling...</span>}</div>
    : b.slip ? <div style={{ background: '#fffaf0', borderRadius: 8, padding: '8px 16px', display: 'grid', gap: 2 }}><b style={{ textAlign: 'center' }}>{name(b.slip.playerId)}, end of month {b.slip.month}</b>{b.slip.interest > 0 && <Row a="Interest" b={money(b.slip.interest)} />}{b.slip.repaid > 0 && <Row a="Loan paid back" b={money(b.slip.repaid)} />}<Row a="Bills" b={money(b.slip.bills)} />{b.slip.carried > 0 && <Row a="Still to pay" b={money(b.slip.carried)} />}{b.slip.borrowed > 0 && <Row a="New loan" b={money(b.slip.borrowed)} strong />}</div>
    : b.drawn.length ? <div style={{ display: 'grid', gap: 8, fontSize: b.drawn.length > 2 ? 20 : b.drawn.length > 1 ? 23 : 28 }}>{b.drawn.map((c) => <Post key={c} card={c} />)}</div>
    : <div style={{ display: 'grid', gap: 8, textAlign: 'center', fontSize: 25 }}>{b.log.length ? b.log.slice(-3).map((x) => <span key={x.n}>{x.text}</span>) : 'Everybody starts with $3,500. Roll a 6 to win the Jackpot.'}</div>
  const row = Math.min(128, 482 / b.order.length)
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={\`\${now}. \${b.order.map((id) => \`\${name(id)}: day \${b.players[id]!.day}, \${money(b.players[id]!.cash)}\`).join('. ')}. Jackpot \${money(b.jackpot)}\`}>
      <g transform="translate(10 8)">
        <rect x="-2" y="4" width="982" height="982" rx="10" fill="#0004" /><rect width="978" height="978" rx="10" fill={PAPER} stroke={BROWN} strokeWidth="4" />
        <path d="M0 10 Q0 0 10 0 H968 Q978 0 978 10 V96 H0Z" fill={ORANGE} stroke={BROWN} strokeWidth="4" /><path d="M0 74 H978 M0 84 H978" stroke={GOLD} strokeWidth="6" />
        <text x="489" y="56" textAnchor="middle" fontWeight="600" fontSize="26" fill={PAPER} stroke={BROWN} strokeWidth="8" paintOrder="stroke" style={{ fontFamily: 'var(--font-display)' }}>{b.months === 1 ? 'One month' : \`\${b.months} months\`}</text>
        <Magnet x={40} y={36} c={OLIVE} /><Magnet x={938} y={36} c={BRICK} />
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d, i) => <text key={d} x={8 + i * CW + CW / 2} y="124" textAnchor="middle" fontSize="26" fontWeight="800" fill={BROWN}>{d}</text>)}
        <g transform="translate(6 134)">
          {DAYS.map((s, i) => {
            const { x, y } = cell(i)
            return (
              <g key={i} transform={\`translate(\${x} \${y})\`}>
                <rect x="2" y="2" width={CW - 4} height={CH - 4} rx="6" fill={s.kind === 'payday' ? GOLD : i % 7 === 0 ? '#f8d9b6' : '#fffaf0'} stroke={BROWN} strokeWidth="2.500" />
                <text x="10" y="32" fontSize="29" fontWeight="800" fill={i % 7 === 0 ? BRICK : BROWN}>{i || ''}</text>
                {s.kind === 'pay' && <text x={CW - 9} y="28" textAnchor="end" fontSize="22" fontWeight="800" fill={BRICK}>{money(s.sum)}</text>}
                {s.kind === 'mail' && <text x={CW - 10} y="30" textAnchor="end" fontSize="27" fontWeight="800" fill={BROWN}>{s.n}</text>}
                <g transform={\`translate(\${CW / 2} 78)\`}><Sticker day={i} /></g>
                <Say x={4} y={114} w={CW - 8} h={48} size={s.kind === 'sweepstakes' ? 19 : 21} colour={BROWN}>{spaceName(i)}</Say>
              </g>
            )
          })}
          <g transform={\`translate(\${cell(32).x} \${cell(32).y})\`}><rect x="4" y="4" width={CW * 3 - 6} height={CH - 8} rx="10" fill={OLIVE} stroke={BROWN} strokeWidth="3" /><g transform="translate(86 90)"><Jar sum={b.jackpot} /></g><text x="280" y="58" textAnchor="middle" fontWeight="600" fontSize="24" fill={PAPER} style={{ fontFamily: 'var(--font-display)' }}>Jackpot</text><text x="280" y="108" textAnchor="middle" fontSize="50" fontWeight="800" fill="#ffe08a">{money(b.jackpot)}</text><text x="280" y="142" textAnchor="middle" fontSize="23" fontWeight="600" fill={PAPER}>Roll a 6 to win it</text></g>
          {b.order.map((id) => {
            const day = b.players[id]!.day
            const mates = on[day]!
            const i = mates.indexOf(id)
            const { x, y } = cell(day)
            const few = mates.length < 3
            const r = few ? 27 : 21
            const [dx, dy] = few ? [CW - 32 - i * 58, 68] : [27 + (i % 3) * 42, 64 + Math.floor(i / 3) * 46]
            return <Glide key={id} x={x + dx} y={y + dy}><Counter p={p(id)} r={r} fill={BROWN} />{b.turn === id && b.phase !== 'done' && <circle className="glow" r={r + 6} fill="none" stroke={BRICK} strokeWidth="6" />}</Glide>
          })}
        </g>
      </g>
      <g transform="translate(1002 8)">
        <rect width="390" height="126" rx="14" fill={BROWN} stroke={GOLD} strokeWidth="5" />
        {b.die && <g transform="translate(62 63) scale(.86)"><g key={b.rolls} className="pop"><rect x="-48" y="-48" width="96" height="96" rx="18" fill="#fff" stroke={ORANGE} strokeWidth="6" /><Spots face={b.die} fill={BROWN} /></g></g>}
        <Say x={b.die ? 114 : 14} y={6} w={b.die ? 266 : 362} h={114} size={now.length > 34 ? 26 : 29} colour="#fff">{now}</Say>
      </g>
      <g transform="translate(1002 146)">
        <rect width="390" height="352" rx="14" fill={PAPER} stroke={BROWN} strokeWidth="4" /><Magnet x={195} y={6} c={ORANGE} />
        <foreignObject x="14" y="22" width="362" height="322"><div key={\`\${b.rolls}-\${b.phase}\`} className="fade" style={{ display: 'grid', alignContent: 'center', height: '100%', color: BROWN, font: '600 25px/1.2 var(--font-body)' }}>{focus}</div></foreignObject>
      </g>
      {b.order.map((id, i) => {
        const q = b.players[id]!
        const m = monsters(q).length
        const bits = q.done ? ['Finished'] : [q.loan && \`loan \${money(q.loan)}\`, due(q) && \`bills \${money(due(q))}\`, m && plural(m, 'monster'), q.deals.length && plural(q.deals.length, 'deal')].filter(Boolean)
        const tight = row < 90
        return (
          <g key={id} transform={\`translate(1002 \${510 + i * row})\`}>
            {b.active.includes(id) && <rect className="glow" x="-5" y="-4" width="400" height={row} rx="18" fill="none" stroke={colourOf(p(id).colour).hex} strokeWidth="8" />}
            <rect width="390" height={row - 8} rx="14" fill={BROWN} stroke={colourOf(p(id).colour).hex} strokeWidth="4" />
            <foreignObject x="8" y="2" width="374" height={row - 12}><div style={{ display: 'grid', gridTemplateColumns: 'auto minmax(0, 1fr) auto', columnGap: 9, alignContent: 'center', alignItems: 'center', height: '100%', color: '#fff', font: \`700 \${tight ? 25 : 28}px/1.1 var(--font-body)\` }}>
              <span style={{ width: tight ? 50 : 66, height: tight ? 50 : 66, gridRow: '1 / 3' }}><Avatar avatar={p(id).avatar} colour={p(id).colour} className="block h-full w-full" /></span>
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', paddingBlock: 2 }}>{name(id)}</span><span style={{ color: '#ffe08a', fontSize: tight ? 28 : 34 }}>{money(q.cash)}</span>
              <span style={{ gridColumn: '2 / 4', fontSize: tight ? 20 : 23, fontWeight: 500, color: '#f3dfb4', ...(tight ? { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } : {}) }}>{q.done || b.months === 1 ? '' : \`Month \${q.month}\${bits.length ? ', ' : ''}\`}{bits.join(', ')}</span>
            </div></foreignObject>
          </g>
        )
      })}
    </svg>
  )
}
`;export{e as default};