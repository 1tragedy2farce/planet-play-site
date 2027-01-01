var e=`import { useState, type ReactNode } from 'react'
import { plural } from '../../../shared/game'
import { Avatar } from '../../../ui/avatars'
import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { DEALS, MAIL, PAYDAY, spaceName } from './cards'
import { ahead, due, interest, money, monsters, shortBy, type Action, type Public } from './engine'
import { DealCard, Jar, Post } from './pieces'

type P = ControllerProps<Public, Record<string, never>, Action>
const main = 'btn btn-main w-full !whitespace-normal !flex-col !gap-0.5 py-3 text-lg leading-tight'
const line = 'btn btn-line w-full !whitespace-normal py-2.5 leading-tight'
/** What a loan will be needed for, before you agree to it. */
const Borrow = ({ cash, sum }: { cash: number; sum: number }) => { const n = shortBy(cash, sum); return n ? <small className="block font-semibold opacity-85">with a loan of {money(n)}</small> : null }

export function Controller(p: P) { return <Turn key={\`\${p.board.rolls}-\${p.board.phase}-\${p.board.card}-\${p.board.offer}\`} {...p} /> }
function Turn(p: P) {
  const { board: b, players, me, myTurn, busy, act } = p
  const q = b.players[me.id]!
  const col = 'flex flex-1 flex-col gap-2.5'
  const purse = (
    <div className="grid grid-cols-3 gap-1.5 text-center">{[['Cash', money(q.cash)], ['Loan', money(q.loan)], ['Bills', money(due(q))]].map(([k, v]) => <span key={k} className="rounded-xl px-1 py-1.5" style={{ background: 'var(--row)' }}><span className="block text-xs text-(--soft)">{k}</span><b className={\`text-lg leading-tight \${k === 'Cash' ? 'text-(--color-gold)' : ''}\`}>{v}</b></span>)}</div>
  )
  const papers = (q.bills.length > 0 || q.deals.length > 0) && (
    <div className="scroll-slim grid max-h-[calc(100dvh-24rem)] min-h-0 content-start gap-1 overflow-y-auto rounded-xl p-1.5 text-sm" style={{ background: 'var(--row)' }}>
      {q.deals.map((d) => <span key={\`d\${d}\`} className="flex justify-between gap-2 px-1"><span>{DEALS[d]!.name}</span><b className="shrink-0">worth {money(DEALS[d]!.value)}</b></span>)}
      {[...q.bills].sort((x, y) => Number(MAIL[y]!.kind === 'monster') - Number(MAIL[x]!.kind === 'monster')).map((c) => <span key={c} className="flex justify-between gap-2 px-1"><span>{MAIL[c]!.kind === 'monster' ? \`Monster Charge: \${MAIL[c]!.text}\` : MAIL[c]!.from}</span><b className="shrink-0">{money(MAIL[c]!.sum)}</b></span>)}
    </div>
  )
  const turn = findPlayer(players, b.active[0] ?? b.turn).name
  if (!myTurn) return <div className={col}>{purse}{papers}<div className="my-auto"><Waiting>{b.phase === 'done' ? 'Look at the TV.' : q.done ? \`You have finished. \${turn} is next.\` : \`\${turn} \${b.phase === 'roll' ? 'rolls next' : 'is busy'}.\`}</Waiting></div>{!q.done && <p className="text-center text-sm text-(--soft)">You are on {q.day ? \`day \${q.day}, \${spaceName(q.day)}\` : 'Start'}, month {q.month} of {b.months}</p>}</div>
  const ask = (t: string, sub?: string) => <p className="text-center text-xl font-bold leading-tight" role="status">{t}{sub && <span className="mt-0.5 block text-base font-normal text-(--soft)">{sub}</span>}</p>
  switch (b.phase) {
    case 'roll': return <div className={col}>{purse}{papers}<div className="my-auto grid justify-items-center gap-1"><svg viewBox="-74 -78 148 146" className="w-24" aria-hidden="true"><Jar sum={b.jackpot} /></svg><p className="text-center text-(--soft)">Jackpot {money(b.jackpot)}. {PAYDAY - q.day} days to Pay Day, month {q.month} of {b.months}</p></div><button data-move className="btn btn-main w-full py-4 text-xl" disabled={busy} onClick={() => act({ type: 'roll' })}>Roll the die</button></div>
    case 'radio': case 'walk': case 'draw': return <div className={col}>{purse}<div className="my-auto">{ask(b.phase === 'radio' ? 'Radio Phone-In Contest' : b.phase === 'walk' ? 'Walk for Charity' : 'Lottery', b.phase === 'radio' ? 'The first to roll a 3 wins $1,000.' : b.phase === 'walk' ? 'You put $100 times your roll in the Jackpot.' : 'Roll until somebody’s number comes up.')}</div><button data-move className="btn btn-main w-full py-4 text-xl" disabled={busy} onClick={() => act({ type: 'roll' })}>Roll the die</button></div>
    case 'neighbor': case 'mad': {
      const sum = MAIL[b.card!]!.sum
      return <div className={col}>{purse}<Post card={b.card!} />{ask(b.phase === 'mad' ? 'Who pays you?' : 'Who do you pay?')}<div className="my-auto grid gap-1.5">{b.order.filter((id) => id !== me.id && !b.players[id]!.done).map((id) => { const o = findPlayer(players, id); return <button key={id} data-move className="btn btn-soft w-full !justify-start gap-2.5 !px-3 !py-1.5" disabled={busy} onClick={() => act({ type: 'player', id })}><Avatar avatar={o.avatar} colour={o.colour} className="h-9 w-9 shrink-0" /><span className="min-w-0 flex-1 truncate text-left">{o.name}</span><span className="shrink-0 text-sm">{b.phase === 'mad' ? \`has \${money(b.players[id]!.cash)}\` : \`pay \${money(sum)}\`}</span></button> })}</div></div>
    }
    case 'move': return <div className={col}>{purse}<Post card={b.card!} />{ask('Where do you go?')}<div className="mt-auto grid gap-2">{(['deal', 'buyer'] as const).map((to) => { const day = ahead(q.day, to); return day !== null && <button key={to} data-move className={to === 'buyer' && !q.deals.length ? 'btn btn-soft w-full !flex-col !gap-0.5 py-3' : main} disabled={busy} onClick={() => act({ type: 'go', to })}>{to === 'deal' ? 'Next Deal' : 'Next Found a Buyer'}<small className="font-semibold opacity-85">day {day}{to === 'buyer' && !q.deals.length ? ', but you have nothing to sell' : ''}</small></button> })}</div></div>
    case 'deal': { const d = DEALS[b.offer!]!; return <div className={col}>{purse}<div className="my-auto text-xl"><DealCard card={b.offer!} /></div><p className="text-center text-sm text-(--soft)">You need a buyer before the end of your last month.</p><button data-move className={main} disabled={busy} onClick={() => act({ type: 'buy' })}>Buy it for {money(d.cost)}<Borrow cash={q.cash} sum={d.cost} /></button><button data-move className={line} disabled={busy} onClick={() => act({ type: 'skip' })}>No, thank you</button></div> }
    case 'buyer': return <div className={col}>{purse}{ask('You have found a buyer', 'Sell one Deal to the bank.')}<div className="scroll-slim my-auto grid gap-1.5 overflow-y-auto">{[...q.deals].sort((x, y) => DEALS[y]!.value - DEALS[x]!.value).map((deal) => <button key={deal} data-move className="btn btn-main w-full !justify-between gap-2 !whitespace-normal !px-4 py-2.5 text-left leading-tight" disabled={busy} onClick={() => act({ type: 'sell', deal })}><span>{DEALS[deal]!.name}</span><b className="shrink-0">{money(DEALS[deal]!.value)}</b></button>)}</div><button data-move className={line} disabled={busy} onClick={() => act({ type: 'skip' })}>Do not sell</button></div>
    case 'ante': return <div className={col}>{purse}<div className="my-auto">{ask('Lottery', 'The bank puts in $1,000. One number wins it all.')}</div><button data-move className={main} disabled={busy} onClick={() => act({ type: 'ante', in: true })}>Play for $100<Borrow cash={q.cash} sum={100} /></button><button data-move className={line} disabled={busy} onClick={() => act({ type: 'ante', in: false })}>Not this time</button></div>
    case 'pick': { const picks = b.lottery!.picks; return <div className={col}>{purse}<div className="my-auto grid gap-3">{ask('Pick your lucky number')}<div className="grid grid-cols-3 gap-2">{[1, 2, 3, 4, 5, 6].map((n) => { const by = Object.keys(picks).find((x) => picks[x] === n); return <button key={n} data-move className="btn btn-main !px-0 py-4 text-3xl" disabled={!!by || busy} aria-label={by ? \`\${n}, taken by \${findPlayer(players, by).name}\` : \`Pick \${n}\`} onClick={() => act({ type: 'pick', n })}>{n}</button> })}</div></div></div> }
    case 'payday': return <PayDay {...p} purse={purse} />
    default: return <div className={col}>{purse}</div>
  }
}
function PayDay({ board: b, me, busy, act, purse }: P & { purse: ReactNode }) {
  const q = b.players[me.id]!
  const last = q.month >= b.months
  const cards = monsters(q)
  const [repay, setRepay] = useState(0)
  const [clear, setClear] = useState<number[]>(last ? cards : [])
  const cost = interest(q)
  const most = Math.min(q.loan, Math.floor(Math.max(0, q.cash - cost) / 1000) * 1000)
  const bills = due(q) + cards.reduce((n, c) => n + MAIL[c]!.sum / 10 + (clear.includes(c) ? MAIL[c]!.sum : 0), 0)
  const first = shortBy(q.cash, cost)
  const left = q.cash + first - cost - repay
  const loan = first + shortBy(left, bills)
  const Row = ({ a, n }: { a: string; n: number }) => <span className="flex justify-between gap-2"><span>{a}</span><b className="shrink-0">{money(n)}</b></span>
  return (
    <div className="flex flex-1 flex-col gap-2">
      {purse}
      <p className="text-center text-xl font-bold leading-tight" role="status">Pay Day<span className="block text-sm font-normal text-(--soft)">Your $3,500 is in{last ? '. This is your last one' : ''}</span></p>
      <div className="my-auto grid gap-2">
        {q.loan > 0 && <div className="flex items-center gap-2 rounded-xl px-3 py-2" style={{ background: 'var(--row)' }}><span className="flex-1 leading-tight"><b className="block">Pay back the loan</b><span className="text-sm text-(--soft)">of {money(q.loan)}</span></span><button type="button" data-choice aria-label="Pay back less" disabled={!repay} onClick={() => setRepay(repay - 1000)} className="btn btn-line !min-h-0 !px-0 h-10 w-10 text-xl">−</button><b className="w-14 text-center">{money(repay)}</b><button type="button" data-choice aria-label="Pay back more" disabled={repay >= most} onClick={() => setRepay(repay + 1000)} className="btn btn-soft !min-h-0 !px-0 h-10 w-10 text-xl">+</button></div>}
        {cards.map((c) => <div key={c} className="rounded-xl px-3 py-2" style={{ background: 'var(--row)' }}><span className="flex justify-between gap-2 leading-tight"><span><b>Monster Charge</b>: {MAIL[c]!.text}</span><b className="shrink-0">{money(MAIL[c]!.sum)}</b></span>{!last && <span className="mt-1.5 grid grid-cols-2 gap-1.5">{[false, true].map((all) => <button key={String(all)} type="button" data-choice aria-pressed={clear.includes(c) === all} onClick={() => setClear(all ? [...clear.filter((x) => x !== c), c] : clear.filter((x) => x !== c))} className={\`btn !min-h-0 !px-1 !py-1.5 text-sm \${clear.includes(c) === all ? 'btn-soft' : 'btn-line'}\`}>{all ? 'Pay it off' : \`Only \${money(MAIL[c]!.sum / 10)}\`}</button>)}</span>}</div>)}
        <div className="grid gap-0.5 rounded-xl px-3 py-2 text-[.95rem]" style={{ background: 'var(--row)' }}>
          {cost > 0 && <Row a="Interest on the loan" n={cost} />}<Row a={[...(q.bills.length > cards.length || !cards.length ? [plural(q.bills.length - cards.length, 'bill')] : []), ...(cards.length ? ['Monster Charge'] : [])].join(' and ')} n={bills} />{repay > 0 && <Row a="Loan" n={repay} />}
          <span className="mt-1 flex justify-between gap-2 border-t border-white/25 pt-1"><span>Cash afterwards</span><b>{money(left + shortBy(left, bills) - bills)}</b></span>
        </div>
      </div>
      <button data-move className={main} disabled={busy} onClick={() => act({ type: 'payday', repay, clear: cards.filter((c) => clear.includes(c)) })}>Pay {money(cost + bills + repay)}{loan > 0 && <small className="block font-semibold opacity-85">with a new loan of {money(loan)}</small>}</button>
    </div>
  )
}
`;export{e as default};