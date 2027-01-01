var e=`import { useState } from 'react'
import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { CARDS, GEMS, GOLD, NOBLES } from './cards'
import { price, type Action, type Private, type Public } from './engine'
import { Back, Development, Gem, gemName, Noble } from './pieces'

type Pick = { card: number; level: number; place: number } | { card: null; level: number; place: -1 }
/** What you own is always at the top. Below it, the cards, the gems, or what you have put aside. */
export function Controller(p: ControllerProps<Public, Private, Action>) { return <Turn key={\`\${p.board.turns}-\${p.board.phase}-\${p.board.turn}-\${p.board.hands[p.me.id]?.tokens}\`} {...p} /> }
function Turn({ board: b, mine, me, players, legal, myTurn, busy, act }: ControllerProps<Public, Private, Action>) {
  const [tab, setTab] = useState<'cards' | 'gems' | 'mine'>('cards')
  const [pick, setPick] = useState<Pick | null>(null)
  const [gems, setGems] = useState<number[]>([])
  const [noble, setNoble] = useState<number | null>(null)
  const own = b.hands[me.id]!
  const can = myTurn && !busy
  const count = own.tokens.reduce((x, y) => x + y, 0)
  const sorted = [...gems].sort((x, y) => x - y)
  const takes = (g: number[]) => legal.some((a) => a.type === 'take' && a.gems.length >= g.length && g.every((x) => a.gems.filter((y) => y === x).length >= g.filter((y) => y === x).length))
  const whole = legal.some((a) => a.type === 'take' && a.gems.join() === sorted.join())
  const pay = (c: number) => price({ tokens: own.tokens, cards: own.cards }, CARDS[c]!)
  const cost = pick && pick.card !== null ? pay(pick.card) : null
  const free = cost?.every((n) => !n)
  const lacking = pick && pick.card !== null ? CARDS[pick.card]!.cost.map((n, g) => Math.max(0, n - own.bonus[g]! - own.tokens[g]!)) : []
  const short = lacking.reduce((x, y) => x + y, 0) - own.tokens[GOLD]!
  const strip = (
    <div className="grid grid-cols-6 gap-1 rounded-xl px-1.5 py-1" style={{ background: 'var(--row)' }}>{[...GEMS.keys(), GOLD].map((g) => (
      <div key={g} className="flex items-center justify-center gap-0.5" aria-label={\`\${gemName(g)}: \${own.tokens[g]} tokens\${g < 5 ? \`, bonus \${own.bonus[g]}\` : ''}\`}><svg viewBox="-52 -52 104 104" className="h-8 w-8"><Gem g={g} n={own.tokens[g]!} dim={!own.tokens[g]} /></svg><span className="w-4 text-xs font-bold text-(--color-gold)">{g < 5 && own.bonus[g] ? \`+\${own.bonus[g]}\` : ''}</span></div>
    ))}</div>
  )
  const card = (c: number, level: number, place: number) => <button key={c} type="button" {...(myTurn ? { 'data-choice': '' } : {})} aria-pressed={pick?.card === c} aria-label={\`Level \${level}, \${CARDS[c]!.points} points, \${gemName(CARDS[c]!.bonus)} bonus, costs \${CARDS[c]!.cost.flatMap((n, g) => (n ? [\`\${n} \${gemName(g)}\`] : [])).join(', ')}\`} onClick={() => setPick({ card: c, level, place })} className="block rounded-lg" style={{ boxShadow: pick?.card === c ? '0 0 0 3px #fff' : undefined }}><svg viewBox="-2 -2 104 122" className="block w-full"><Development id={c} ready={!!pay(c)} /></svg></button>
  if (myTurn && b.phase === 'return') return (
    <div className="flex flex-1 flex-col gap-3">
      <p className="text-center text-lg font-bold" role="status">You have {count} tokens. Return {count - 10}.</p>{strip}
      <div className="my-auto grid grid-cols-3 gap-3">{own.tokens.map((n, g) => <button key={g} data-move className="btn btn-line flex-col !gap-0 !rounded-2xl py-3" disabled={!n || busy} onClick={() => act({ type: 'return', gem: g })}><svg viewBox="-52 -52 104 104" className="h-14 w-14"><Gem g={g} n={n} /></svg><span className="text-sm">Return {gemName(g)}</span></button>)}</div>
    </div>
  )
  if (myTurn && b.phase === 'noble') return (
    <div className="flex flex-1 flex-col gap-3">
      <p className="text-center text-lg font-bold" role="status">Who may visit you?</p>
      <div className="my-auto grid grid-cols-2 gap-3">{legal.map((a) => a.type === 'noble' && <button key={a.noble} type="button" data-choice aria-pressed={noble === a.noble} className="rounded-xl" style={{ boxShadow: noble === a.noble ? '0 0 0 4px #fff' : undefined }} onClick={() => setNoble(a.noble)}><svg viewBox="-3 -3 106 106" className="block w-full"><Noble id={a.noble} /></svg><span className="block py-1 font-bold">{NOBLES[a.noble]!.name}</span></button>)}</div>
      <button data-move className="btn btn-main w-full py-3.5 text-lg" disabled={noble === null || busy} onClick={() => noble !== null && act({ type: 'noble', noble })}>{noble === null ? 'Tap a noble' : \`Welcome \${NOBLES[noble]!.name}\`}</button>
    </div>
  )
  const holdOn = own.reserved.length >= 3
  return (
    <div className="flex flex-1 flex-col gap-2">
      {strip}
      <div className="grid grid-cols-3 gap-1.5">{([['cards', 'Cards'], ['gems', 'Gems'], ['mine', mine.reserved.length ? \`Held (\${mine.reserved.length})\` : 'Nobles']] as const).map(([k, t]) => <button key={k} type="button" {...(myTurn ? { 'data-choice': '' } : {})} aria-pressed={tab === k} className={\`btn \${tab === k ? 'btn-soft' : 'btn-line'} !px-1 py-1.5\`} onClick={() => { setTab(k); setPick(null) }}>{t}</button>)}</div>
      {tab === 'cards' && <div className="-mx-2 grid items-center gap-1.5" style={{ gridTemplateColumns: '.5fr repeat(4, 1fr)' }}>{[2, 1, 0].flatMap((lv) => [
        b.decks[lv] ? <button key={\`d\${lv}\`} type="button" {...(myTurn ? { 'data-choice': '' } : {})} aria-pressed={pick?.card === null && pick.level === lv + 1} aria-label={\`Level \${lv + 1} deck, \${b.decks[lv]} cards\`} onClick={() => setPick({ card: null, level: lv + 1, place: -1 })} className="block rounded-lg" style={{ boxShadow: pick?.card === null && pick.level === lv + 1 ? '0 0 0 3px #fff' : undefined }}><svg viewBox="-2 -2 104 122" className="block w-full"><Back level={lv + 1} /></svg></button> : <span key={\`d\${lv}\`} />,
        ...b.market[lv]!.map((c, i) => (c === null ? <span key={\`e\${lv}\${i}\`} /> : card(c, lv + 1, i))),
      ])}</div>}
      {tab === 'gems' && <div className="my-auto grid grid-cols-3 gap-2.5">{[...GEMS.keys(), GOLD].map((g) => { const n = gems.filter((x) => x === g).length; const more = can && g !== GOLD && takes([...gems, g]); return <button key={g} type="button" {...(more ? { 'data-choice': '' } : {})} disabled={!more} aria-label={\`\${gemName(g)}, \${b.bank[g]} left\${n ? \`, taking \${n}\` : ''}\`} onClick={() => setGems([...gems, g])} className="relative grid justify-items-center rounded-2xl py-2" style={{ background: 'var(--row)', boxShadow: n ? '0 0 0 3px #fff' : undefined, opacity: more || n || !myTurn ? 1 : 0.5 }}><svg viewBox="-52 -52 104 104" className="h-16 w-16"><Gem g={g} /></svg><span className="text-sm font-bold">{g === GOLD ? 'gold' : gemName(g)}, {b.bank[g]! - n} left</span>{n > 0 && <span className="absolute right-1.5 top-1 grid h-7 w-7 place-items-center rounded-full bg-white font-black text-black">{n}</span>}</button> })}</div>}
      {tab === 'mine' && <div className="grid gap-2">{mine.reserved.length > 0 && <div className="mx-auto grid w-[88%] grid-cols-3 gap-2">{mine.reserved.map((c) => card(c, CARDS[c]!.level, -1))}</div>}<p className="text-center text-sm font-bold text-(--soft)">Nobles look at your bonuses (+), not your tokens</p><div className="flex flex-wrap justify-center gap-1.5">{b.nobles.map((n) => <svg key={n} viewBox="-3 -3 106 106" className={mine.reserved.length && b.nobles.length > 3 ? 'w-[18.5%]' : 'w-[29%]'} role="img" aria-label={\`\${NOBLES[n]!.name} needs \${NOBLES[n]!.needs.flatMap((k, g) => (k ? [\`\${k} \${gemName(g)}\`] : [])).join(', ')}\`}><Noble id={n} /></svg>)}</div></div>}
      <div className="mt-auto grid min-h-[5.6rem] content-end gap-1.5">
        {!myTurn ? <Waiting>{b.phase === 'done' ? 'Look at the TV.' : \`\${findPlayer(players, b.turn).name} is choosing.\`}</Waiting>
          : legal[0]?.type === 'pass' ? <button data-move className="btn btn-main w-full py-3.5 text-lg" disabled={busy} onClick={() => act({ type: 'pass' })}>Pass, nothing is possible</button>
            : tab === 'gems' ? <>
              <p className="text-center text-sm text-(--soft)">3 different ones, or 2 the same if 4 are there</p>
              <div className="flex gap-2"><button data-move className="btn btn-main min-w-0 flex-1 !whitespace-normal py-3 leading-tight" disabled={!whole || busy} onClick={() => act({ type: 'take', gems: sorted })}>{!gems.length ? 'Tap gems to take' : \`Take \${gems.length === 2 && gems[0] === gems[1] ? \`2 \${gemName(gems[0]!)}\` : sorted.map(gemName).join(', ')}\`}</button>{gems.length > 0 && <button type="button" data-choice className="btn btn-line shrink-0 !px-3" onClick={() => setGems([])}>Clear</button>}</div>
            </>
              : !pick ? <p className="pb-3 text-center text-lg font-bold" role="status">{tab === 'mine' ? (mine.reserved.length ? 'Tap a card to buy it' : 'You hold no reserved cards') : 'Tap a card, or take gems'}</p> : <>
                {pick.card !== null && <button data-move className="btn btn-main w-full !gap-1.5 !whitespace-normal py-2.5 leading-tight" disabled={!cost || busy} onClick={() => pick.card !== null && act({ type: 'buy', card: pick.card })}>{cost ? (free ? 'Buy it for free' : <>Buy for {cost.map((n, g) => (n ? <svg key={g} viewBox="-52 -52 104 104" className="h-7 w-7" role="img" aria-label={\`\${n} \${gemName(g)}\`}><Gem g={g} n={n} /></svg> : null))}</>) : \`\${short} more to buy: \${lacking.flatMap((n, g) => (n ? [gemName(g)] : [])).join(', ')}\`}</button>}
                {(pick.card === null || pick.place >= 0) && <button data-move className={\`btn \${pick.card === null ? 'btn-main' : 'btn-soft'} w-full !whitespace-normal py-2 leading-tight\`} disabled={holdOn || busy} onClick={() => act({ type: 'reserve', level: pick.level, place: pick.place })}>{holdOn ? 'You hold 3 cards already' : \`\${pick.card === null ? \`Reserve the top level \${pick.level} card\` : 'Reserve it'}\${b.bank[GOLD] ? ' and take gold' : ''}\`}</button>}
              </>}
      </div>
    </div>
  )
}
`;export{e as default};