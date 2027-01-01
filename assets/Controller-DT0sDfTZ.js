var e=`import { useState, type ReactNode } from 'react'
import { useSeconds, Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { FORGERY, least, money, PAINTINGS, spaceName, TRACK, worthOf, type Action, type Owned, type Private, type Public } from './engine'
import { Framed, Sign, Value } from './pieces'

type Props = ControllerProps<Public, Private, Action>
const Picture = ({ of, className = 'w-20' }: { of: number; className?: string }) => <svg viewBox="-73 -58 148 120" className={\`\${className} shrink-0\`}><Framed of={of} /></svg>
export function Controller(p: Props) { const b = p.board; return <Turn key={\`\${b.turns}-\${b.phase}-\${b.auction?.bids ?? ''}\`} {...p} /> }

function Turn({ board: b, mine, legal, me, players, myTurn, busy, act }: Props) {
  const a = b.auction, cash = b.cash[me.id]!, name = (id: string) => findPlayer(players, id).name
  const left = useSeconds(a?.left ?? 0, \`\${b.turns}-\${a?.bids}\`)
  const from = a ? least(a) : 0
  const [bid, setBid] = useState(from)
  const [chosen, setChosen] = useState<number | null>(null)
  const pictures = legal.flatMap((x) => ('painting' in x ? [x] : []))
  const line = (text: ReactNode) => <p className="flex min-h-10 items-center justify-center text-center text-[16px] font-bold leading-tight" role="status">{text}</p>
  const purse = <p className="rounded-lg bg-(--row) px-3 py-1.5 text-center text-lg font-bold">Your cash <span className="text-(--color-gold)">{money(cash)}</span></p>
  const value = (o: Owned) => (o.cards.includes(FORGERY) ? 'a forgery' : money(worthOf(o)))
  const wall = (small?: boolean) => (
    <ul className={\`grid gap-1.5 overflow-y-auto \${small ? 'max-h-[26dvh]' : 'max-h-[56dvh]'}\`} aria-label="Your paintings, for your eyes only">
      {mine.owned.map((o) => <li key={o.painting} className="flex items-center gap-2 rounded-xl bg-(--row) p-1.5"><Picture of={o.painting} className="w-16" /><span className="min-w-0 flex-1 text-sm leading-tight"><b className="block">{PAINTINGS[o.painting]}</b><span className={o.cards.includes(FORGERY) ? 'text-[#F29A8A]' : 'text-(--color-gold)'}>{value(o)}</span></span><span className="flex shrink-0">{o.cards.map((c, i) => <svg key={i} viewBox="-16 -22 32 44" className="w-7"><Value v={c} /></svg>)}</span></li>)}
      {!mine.owned.length && <li className="py-3 text-center text-sm text-(--soft)">Your walls are empty.</li>}
    </ul>
  )
  if (b.phase === 'done') return <div className="flex flex-1 flex-col gap-2">{purse}{wall()}<Waiting>Look at the TV.</Waiting></div>
  if (b.phase === 'place' && myTurn) {
    const at = chosen ?? 0
    return <div className="flex flex-1 flex-col gap-2">{line('Choose where your token starts')}<div className="grid max-h-[52dvh] grid-cols-4 gap-1.5 overflow-y-auto">{TRACK.map((s, i) => <button key={i} type="button" data-choice aria-label={\`Space \${i + 1}: \${spaceName(s)}\`} aria-pressed={at === i} onClick={() => setChosen(i)} className={\`grid place-items-center rounded-lg border-2 bg-[#F2E6CB] py-1 \${at === i ? 'border-(--color-gold) ring-2 ring-(--color-gold)' : 'border-transparent opacity-80'}\`}><svg viewBox="-34 -26 68 52" className="w-14"><Sign kind={s.kind} /></svg></button>)}</div><p className="text-center text-sm text-(--soft)">{spaceName(TRACK[at]!)}</p><button data-move className="btn btn-main mt-auto w-full py-3" disabled={busy} onClick={() => act({ type: 'place', at })}>Start here</button></div>
  }
  if (a) {
    const lead = a.high?.id === me.id, out = a.out.includes(me.id), can = myTurn && legal.some((x) => x.type === 'bid')
    const amount = Math.min(cash, Math.max(from, bid))
    return (
      <div className="flex flex-1 flex-col gap-2">{purse}
        <div className="flex items-center gap-2"><Picture of={a.painting} className="w-24" /><div className="min-w-0 flex-1 leading-tight"><b className="block text-[15px]">{PAINTINGS[a.painting]}</b><span className="text-sm text-(--soft)">{a.owner ? \`Sold by \${a.owner === me.id ? 'you' : name(a.owner)}\` : 'Bank Auction'}</span><span className="block text-xl font-bold text-(--color-gold)">{a.high ? money(a.high.amount) : 'No bid yet'}</span>{a.high && <span className="block truncate text-sm">{lead ? 'is your bid' : \`by \${name(a.high.id)}\`}</span>}</div></div>
        {b.config.clock > 0 && <div className="h-2 overflow-hidden rounded-full bg-black/40" aria-hidden><div className="h-full bg-(--color-gold)" style={{ width: \`\${(left / b.config.clock) * 100}%\` }} /></div>}
        {can ? <div className="mt-auto grid gap-2">
          <div className="grid grid-cols-4 gap-1.5">{[1, 2, 4, 6].map((k) => <button key={k} type="button" data-choice onClick={() => setBid(Math.min(cash, amount + k))} disabled={amount + k > cash} className="rounded-xl bg-(--quiet) py-2.5 text-sm font-bold disabled:opacity-40">+{money(k)}</button>)}</div>
          <button data-move className="btn btn-main w-full py-3 text-lg" disabled={busy} onClick={() => act({ type: 'bid', amount })}>Bid {money(amount)}</button>
          <button data-move className="btn btn-line w-full py-2" disabled={busy} onClick={() => act({ type: 'out' })}>I’m out</button>
        </div> : <><Waiting>{lead ? 'You have the highest bid.' : a.owner === me.id ? 'Your own painting. You may not bid.' : out ? 'You are out of this auction.' : \`You cannot bid \${money(from)}.\`}</Waiting>{wall(true)}</>}
      </div>
    )
  }
  if (!myTurn) return <div className="flex flex-1 flex-col gap-2">{purse}{line(b.phase === 'place' ? 'The others are choosing a space' : \`\${name(b.turn)} is on\`)}{wall()}</div>
  if (b.phase === 'roll') return <div className="flex flex-1 flex-col gap-2">{purse}{line(b.at[me.id] !== null ? \`You are on: \${spaceName(TRACK[b.at[me.id]!]!)}\` : '')}{wall()}<button data-move className="btn btn-main mt-auto w-full py-3 text-lg" disabled={busy} onClick={() => act({ type: 'roll' })}>Roll the die</button></div>
  if (b.phase === 'offer') { const s = TRACK[b.at[me.id]!]!; return <div className="flex flex-1 flex-col gap-2">{purse}{line('The bank offers you this one')}{b.next !== null && <><Picture of={b.next} className="mx-auto w-44" /><p className="text-center text-sm">{PAINTINGS[b.next]}</p></>}<div className="mt-auto grid gap-2"><button data-move className="btn btn-main w-full py-3" disabled={busy} onClick={() => act({ type: 'buy' })}>Buy it for {s.kind === 'offer' ? money(s.price) : ''}</button><button data-move className="btn btn-line w-full py-2" disabled={busy} onClick={() => act({ type: 'refuse' })}>No, let the others bid</button></div></div> }
  if (b.phase === 'collect') return <div className="flex flex-1 flex-col gap-2">{purse}{line('Take $3M, or draw a value card for one of your paintings')}{wall()}<div className="mt-auto grid gap-2"><button data-move className="btn btn-main w-full py-3" disabled={busy} onClick={() => act({ type: 'cash' })}>Take $3M</button><button data-move className="btn btn-soft w-full py-2.5" disabled={busy} onClick={() => act({ type: 'draw' })}>Draw a value card</button></div></div>
  // Everything that is left is about choosing a painting.
  const pick = pictures.find((x) => x.painting === chosen) ?? null
  const cardsOf = (p: number) => mine.owned.find((o) => o.painting === p)
  const owner = (p: number) => b.order.find((id) => b.owned[id]!.some((o) => o.painting === p))!
  const head = b.phase === 'assign' ? 'Which painting does this card go under?' : b.phase === 'sell' ? 'Sell one to the bank for what it is worth?' : b.phase === 'must' ? 'You must sell one to the bank for $3.5M' : b.phase === 'raid' ? 'Buy any painting for $3.5M?' : \`\${name(b.turn)} has a Private Auction. You choose the painting.\`
  const verb = pick === null ? '' : pick.type === 'card' ? 'Put it under this one' : pick.type === 'sell' ? \`Sell it for \${b.phase === 'must' ? '$3.5M' : money(worthOf(cardsOf(pick.painting)!))}\` : pick.type === 'raid' ? 'Buy it for $3.5M' : 'This one goes up'
  return (
    <div className="flex flex-1 flex-col gap-2">{purse}{line(head)}
      {mine.drawn !== null && <svg viewBox="-16 -22 32 44" className="mx-auto h-20"><Value v={mine.drawn} /></svg>}
      <div className="grid max-h-[40dvh] grid-cols-2 gap-1.5 overflow-y-auto">{pictures.map((x) => { const o = cardsOf(x.painting); const k = b.owned[owner(x.painting)]!.find((q) => q.painting === x.painting)!.cards; return <button key={x.painting} type="button" data-choice aria-label={PAINTINGS[x.painting]} aria-pressed={pick === x} onClick={() => setChosen(x.painting)} className={\`grid min-w-0 justify-items-center gap-0.5 rounded-xl border-2 bg-(--row) p-1.5 text-center text-xs leading-tight \${pick === x ? 'border-(--color-gold)' : 'border-transparent'}\`}><Picture of={x.painting} className="w-24" /><b className="line-clamp-2">{PAINTINGS[x.painting]}</b><span className="text-(--color-gold)">{o ? value(o) : \`\${name(owner(x.painting))}, \${k === 1 ? '1 card' : \`\${k} cards\`}\`}</span></button> })}</div>
      <div className="mt-auto grid gap-2">
        {pick ? <button data-move className="btn btn-main w-full py-3" disabled={busy} onClick={() => act(pick)}>{verb}</button> : <button className="btn btn-main w-full py-3" disabled>Tap a painting</button>}
        {legal.some((x) => x.type === 'pass') && <button data-move className="btn btn-line w-full py-2" disabled={busy} onClick={() => act({ type: 'pass' })}>No, thank you</button>}
      </div>
    </div>
  )
}
`;export{e as default};