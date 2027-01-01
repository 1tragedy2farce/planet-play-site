var e=`import { useState, type ReactNode } from 'react'
import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { CARDS, CITIES, KINDS, RES_NAMES, stageText, type Res } from './cards'
import { DISCARD, FREE, leftOf, rightOf, stagesOf, TURNS, type Action, type Option, type Private, type Public } from './engine'
import { Coin, Cost, Effect, HUE, StageEffect, Wonder } from './pieces'

type Props = ControllerProps<Public, Private, Action>
export function Controller(p: Props) { return <Turn key={\`\${p.board.n}-\${p.board.phase}-\${p.mine.city}-\${p.board.chosen.includes(p.me.id)}\`} {...p} /> }

/** One building on a phone: colour, name, price and what it does. */
function Face({ k, note, dim, ...rest }: { k: number; note: ReactNode; dim: boolean; on: boolean; onClick?: () => void }) {
  const x = CARDS[k]!
  return (
    <button type="button" data-choice aria-pressed={rest.on} aria-label={\`\${x.name}, \${KINDS[x.hue]}. \${x.does}\`} onClick={rest.onClick} className={\`relative grid min-w-0 rounded-lg border-2 px-1.5 py-0.5 text-left \${rest.on ? 'border-(--color-gold) ring-2 ring-(--color-gold)' : 'border-white/25'} \${dim ? 'opacity-60' : ''}\`} style={{ background: \`linear-gradient(90deg, \${HUE[x.hue]}, \${HUE[x.hue]}d0)\` }}>
      <b className="truncate text-[13px] leading-tight text-white">{x.name}</b>
      <span className="flex items-center gap-1"><svg viewBox="-32 -14 64 28" className="h-6 w-14 shrink-0"><Effect x={x} /></svg><span className="ml-auto whitespace-nowrap rounded-md bg-black/35 px-1.5 text-xs font-bold text-white">{note}</span></span>
    </button>
  )
}
function Turn({ board: b, mine, legal, me, players, myTurn, busy, act }: Props) {
  const [card, setCard] = useState<number | null>(null)
  const [pay, setPay] = useState(0)
  const [payW, setPayW] = useState(0)
  const [city, setCity] = useState(0)
  const name = (id: string) => (id === FREE ? 'the Free City' : findPlayer(players, id).name)
  const line = (text: ReactNode) => <p className="text-center text-[16px] font-bold leading-tight" role="status">{text}</p>
  if (b.phase === 'city') {
    if (!myTurn || !b.free?.length) return <Waiting>The others are choosing a city</Waiting>
    const at = Math.min(city, b.free.length - 1), pick = b.free[at]!, c = CITIES[pick.city]!, side = pick.side as 'A' | 'B'
    return (
      <div className="flex flex-1 flex-col gap-2">{line('Choose your city')}
        <div className="grid grid-cols-3 gap-1.5">{b.free.flatMap((f, i) => (f.side === side ? [<button key={i} type="button" data-choice aria-pressed={i === at} onClick={() => setCity(i)} className="rounded-lg bg-(--quiet) px-1 py-1.5 text-xs font-bold leading-tight aria-pressed:ring-2 aria-pressed:ring-(--color-gold)">{CITIES[f.city]!.city}</button>] : []))}</div>
        <div className="grid grid-cols-2 gap-1.5">{(['A', 'B'] as const).map((s) => <button key={s} type="button" data-choice aria-pressed={s === side} onClick={() => setCity(b.free!.findIndex((f) => f.city === pick.city && f.side === s))} className="rounded-lg bg-(--row) py-1.5 text-sm font-bold aria-pressed:ring-2 aria-pressed:ring-(--color-gold)">Side {s}</button>)}</div>
        <svg viewBox="0 -4 200 134" className="mx-auto h-24"><Wonder city={pick.city} done={0.5} id="ks-pick" /></svg>
        <p className="text-center text-sm text-(--soft)">Makes {RES_NAMES[c.makes]}. Builds {c.wonder}:</p>
        <ol className="grid gap-1 overflow-y-auto text-sm">{c.sides[side].map((x, i) => <li key={i} className="flex items-center gap-2 rounded-lg bg-(--row) px-2 py-1 leading-tight"><svg viewBox={\`-9 -9 \${x.cost.length * 14 + 6} 18\`} className="h-5 shrink-0"><Cost cost={x.cost} /></svg><span>{stageText(x)}</span></li>)}</ol>
        <button data-move className="btn btn-main mt-auto w-full py-3" disabled={busy} onClick={() => act({ type: 'city', city: pick.city, side })}>Lead {c.city}</button>
      </div>
    )
  }
  const own = b.cities[mine.city]!
  const head = <p className="flex items-center justify-center gap-2 rounded-lg bg-(--row) px-3 py-1.5 text-center text-sm font-bold"><svg viewBox="-13 -13 26 26" className="w-6"><Coin /></svg><span>{own.coins} coins</span><span className="text-(--soft)">Age {'I'.repeat(b.age)}, turn {b.turn} of {TURNS}</span></p>
  if (b.phase === 'done') return <div className="flex flex-1 flex-col gap-2">{head}{b.scores && <p className="text-center text-3xl font-bold text-(--color-gold)">{b.scores[me.id]?.total} points</p>}<Waiting>Look at the TV</Waiting></div>
  if (mine.dig) {
    const x = card === null ? null : CARDS[card]!
    return (
      <div className="flex flex-1 flex-col gap-2">{head}{line(\`Build one card from the discard pile for free\${mine.city === FREE ? ', for the Free City' : ''}\`)}
        <div className="grid max-h-[48dvh] grid-cols-2 gap-1.5 overflow-y-auto p-0.5">{mine.dig.map((k) => <Face key={k} k={k} note={\`Age \${'I'.repeat(CARDS[k]!.age)}\`} dim={false} on={k === card} onClick={() => setCard(k)} />)}</div>
        <p className="min-h-10 text-center text-sm">{x?.does}</p>
        <div className="mt-auto grid gap-2"><button data-move className="btn btn-main w-full py-3" disabled={busy || card === null} onClick={() => act({ type: 'dig', card: card! })}>{x ? \`Build \${x.name}\` : 'Tap a card'}</button><button data-move className="btn btn-line w-full py-2" disabled={busy} onClick={() => act({ type: 'skip' })}>Build nothing</button></div>
      </div>
    )
  }
  const sum = (o: Option) => o.left + o.right
  const picked = card === null ? null : mine.hand.find((h) => h.card === card) ?? null
  const x = picked && CARDS[picked.card]!
  const stage = stagesOf(own)[own.stages]
  const can = (type: Action['type']) => card !== null && legal.some((a) => a.type === type && 'card' in a && a.card === card)
  const how = (o: Option) => [o.left && \`\${o.left} to \${name(leftOf(b, mine.city))}\`, o.right && \`\${o.right} to \${name(rightOf(b, mine.city))}\`].filter(Boolean).join(', ') || 'nothing'
  const deal = picked?.options[Math.min(pay, picked.options.length - 1)], dealW = mine.wonder[Math.min(payW, mine.wonder.length - 1)]
  const ways = (list: Option[], at: number, set: (n: number) => void, label: string) => list.length > 1 && <div className="grid gap-1"><p className="text-center text-xs text-(--soft)">{label}</p><div className="flex gap-1.5 overflow-x-auto p-0.5">{list.map((o, i) => <button key={i} type="button" data-choice aria-pressed={i === Math.min(at, list.length - 1)} onClick={() => set(i)} className="min-w-0 flex-1 whitespace-nowrap rounded-lg bg-(--quiet) px-2 py-1.5 text-xs font-bold aria-pressed:ring-2 aria-pressed:ring-(--color-gold)">{how(o)}</button>)}</div></div>
  const note = (h: Private['hand'][number]) => { const c = CARDS[h.card]!; return h.has ? 'have it' : h.chain ? 'free' : !h.options.length ? 'no' : sum(h.options[0]!) ? \`buy \${sum(h.options[0]!) + (c.coin ?? 0)}\` : c.coin ? \`\${c.coin} coin\` : 'build' }
  const hand = <div className="grid grid-cols-2 gap-1.5 overflow-y-auto p-0.5" style={{ maxHeight: x ? '41dvh' : '46dvh' }}>{mine.hand.map((h, i) => <Face key={\`\${h.card}-\${i}\`} k={h.card} note={note(h)} dim={!h.options.length} on={h.card === card} onClick={() => setCard(h.card)} />)}</div>
  if (!myTurn) return <div className="flex flex-1 flex-col gap-2">{head}{b.chosen.includes(me.id) && b.phase === 'play' ? <Waiting>Card chosen. Waiting for the others.</Waiting> : <Waiting>{b.phase === 'dig' ? \`\${name(b.digger!)} is on\` : 'The others are on'}</Waiting>}{hand}</div>
  return (
    <div className="flex flex-1 flex-col gap-1.5">{head}
      {mine.city === FREE ? line('Now play a card for the Free City') : b.phase === 'extra' ? line('Your last card counts too') : null}
      {hand}
      {x && picked ? <div className="rounded-lg bg-(--row) px-2 py-1.5 text-[13px] leading-tight"><p>{x.does}</p>{(x.cost || x.coin) && <p className="mt-1 flex items-center gap-1.5"><span className="text-(--soft)">Costs</span><svg viewBox={\`-9 -9 \${((x.cost?.length ?? 0) + (x.coin ? 1 : 0)) * 14 + 6} 18\`} className="h-5"><Cost cost={x.cost} coin={x.coin} /></svg>{picked.chain && <span className="text-(--color-gold)">free with {picked.chain}</span>}</p>}{!x.cost && !x.coin && <p className="mt-1 text-(--soft)">Costs nothing</p>}{!picked.chain && x.chain && <p className="mt-0.5 text-(--soft)">Free with {x.chain.join(' or ')}</p>}</div>
        : stage && <p className="flex items-center gap-2 rounded-lg bg-(--row) px-2 py-1.5 text-[13px] leading-tight"><svg viewBox="-32 -14 64 28" className="h-7 w-16 shrink-0"><StageEffect x={stage} /></svg><span>Next stage: {stageText(stage)}. Needs {[...new Set(stage.cost)].map((r) => \`\${[...stage.cost].filter((q) => q === r).length} \${RES_NAMES[r as Res]}\`).join(', ')}.</span></p>}
      <div className="mt-auto grid gap-1.5">
        {picked && ways(picked.options, pay, setPay, 'To build it, pay')}{picked && ways(mine.wonder, payW, setPayW, 'For the Wonder, pay')}
        <button data-move className="btn btn-main w-full py-2.5" disabled={busy || !can('build')} onClick={() => act({ type: 'build', card: card!, ...deal! })}>{!x ? 'Tap a card' : picked!.has ? 'You already have it' : !can('build') ? 'You cannot pay for it' : \`Build it\${sum(deal!) + (picked!.chain ? 0 : x.coin ?? 0) ? \` for \${sum(deal!) + (picked!.chain ? 0 : x.coin ?? 0)}\` : picked!.chain ? ' for free' : ''}\`}</button>
        {can('free') && !(picked!.options.length && !sum(deal!)) && <button data-move className="btn btn-soft w-full py-2" disabled={busy} onClick={() => act({ type: 'free', card: card! })}>Build it with your Wonder’s gift</button>}
        <div className="grid grid-cols-2 gap-1.5"><button data-move className="btn btn-soft w-full px-1 py-2 text-sm" disabled={busy || !can('wonder')} onClick={() => act({ type: 'wonder', card: card!, ...dealW! })}>{stage ? \`Stage \${own.stages + 1}\${dealW && sum(dealW) ? \` for \${sum(dealW)}\` : ''}\` : 'Wonder done'}</button><button data-move className="btn btn-line w-full px-1 py-2 text-sm" disabled={busy || !can('sell')} onClick={() => act({ type: 'sell', card: card! })}>Discard for {DISCARD}</button></div>
      </div>
    </div>
  )
}
`;export{e as default};