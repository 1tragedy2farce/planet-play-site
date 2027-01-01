var e=`import { useState, type ReactNode } from 'react'
import { plural } from '../../../shared/game'
import type { PlayerView } from '../../../shared/protocol'
import { colourOf } from '../../../shared/protocol'
import { Spots, Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { COST, covers, DEV_NAME, listOf, total, type Action, type Dev, type Hand, type Private, type Public } from './engine'
import { AMBER, cornerAt, GlassDie, hexAt, Isle, LEAD, middleOf, PEARL, Res, Road, Town, VIEW, Works } from './glass'
import { DESERT, hexesAt, RES, TERRAIN } from './island'

type Spot = { key: string; at: [number, number]; label: string }
type Screen = 'home' | 'road' | 'settle' | 'city' | 'trade' | 'cards' | 'plenty' | 'monopoly' | 'counter'
const Sign = ({ r, className = 'h-7 w-7' }: { r: number; className?: string }) => <svg viewBox="-48 -48 96 96" className={className} role="img" aria-label={RES[r]}><Res r={r} /></svg>
const DEV_HELP: Record<Dev, string> = { knight: 'Move the robber and steal a card', roads: 'Build two roads for free', plenty: 'Take any two resources from the bank', monopoly: 'Take one kind of resource from everybody', point: 'Worth 1 point, counted by itself' }

/** The island with places to tap. A place is chosen first and confirmed with a button below. */
function Map({ b, players, spots, chosen, onPick, children }: { b: Public; players: PlayerView[]; spots: Spot[]; chosen: string | null; onPick: (key: string) => void; children?: ReactNode }) {
  return (
    <div className="relative -mx-3.5" style={{ aspectRatio: \`\${VIEW.w} / \${VIEW.h}\` }}>
      <svg viewBox={\`\${VIEW.x} \${VIEW.y} \${VIEW.w} \${VIEW.h}\`} className="absolute inset-0 h-full w-full"><Isle land={b.land} numbers={b.numbers} harbours={b.harbours} /><Works b={b} players={players} />
        {spots.map((s) => <circle key={s.key} cx={s.at[0]} cy={s.at[1]} r={chosen === s.key ? 36 : 24} fill={chosen === s.key ? AMBER : '#ffffffd0'} stroke={LEAD} strokeWidth="7" />)}{children}</svg>
      {spots.map((s) => <button key={s.key} type="button" data-choice aria-pressed={chosen === s.key} aria-label={s.label} onClick={() => onPick(s.key)} className="absolute rounded-full" style={{ left: \`\${((s.at[0] - VIEW.x) / VIEW.w) * 100}%\`, top: \`\${((s.at[1] - VIEW.y) / VIEW.h) * 100}%\`, width: '9%', height: \`\${(9 * VIEW.w) / VIEW.h}%\`, transform: 'translate(-50%, -50%)' }} />)}
    </div>
  )
}
/** Choose how many cards of each kind to give and to get. */
function Terms({ mine, give, want, setGive, setWant, rates }: { mine: Hand; give: Hand; want: Hand; setGive: (h: Hand) => void; setWant: (h: Hand) => void; rates?: Hand }) {
  const step = (h: Hand, set: (h: Hand) => void, r: number, d: number) => set(h.map((n, i) => (i === r ? n + d : n)))
  const Stepper = ({ h, set, r, max, other }: { h: Hand; set: (h: Hand) => void; r: number; max: number; other: Hand }) => <div className="flex items-center justify-center gap-1"><button type="button" data-choice aria-label={\`One less \${RES[r]}\`} disabled={!h[r]} onClick={() => step(h, set, r, -1)} className="h-9 w-9 rounded-lg text-xl font-bold disabled:opacity-25" style={{ background: '#ffffff1f' }}>−</button><span className="w-5 text-center text-lg font-bold" style={{ color: h[r] ? AMBER : undefined }}>{h[r]}</span><button type="button" data-choice aria-label={\`One more \${RES[r]}\`} disabled={h[r]! >= max || other[r]! > 0} onClick={() => step(h, set, r, 1)} className="h-9 w-9 rounded-lg text-xl font-bold disabled:opacity-25" style={{ background: '#ffffff1f' }}>+</button></div>
  return (
    <div className="grid grid-cols-[3.5rem_1fr_1fr] items-center gap-y-1 rounded-xl p-2" style={{ background: '#0c1226a0' }}>
      <span /><span className="text-center text-sm font-bold">You give</span><span className="text-center text-sm font-bold">You get</span>
      {RES.map((_, r) => <div key={r} className="contents"><span className="flex items-center gap-1 text-xs font-bold"><Sign r={r} />{rates ? \`\${rates[r]}:1\` : ''}</span><Stepper h={give} set={setGive} r={r} max={mine[r]!} other={want} /><Stepper h={want} set={setWant} r={r} max={9} other={give} /></div>)}
    </div>
  )
}
const zero = (): Hand => [0, 0, 0, 0, 0]

type Props = ControllerProps<Public, Private, Action>
/** Every step starts afresh, because a path chosen in one step means nothing as a corner in the next. */
export const Controller = (p: Props) => { const b = p.board; return <Step key={\`\${b.phase}-\${b.turns}-\${b.fresh}-\${b.free}-\${b.actor}\`} {...p} /> }
function Step({ board: b, mine, legal, me, players, myTurn, busy, act }: Props) {
  const [screen, setScreen] = useState<Screen>('home')
  const [chosen, setChosen] = useState<string | null>(null)
  const [give, setGive] = useState<Hand>(zero)
  const [want, setWant] = useState<Hand>(zero)
  const clear = () => { setChosen(null); setGive(zero()); setWant(zero()) }
  const go = (s: Screen) => { clear(); setScreen(s) }
  const can = (type: Action['type']) => legal.some((a) => a.type === type)
  const name = (id: string | null) => (id === me.id ? 'you' : findPlayer(players, id ?? undefined).name)
  const around = (v: number) => hexesAt[v]!.map((h) => (b.land[h] === DESERT ? 'desert' : \`\${RES[b.land[h]!]} \${b.numbers[h]}\`)).join(', ')
  const Purse = <div className="grid grid-cols-5 gap-1 rounded-xl p-1.5" style={{ background: '#0c1226a0' }} aria-label="Your resources">{mine.hand.map((n, r) => <div key={r} className="flex items-center justify-center gap-1 text-lg font-bold" style={{ opacity: n ? 1 : 0.4 }}><Sign r={r} />{n}</div>)}</div>
  const Head = ({ children }: { children: ReactNode }) => <p className="grid min-h-9 place-items-center text-center text-[0.95rem] font-bold leading-tight" role="status">{children}</p>
  const Back = <button type="button" data-choice className="btn btn-soft px-5 py-3" onClick={() => go('home')}>Back</button>
  const main = 'btn btn-main px-3 py-3 text-base'

  if (b.phase === 'discard' && b.owe[me.id]) {
    const owed = b.owe[me.id]!
    const n = total(give)
    return (
      <div className="flex flex-1 flex-col gap-3">
        <Head>A 7 was thrown. Give back {plural(owed, 'card')} of your {total(mine.hand)}.</Head>
        <div className="grid gap-1.5 rounded-xl p-2.5" style={{ background: '#0c1226a0' }}>{RES.map((res, r) => <div key={r} className="grid grid-cols-[2.5rem_1fr_auto] items-center gap-2"><Sign r={r} className="h-9 w-9" /><span className="text-sm font-bold">{mine.hand[r]! - give[r]!} left</span><div className="flex items-center gap-1.5"><button type="button" data-choice aria-label={\`Keep one more \${res}\`} disabled={!give[r]} onClick={() => setGive(give.map((x, i) => (i === r ? x - 1 : x)))} className="h-10 w-11 rounded-lg text-xl font-bold disabled:opacity-25" style={{ background: '#ffffff1f' }}>−</button><span className="w-6 text-center text-lg font-bold" style={{ color: AMBER }}>{give[r]}</span><button type="button" data-choice aria-label={\`Give back one \${res}\`} disabled={give[r]! >= mine.hand[r]! || n >= owed} onClick={() => setGive(give.map((x, i) => (i === r ? x + 1 : x)))} className="h-10 w-11 rounded-lg text-xl font-bold disabled:opacity-25" style={{ background: '#ffffff1f' }}>+</button></div></div>)}</div>
        <button data-move className={\`\${main} mt-auto\`} disabled={busy || n !== owed} onClick={() => act({ type: 'discard', cards: give })}>{n === owed ? \`Give back \${plural(owed, 'card')}\` : \`Choose \${owed - n} more\`}</button>
      </div>
    )
  }
  if (b.phase === 'offer' && b.offer) {
    const o = b.offer
    const line = (h: Hand) => <span className="inline-flex flex-wrap justify-center gap-2">{h.map((n, r) => (n ? <span key={r} className="inline-flex items-center gap-1 text-lg font-bold">{n}<Sign r={r} /></span> : null))}</span>
    if (b.turn === me.id) return (
      <div className="flex flex-1 flex-col gap-3">
        <Head>You offer</Head><div className="grid justify-items-center gap-1 rounded-xl p-3" style={{ background: '#0c1226a0' }}>{line(o.give)}<span className="text-sm">for</span>{line(o.want)}</div>
        <div className="grid gap-2">{b.order.filter((id) => id !== me.id).map((id) => { const a = o.answers[id]; const deal = legal.some((x) => x.type === 'deal' && x.with === id); return <div key={id} className="grid grid-cols-[1fr_auto] items-center gap-2 rounded-xl px-3 py-2" style={{ background: '#ffffff14' }}><span className="min-w-0 text-sm font-bold"><span className="block truncate">{name(id)}</span><span className="text-(--soft)">{!a ? 'is thinking' : a === 'no' ? 'says no' : a === 'yes' ? 'accepts' : <>gives {listOf(a.want)} for {listOf(a.give)}</>}</span></span>{deal && <button data-move className="btn btn-main px-4 py-2" disabled={busy} onClick={() => act({ type: 'deal', with: id })}>Deal</button>}</div> })}</div>
        <button data-move className="btn btn-soft mt-auto py-3" disabled={busy} onClick={() => act({ type: 'cancel' })}>Take the offer back</button>
      </div>
    )
    if (screen === 'counter') { const good = total(give) > 0 && total(want) > 0; return <div className="flex flex-1 flex-col gap-3"><Head>Your counter-offer to {name(b.turn)}</Head>{Purse}<Terms mine={mine.hand} give={give} want={want} setGive={setGive} setWant={setWant} /><div className="mt-auto grid grid-cols-[auto_1fr] gap-2">{Back}<button data-move className={main} disabled={busy || !good} onClick={() => { act({ type: 'counter', give: want, want: give }); go('home') }}>{good ? 'Send' : 'Fill both sides'}</button></div></div> }
    const a = o.answers[me.id]
    return (
      <div className="flex flex-1 flex-col gap-3">
        <Head>{name(b.turn)} offers a trade</Head>
        <div className="grid justify-items-center gap-1 rounded-xl p-3" style={{ background: '#0c1226a0' }}><span className="text-sm">You get</span>{line(o.give)}<span className="mt-1 text-sm">You give</span>{line(o.want)}</div>{Purse}
        {a && a !== 'no' && <Waiting>{a === 'yes' ? 'You accepted.' : 'You made a counter-offer.'} {name(b.turn)} decides.</Waiting>}
        {myTurn && <div className="mt-auto grid grid-cols-2 gap-2"><button type="button" data-choice className="btn btn-soft col-span-2 py-2.5" onClick={() => go('counter')}>Counter-offer</button><button data-move className="btn btn-soft py-3" disabled={busy || a === 'no'} onClick={() => act({ type: 'no' })}>No, thanks</button><button data-move className={main} disabled={busy || !can('yes') || a === 'yes'} onClick={() => act({ type: 'yes' })}>{can('yes') ? 'Accept' : 'Not enough cards'}</button></div>}
      </div>
    )
  }
  if (!myTurn) return <div className="flex flex-1 flex-col gap-3">{Purse}<div className="my-auto grid gap-2"><Waiting>{b.phase === 'done' ? (b.winner === me.id ? 'The isle is yours.' : \`\${name(b.winner)} rules the isle.\`) : b.phase === 'discard' ? 'Others are giving back cards.' : \`\${name(b.actor)} is playing.\`}</Waiting>{b.last && <p className="text-center text-sm text-(--soft)">{b.last.text}</p>}</div><p className="text-center text-sm font-bold text-(--soft)">{plural(mine.points, 'point')} of {b.config.points}{mine.cards.length ? \`, \${plural(mine.cards.length, 'development card')}\` : ''}</p></div>

  if (b.phase === 'robber') {
    const hexes = [...new Set(legal.flatMap((a) => (a.type === 'rob' ? [a.hex] : [])))]
    const from = legal.flatMap((a) => (a.type === 'rob' && String(a.hex) === chosen ? [a] : []))
    const hex = Number(chosen)
    return (
      <div className="flex flex-1 flex-col gap-2">
        <Head>{chosen === null ? 'Move the robber to another hex' : \`\${TERRAIN[b.land[hex]!]}\${b.numbers[hex] ? \` \${b.numbers[hex]}\` : ''} will produce nothing\`}</Head>
        <Map b={b} players={players} chosen={chosen} onPick={setChosen} spots={hexes.map((h) => ({ key: String(h), at: [hexAt(h)[0], hexAt(h)[1] - 34], label: \`\${TERRAIN[b.land[h]!]} \${b.numbers[h]}\` }))} />
        <div className="mt-auto grid gap-2">{from.length ? from.map((a) => <button key={String(a.from)} data-move className={main} disabled={busy} onClick={() => act(a)}>{a.from ? \`Steal from \${name(a.from)}\` : 'Move here, nobody to rob'}</button>) : <button className={main} disabled>Tap a hex</button>}</div>
      </div>
    )
  }
  const kind = b.phase === 'setup' ? (b.fresh === null ? 'settle' : 'road') : b.phase === 'roads' ? 'road' : screen === 'road' || screen === 'settle' || screen === 'city' ? screen : null
  if (kind) {
    const list = legal.flatMap((a) => (a.type === kind ? [a.at] : []))
    const at = chosen === null ? null : Number(chosen)
    const what = kind === 'settle' ? 'settlement' : kind
    const hex = colourOf(me.colour).hex
    return (
      <div className="flex flex-1 flex-col gap-2">
        <Head>{at !== null && kind === 'settle' ? around(at) : b.phase === 'roads' ? \`\${plural(b.free, 'free road')} to build\` : \`Choose a place for your \${what}\`}</Head>
        <Map b={b} players={players} chosen={chosen} onPick={setChosen} spots={list.map((x) => ({ key: String(x), at: kind === 'road' ? middleOf(x) : cornerAt(x), label: kind === 'road' ? \`Path \${x + 1}\` : around(x) }))}>{at !== null && (kind === 'road' ? <Road e={at} colour={hex} /> : <g transform={\`translate(\${cornerAt(at).join(' ')})\`}><Town colour={me.colour} city={kind === 'city'} /></g>)}</Map>
        <div className={\`mt-auto grid gap-2 \${b.phase === 'main' ? 'grid-cols-[auto_1fr]' : ''}\`}>{b.phase === 'main' && Back}<button data-move className={main} disabled={busy || at === null} onClick={() => { act({ type: kind, at: at! }); if (b.phase === 'main') go('home') }}>{at === null ? 'Tap a place' : \`Build the \${what}\`}</button></div>
      </div>
    )
  }
  if (screen === 'plenty' || screen === 'monopoly') {
    const two = screen === 'plenty'
    const picks = want.flatMap((n, r) => Array<number>(n).fill(r))
    const action: Action | null = two ? (picks.length === 2 ? { type: 'plenty', a: picks[0]!, b: picks[1]! } : null) : picks.length ? { type: 'monopoly', res: picks[0]! } : null
    const good = action && legal.some((a) => a.type === action.type && (a.type === 'plenty' ? action.type === 'plenty' && a.a === action.a && a.b === action.b : a.type === 'monopoly' && action.type === 'monopoly' && a.res === action.res))
    return (
      <div className="flex flex-1 flex-col gap-3">
        <Head>{two ? 'Take any two resources' : 'Name a resource. Everybody gives you all they have of it.'}</Head>
        <div className="grid grid-cols-3 gap-2">{RES.map((res, r) => <button key={r} type="button" data-choice aria-label={res} aria-pressed={want[r]! > 0} disabled={two && picks.length === 2} onClick={() => setWant(two ? want.map((n, i) => (i === r ? n + 1 : n)) : RES.map((_, i) => (i === r ? 1 : 0)))} className="grid justify-items-center gap-1 rounded-xl py-3 text-sm font-bold" style={{ background: want[r] ? '#ffffff42' : '#ffffff14' }}><Sign r={r} className="h-12 w-12" />{res}{two && want[r] ? \` ×\${want[r]}\` : ''}</button>)}{two && <button type="button" data-choice className="rounded-xl text-sm font-bold" style={{ background: '#ffffff14' }} onClick={() => setWant(zero())}>Start again</button>}</div>
        <div className="mt-auto grid grid-cols-[auto_1fr] gap-2">{Back}<button data-move className={main} disabled={busy || !good} onClick={() => action && act(action)}>Play {DEV_NAME[screen]}</button></div>
      </div>
    )
  }
  if (screen === 'cards') return (
    <div className="flex flex-1 flex-col gap-2.5">
      <Head>Your development cards</Head>
      <div className="grid gap-2">{(Object.keys(DEV_NAME) as Dev[]).map((k) => { const held = mine.cards.filter((c) => c.kind === k); if (!held.length) return null; const ok = k !== 'point' && can(k); return <div key={k} className="grid grid-cols-[1fr_auto] items-center gap-2 rounded-xl px-3 py-2" style={{ background: '#ffffff14' }}><span><span className="block font-bold">{DEV_NAME[k]}{held.length > 1 ? \` ×\${held.length}\` : ''}</span><span className="block text-xs text-(--soft)">{k !== 'point' && !held.some((c) => c.ready) ? 'Bought this turn. Play it next turn' : DEV_HELP[k]}</span></span>{k !== 'point' && (k === 'plenty' || k === 'monopoly' ? <button type="button" data-choice className="btn btn-main px-4 py-2" disabled={!ok} onClick={() => go(k)}>Play</button> : <button data-move className="btn btn-main px-4 py-2" disabled={busy || !ok} onClick={() => act({ type: k })}>Play</button>)}</div> })}</div>
      <p className="text-center text-xs text-(--soft)">One card a turn.</p><div className="mt-auto grid">{Back}</div>
    </div>
  )
  if (screen === 'trade') {
    const good = total(give) > 0 && total(want) > 0 && covers(mine.hand, give)
    const g = give.findIndex((n) => n), w = want.findIndex((n) => n)
    const bank = legal.find((a) => a.type === 'bank' && a.give === g && a.get === w)
    const exact = bank && total(want) === 1 && total(give) === give[g] && give[g] === mine.rates[g]
    return (
      <div className="flex flex-1 flex-col gap-2.5">
        <Head>{b.offers ? 'Offer a trade, or use the bank at the rates shown' : 'No offers left this turn. The bank is open'}</Head>
        <Terms mine={mine.hand} give={give} want={want} setGive={setGive} setWant={setWant} rates={mine.rates} />
        <div className="mt-auto grid grid-cols-2 gap-2"><button data-move className={exact ? main : 'btn btn-soft py-3'} disabled={busy || !exact} onClick={() => { if (bank) act(bank); go('home') }}>Bank trade</button><button data-move className={exact ? 'btn btn-soft py-3' : main} disabled={busy || !good || !b.offers} onClick={() => act({ type: 'offer', give, want })}>Ask players</button><button type="button" data-choice className="btn btn-soft col-span-2 py-2.5" onClick={() => go('home')}>Back</button></div>
      </div>
    )
  }
  if (b.phase === 'roll') return (
    <div className="flex flex-1 flex-col gap-3">{Purse}<div className="my-auto grid justify-items-center gap-4"><svg viewBox="-110 -60 220 120" className="w-44">{[5, 2].map((f, i) => <g key={i} transform={\`translate(\${i ? 54 : -54} 0) rotate(\${i ? 8 : -8})\`}><GlassDie><Spots face={f} fill={LEAD} /></GlassDie></g>)}</svg><Waiting>Your turn. Throw for resources.</Waiting></div>
      <div className="mt-auto grid gap-2">{mine.cards.length > 0 && <button type="button" data-choice className="btn btn-soft py-2.5" onClick={() => go('cards')}>Development cards ({mine.cards.length})</button>}<button data-move className={main} disabled={busy} onClick={() => act({ type: 'roll' })}>Throw the dice</button></div></div>
  )
  const left = b.left[me.id]!
  const Buy = ({ label, cost, type, to, spare }: { label: string; cost: Hand; type: 'road' | 'settle' | 'city' | 'buy'; to?: Screen; spare: string }) => {
    const ok = can(type)
    const poor = !covers(mine.hand, cost)
    return <button type="button" {...(to ? { 'data-choice': '' } : { 'data-move': '' })} disabled={!ok || busy} onClick={() => (to ? go(to) : act({ type: 'buy' }))} className="grid gap-1 rounded-xl px-2.5 py-2 text-left disabled:opacity-55" style={{ background: ok ? '#ffffff2b' : '#ffffff12', color: PEARL }}><span className="flex items-baseline justify-between font-bold">{label}<span className="text-xs font-semibold text-(--soft)">{spare}</span></span><span className="flex flex-wrap gap-0.5">{cost.flatMap((n, r) => Array.from({ length: n }, (_, i) => <Sign key={\`\${r}\${i}\`} r={r} className="h-5 w-5" />))}</span><span className="text-xs text-(--soft)">{ok ? 'Tap to build' : poor ? 'Not enough cards' : type === 'buy' ? 'None left' : 'No place for it'}</span></button>
  }
  return (
    <div className="flex flex-1 flex-col gap-2.5">
      {Purse}
      <p className="text-center text-sm leading-tight text-(--soft)" role="status">{b.gains[me.id] && total(b.gains[me.id]!) ? \`The dice gave you \${listOf(b.gains[me.id]!)}.\` : 'Trade and build as you like.'}</p>
      <div className="grid grid-cols-2 gap-2"><Buy label="Road" cost={COST.road} type="road" to="road" spare={\`\${left.road} left\`} /><Buy label="Settlement" cost={COST.settlement} type="settle" to="settle" spare={\`\${left.settlement} left\`} /><Buy label="City" cost={COST.city} type="city" to="city" spare={\`\${left.city} left\`} /><Buy label="Card" cost={COST.card} type="buy" spare={\`\${b.deck} left\`} /></div>
      <div className="grid grid-cols-2 gap-2"><button type="button" data-choice className="btn btn-soft py-2.5" disabled={!total(mine.hand) || (!b.offers && !can('bank'))} onClick={() => go('trade')}>Trade</button><button type="button" data-choice className="btn btn-soft py-2.5" disabled={!mine.cards.length} onClick={() => go('cards')}>Cards ({mine.cards.length})</button></div>
      <p className="mt-auto text-center text-sm font-bold">{plural(mine.points, 'point')} of {b.config.points}</p>
      <button data-move className={main} disabled={busy} onClick={() => act({ type: 'end' })}>End turn</button>
    </div>
  )
}
`;export{e as default};