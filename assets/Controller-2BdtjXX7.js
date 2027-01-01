var e=`import { useEffect, useState, type ReactNode } from 'react'
import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { CHANCE, CHEST, DEEDS, GROUPS, groupOf, interestOf, JAIL, mortgageOf, priceOf, SPACES } from './city'
import { offerProblem, type Action, type Offer, type Public, type State } from './engine'
import { Buildings, CREAM, INK, inkFor, Mark, rents, tintOf } from './pieces'

const $ = (n: number) => \`$\${n.toLocaleString('en-US')}\`
type Props = ControllerProps<Public, object, Action>

/** A Title Deed, to read before buying or bidding. */
const Deed = ({ i, top }: { i: number; top: number }) => {
  const s = SPACES[i]!
  return (
    <section className="mx-auto w-full max-w-sm rounded-lg p-1.5" style={{ background: CREAM, color: INK }}>
      <h2 className="rounded px-2 py-1.5 text-center text-lg font-extrabold leading-tight" style={{ background: tintOf(i), color: inkFor(i) }}>{s.name}</h2>
      <dl className="grid grid-cols-2 gap-x-4 px-2 py-1.5 text-sm font-semibold">{rents(i, top).map(([l, v]) => <div key={l} className="flex justify-between"><dt>{l}</dt><dd>{v}</dd></div>)}</dl>
      <p className="border-t border-black/20 px-2 pt-1 text-center text-sm font-semibold">Price {$(priceOf(i))}, mortgage {$(mortgageOf(i))}{s.kind === 'street' ? \`, house \${$(s.house)}\` : ''}</p>
    </section>
  )
}
/** A colour chip and name, used wherever deeds are listed. */
const Name = ({ i }: { i: number }) => <><span className="grid h-6 w-6 shrink-0 place-items-center rounded" style={{ background: tintOf(i), boxShadow: 'inset 0 0 0 1.5px #fff6' }}>{SPACES[i]!.kind !== 'street' && <svg viewBox="-24 -24 48 48" className="h-4 w-4"><Mark i={i} fill={inkFor(i)} /></svg>}</span><span className="min-w-0 truncate">{SPACES[i]!.name}</span></>

/** Everything you own, by colour group. Tap a deed to build, sell or mortgage. */
function Deeds({ b, me, legal, busy, act }: Pick<Props, 'legal' | 'me' | 'busy' | 'act'> & { b: Public }) {
  const [open, setOpen] = useState<number | null>(null)
  const mine = DEEDS.filter((d) => b.deeds[d] === me.id).sort((x, y) => GROUPS[groupOf(x)]![0]! - GROUPS[groupOf(y)]![0]! || x - y)
  const can = (type: string, d: number) => legal.some((a) => a.type === type && 'space' in a && a.space === d)
  const top = b.config.length === 'short' ? 3 : 4
  if (!mine.length) return <p className="well p-4 text-center text-(--soft)">You do not own any property yet.</p>
  return (
    <ul className="grid gap-1.5">{mine.map((d) => {
      const s = SPACES[d]!
      const level = b.built[d] ?? 0
      const pledged = b.mortgaged.includes(d)
      const whole = GROUPS[groupOf(d)]!.every((x) => b.deeds[x] === me.id)
      const raze = legal.find((a) => a.type === 'raze' && a.group === groupOf(d) && level > 0)
      const jobs: [Action, string][] = [
        ...(can('build', d) && s.kind === 'street' ? [[{ type: 'build', space: d }, \`Build a \${level === top ? 'hotel' : 'house'} for \${$(s.house)}\`] as [Action, string]] : []),
        ...(can('sell', d) && s.kind === 'street' ? [[{ type: 'sell', space: d }, \`Sell a \${level === 5 ? 'hotel' : 'house'} for \${$(s.house / 2)}\`] as [Action, string]] : []),
        ...(can('mortgage', d) ? [[{ type: 'mortgage', space: d }, \`Mortgage for \${$(mortgageOf(d))}\`] as [Action, string]] : []),
        ...(can('lift', d) ? [[{ type: 'lift', space: d }, \`Lift mortgage for \${$(mortgageOf(d) + interestOf(d))}\`] as [Action, string]] : []),
        ...(raze ? [[raze, 'Sell every building in this group'] as [Action, string]] : []),
      ]
      return (
        <li key={d} className="overflow-hidden rounded-xl" style={{ background: '#081d25', boxShadow: whole ? \`inset 0 0 0 2px \${tintOf(d)}\` : undefined }}>
          <button type="button" data-choice aria-expanded={open === d} onClick={() => setOpen(open === d ? null : d)} className="flex w-full items-center gap-2 px-2.5 py-2 text-left font-bold"><Name i={d} /><span className="ml-auto flex shrink-0 items-center gap-1 text-sm font-semibold text-haze">{pledged ? 'Mortgaged' : level ? <svg viewBox={\`\${level === 5 ? -26 : -9.5 * level - 2} -13 \${level === 5 ? 52 : 19 * level + 4} 26\`} className="h-5"><Buildings n={level} /></svg> : null}<span aria-hidden="true">{open === d ? '▴' : '▾'}</span></span></button>
          {open === d && <div className="grid gap-2 px-2 pb-2.5"><Deed i={d} top={top} />{jobs.map(([a, l]) => <button key={l} data-move className="btn btn-soft py-2 text-sm" disabled={busy} onClick={() => act(a)}>{l}</button>)}</div>}
        </li>
      )
    })}</ul>
  )
}

const empty = { giveCash: 0, giveDeeds: [] as number[], givePasses: 0, wantCash: 0, wantDeeds: [] as number[], wantPasses: 0 }
/** Puts a trade together: who, what you give and what you want. */
function Trade({ b, me, players, busy, act }: Pick<Props, 'me' | 'players' | 'busy' | 'act'> & { b: Public }) {
  const others = b.order.filter((id) => id !== me.id && !b.players[id]!.out)
  const [to, setTo] = useState(others[0] ?? '')
  const [o, setO] = useState(empty)
  const who = others.includes(to) ? to : others[0]
  if (!who) return null
  const names = Object.fromEntries(b.order.map((id) => [id, findPlayer(players, id).name]))
  const offer: Offer = { ...o, from: me.id, to: who }
  const why = offerProblem({ ...b, names } as unknown as State, offer)
  const column = (id: string, side: 'give' | 'want') => {
    const [cash, deeds, passes] = [\`\${side}Cash\`, \`\${side}Deeds\`, \`\${side}Passes\`] as ['giveCash', 'giveDeeds', 'givePasses']
    const h = b.players[id]!
    const add = (n: number) => setO({ ...o, [cash]: Math.max(0, Math.min(h.cash, o[cash] + n)) })
    return (
      <section className="well p-2.5">
        <h3 className="mb-1.5 flex items-baseline justify-between font-bold"><span className="truncate">{side === 'give' ? 'You give' : \`\${names[id]} gives\`}</span><span className="text-lg text-gold">{$(o[cash])}</span></h3>
        <div className="mb-2 grid grid-cols-4 gap-1.5">{[-50, -10, 10, 50].map((n) => <button key={n} type="button" data-choice onClick={() => add(n)} className="rounded-lg bg-white/10 py-1.5 text-sm font-bold">{n > 0 ? \`+\${n}\` : \`−\${-n}\`}</button>)}</div>
        <div className="grid gap-1">{DEEDS.filter((d) => b.deeds[d] === id).map((d) => { const on = o[deeds].includes(d); return <button key={d} type="button" data-choice aria-pressed={on} onClick={() => setO({ ...o, [deeds]: on ? o[deeds].filter((x) => x !== d) : [...o[deeds], d] })} className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm font-bold" style={on ? { background: '#d8a94b', color: '#241804' } : { background: '#ffffff12' }}><Name i={d} />{b.mortgaged.includes(d) && <span className="ml-auto text-xs">Mortgaged</span>}</button> })}
          {h.passes.length > 0 && <button type="button" data-choice aria-pressed={o[passes] > 0} onClick={() => setO({ ...o, [passes]: (o[passes] + 1) % (h.passes.length + 1) })} className="rounded-lg px-2 py-1.5 text-left text-sm font-bold" style={o[passes] ? { background: '#d8a94b', color: '#241804' } : { background: '#ffffff12' }}>Get Out of Jail Free{h.passes.length > 1 ? \`: \${o[passes]}\` : ''}</button>}</div>
      </section>
    )
  }
  return (
    <div className="grid gap-2">
      {others.length > 1 && <div className="flex flex-wrap gap-1.5">{others.map((id) => <button key={id} type="button" data-choice aria-pressed={id === who} onClick={() => { setTo(id); setO({ ...o, wantCash: 0, wantDeeds: [], wantPasses: 0 }) }} className="rounded-full px-3 py-1 text-sm font-bold" style={id === who ? { background: '#d8a94b', color: '#241804' } : { background: '#ffffff14' }}>{names[id]}</button>)}</div>}
      {column(me.id, 'give')}{column(who, 'want')}
      <div className="sticky bottom-0 z-10 grid gap-1 rounded-xl p-2" style={{ background: '#0b2730' }}>
        <p className="text-center text-sm text-haze">{b.canOffer ? (why ?? \`\${names[who]} can accept or turn it down.\`) : 'No more offers this turn.'}</p>
        <button data-move className="btn btn-main py-2.5" disabled={busy || !!why || !b.canOffer} onClick={() => { act({ type: 'offer', ...o, to: who }); setO(empty) }}>Offer this trade</button>
      </div>
    </div>
  )
}

const Side = ({ title, cash, deeds, passes, b }: { title: string; cash: number; deeds: number[]; passes: number; b: Public }) => <section className="well p-3"><h3 className="mb-1 font-bold text-gold">{title}</h3>{cash > 0 && <p className="text-xl font-extrabold">{$(cash)}</p>}{deeds.map((d) => <p key={d} className="flex items-center gap-2 py-0.5 font-semibold"><Name i={d} />{b.mortgaged.includes(d) && <span className="text-xs text-haze">mortgaged</span>}</p>)}{passes > 0 && <p className="font-semibold">{passes > 1 ? '2 Get Out of Jail Free cards' : 'Get Out of Jail Free card'}</p>}</section>

/** Your wallet, your deeds, and whatever has to be decided now. The decision always stays at the bottom of the screen. */
export function Controller({ board: b, legal, me, players, myTurn, busy, act }: Props) {
  const [tab, setTab] = useState<'turn' | 'deeds' | 'trade'>('turn')
  const h = b.players[me.id]
  const mineTurn = b.turn === me.id
  const debt = myTurn ? b.debt : null
  useEffect(() => { setTab(debt ? 'deeds' : 'turn') }, [b.turn, b.phase, !!debt])
  if (!h) return null
  const name = (id: string) => findPlayer(players, id).name
  const top = b.config.length === 'short' ? 3 : 4
  const has = (t: string) => legal.some((a) => a.type === t)
  const count = DEEDS.filter((d) => b.deeds[d] === me.id).length
  const card = b.card && (b.card.deck === 'chance' ? CHANCE : CHEST)[b.card.index]!
  const btn = (a: Action, label: ReactNode, kind = 'btn-main') => <button data-move className={\`btn \${kind} w-full py-2.5 text-lg leading-tight\`} disabled={busy} onClick={() => act(a)}>{label}</button>
  const tabs = [['turn', b.auction ? 'Auction' : 'Now'], ['deeds', \`Deeds \${count}\`], ...(myTurn && b.canOffer ? [['trade', 'Trade']] : [])] as ['turn' | 'deeds' | 'trade', string][]
  const seen = tabs.some(([t]) => t === tab) ? tab : 'turn'
  const here = SPACES[h.at]!
  const bids = legal.filter((a) => a.type === 'bid')
  return (
    <div className="flex flex-1 flex-col gap-2.5">
      <div className="flex items-end justify-between gap-3"><p className="font-display font-semibold text-4xl leading-none text-gold">{h.out ? 'Bankrupt' : $(h.cash)}</p><p className="text-right text-sm leading-tight text-haze">{h.out ? 'Out of the game' : h.jail !== null ? 'In Jail' : h.at === JAIL ? 'Just visiting Jail' : here.name}{h.passes.length > 0 && <span className="block text-(--soft)">Get Out of Jail Free{h.passes.length > 1 ? ' x2' : ''}</span>}</p></div>
      <div className="flex gap-1.5">{tabs.map(([t, l]) => <button key={t} type="button" data-choice aria-pressed={seen === t} onClick={() => setTab(t)} className="flex-1 rounded-lg py-1.5 text-sm font-bold" style={seen === t ? { background: '#d8a94b', color: '#241804' } : { background: '#ffffff14' }}>{l}</button>)}</div>
      {seen === 'deeds' ? <Deeds {...{ b, me, legal, busy, act }} /> : seen === 'trade' ? <Trade {...{ b, me, players, busy, act }} /> : (
        <div className="my-auto grid gap-3">
          {b.offer && (b.offer.to === me.id || b.offer.from === me.id) ? <><Side b={b} title={b.offer.from === me.id ? 'You give' : \`\${name(b.offer.from)} gives you\`} cash={b.offer.giveCash} deeds={b.offer.giveDeeds} passes={b.offer.givePasses} /><Side b={b} title={b.offer.from === me.id ? \`\${name(b.offer.to)} gives\` : 'You give'} cash={b.offer.wantCash} deeds={b.offer.wantDeeds} passes={b.offer.wantPasses} /></>
            : b.auction ? <><Deed i={b.auction.space} top={top} /><p className="text-center text-xl font-bold">{b.auction.high ? \`\${b.auction.high.playerId === me.id ? 'You bid' : \`\${name(b.auction.high.playerId)} bids\`} \${$(b.auction.high.bid)}\` : 'No bids yet'}</p></>
            : b.phase === 'buy' && mineTurn ? <Deed i={h.at} top={top} />
            : <>{b.dice && <p className="text-center font-display font-semibold text-5xl" aria-label={\`Threw \${b.dice.values.join(' and ')}\`}>{b.dice.values[0]} + {b.dice.values[1]}</p>}<p className="text-center text-lg leading-snug" role="status">{b.note}</p>{card && b.card!.playerId === me.id && <p className="rounded-xl p-3 text-center font-semibold leading-snug" style={{ background: CREAM, color: INK }}>{card.text}</p>}{b.phase === 'tax' && mineTurn && <p className="text-center text-haze">A tenth counts your cash, your property at full price and your buildings. Choose before you add it up.</p>}</>}
        </div>
      )}
      {seen !== 'trade' && <div className="sticky bottom-0 z-10 mt-auto grid gap-2 rounded-2xl pb-1 pt-1" style={seen === 'turn' ? undefined : { background: 'linear-gradient(transparent, #0b2730 1rem)' }}>
        {!myTurn ? <Waiting>{h.out ? 'You are out. Watch the others on the TV.' : b.phase === 'done' ? 'The game is over.' : b.auction ? (b.auction.high?.playerId === me.id ? 'You have the highest bid.' : 'You are out of this auction.') : b.phase === 'trade' ? \`\${name(b.offer!.to)} is thinking it over.\` : b.debt ? \`\${name(b.debt.from)} is raising money.\` : \`\${name(b.turn)} is playing.\`}</Waiting>
          : debt ? <><p className="text-center text-sm font-semibold">You owe {$(debt.amount)} {debt.to ? \`to \${name(debt.to)}\` : 'to the Bank'} for {debt.why.replace(/^for |^to /, '')}. You are {$(debt.amount - h.cash)} short.</p>{has('bankrupt') ? btn({ type: 'bankrupt' }, 'Declare bankruptcy', 'btn-danger') : <p className="text-center text-sm text-haze">Tap a deed to sell buildings or mortgage.</p>}</>
          : b.phase === 'trade' ? <div className="grid grid-cols-2 gap-2">{btn({ type: 'decline' }, 'Turn down', 'btn-soft')}{btn({ type: 'accept' }, 'Accept')}</div>
          : b.auction ? <><div className="grid grid-cols-2 gap-2">{bids.map((a) => a.type === 'bid' && <button key={a.amount} data-move className="btn btn-main py-2.5 text-lg" disabled={busy} onClick={() => act(a)}>Bid {$(a.amount)}</button>)}</div>{btn({ type: 'pass' }, 'Drop out', 'btn-soft')}</>
          : b.phase === 'buy' ? <>{has('buy') ? btn({ type: 'buy' }, \`Buy for \${$(priceOf(h.at))}\`) : <p className="text-center text-sm">You are {$(priceOf(h.at) - h.cash)} short. Mortgage something, or let it go.</p>}{btn({ type: 'auction' }, 'Send to auction', 'btn-soft')}</>
          : b.phase === 'tax' ? <div className="grid grid-cols-2 gap-2">{btn({ type: 'tax-flat' }, 'Pay $200')}{btn({ type: 'tax-tenth' }, 'Pay a tenth')}</div>
          : b.phase === 'end' ? btn({ type: 'end' }, 'End turn')
          : <>{(has('fine') || has('pass-card')) && <div className="flex gap-2">{has('fine') && btn({ type: 'fine' }, 'Pay $50', 'btn-soft')}{has('pass-card') && btn({ type: 'pass-card' }, 'Use card', 'btn-soft')}</div>}{btn({ type: 'roll' }, h.jail !== null ? 'Throw for a double' : b.again ? 'Throw again' : 'Throw the dice')}</>}
      </div>}
    </div>
  )
}
`;export{e as default};