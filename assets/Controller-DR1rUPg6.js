var e=`import { useState } from 'react'
import { plural } from '../../../shared/game'
import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { CHAINS, COLS, effect, EMPTY, LONE, money, priceOf, tileName, type Action, type Private, type Public } from './engine'
import { chainName, HUES, inkOn, IVORY, Label, NIGHT, Sign } from './pieces'

type P = ControllerProps<Public, Private, Action>
const Tag = ({ chain, className = 'h-8 w-8 shrink-0' }: { chain: number; className?: string }) => <svg viewBox="-26 -26 52 52" className={className} role="img" aria-label={chainName(chain)}><Label chain={chain} /></svg>
const Step = ({ less, more, n, label }: { less: (() => void) | null; more: (() => void) | null; n: number; label: string }) => (
  <span className="flex shrink-0 items-center gap-1"><button type="button" data-choice disabled={!less} aria-label={\`Less: \${label}\`} onClick={() => less?.()} className="btn btn-line !min-h-0 !px-0 h-10 w-10 text-xl">−</button><b className="w-6 text-center text-xl" aria-live="polite">{n}</b><button type="button" data-choice disabled={!more} aria-label={\`More: \${label}\`} onClick={() => more?.()} className="btn btn-soft !min-h-0 !px-0 h-10 w-10 text-xl">+</button></span>
)
export function Controller(p: P) { return <Turn key={\`\${p.board.turns}-\${p.board.phase}-\${p.board.merger?.now}-\${p.board.redrawn}-\${p.myTurn}\`} {...p} /> }
function Turn({ board: b, mine, players, legal, myTurn, busy, act }: P) {
  const [tile, setTile] = useState<number | null>(null)
  const [chain, setChain] = useState<number | null>(null)
  const [sell, setSell] = useState(0)
  const [trade, setTrade] = useState(0)
  const [cart, setCart] = useState<number[]>([])
  const books = <div className="grid grid-cols-[auto_1fr] items-center gap-1.5 rounded-xl px-2 py-1.5" style={{ background: 'var(--row)' }}><b className="text-(--color-gold)">{money(mine.cash)}</b><span className="flex flex-wrap justify-end gap-x-1">{mine.stocks.map((n, c) => (n ? <span key={c} className="flex items-center gap-px text-sm font-bold" aria-label={\`\${n} \${chainName(c)}\`}><Tag chain={c} className="h-5 w-5" />{n}</span> : null))}{!mine.stocks.some(Boolean) && <span className="text-sm text-(--soft)">No stock yet</span>}</span></div>
  const map = (
    <div className="mx-auto grid w-full max-w-[22rem] gap-px rounded-md p-1" style={{ gridTemplateColumns: \`repeat(\${COLS}, 1fr)\`, background: NIGHT }}>{b.cells.map((c, at) => {
      const held = mine.hand.find((h) => h.at === at)
      const can = myTurn && b.phase === 'tile' && held && !held.why
      const look = { background: c === EMPTY ? (tile === at ? '#fff' : held ? 'var(--color-gold)' : '#2c5a55') : c === LONE ? IVORY : HUES[c], opacity: held?.why ? 0.5 : 1, color: '#1b1a17' }
      const inside = c !== EMPTY && c !== LONE ? <svg viewBox="-22 -22 44 44" className="h-full w-full"><Sign chain={c} colour={inkOn(c)} /></svg> : held ? <span className="text-[.6rem] font-extrabold leading-none">{tileName(at)}</span> : null
      return can ? <button key={at} type="button" data-choice aria-pressed={tile === at} aria-label={\`Tile \${tileName(at)}\`} onClick={() => setTile(at)} className="grid aspect-square min-w-0 place-items-center rounded-[3px]" style={look}>{inside}</button> : <span key={at} className="grid aspect-square min-w-0 place-items-center rounded-[3px]" style={look}>{inside}</span>
    })}</div>
  )
  const does = (at: number) => { const e = effect(b, at); return e.kind === 'found' ? 'founds a chain' : e.kind === 'grow' ? \`grows \${chainName(e.chains[0]!)}\` : e.kind === 'merge' ? \`merges \${e.chains.map(chainName).join(', ')}\` : 'stands alone' }
  const why = tile === null ? null : mine.hand.find((h) => h.at === tile)?.why
  const col = 'flex flex-1 flex-col gap-2'
  if (!myTurn) return <div className={col}>{books}{map}<p className="text-center text-sm text-(--soft)">Your tiles: {mine.hand.map((h) => tileName(h.at)).join(', ') || 'none'}</p><div className="mt-auto grid min-h-20 content-center"><Waiting>{b.phase === 'done' ? 'Look at the TV.' : \`\${findPlayer(players, b.active!).name} \${b.phase === 'stock' ? 'is deciding about old stock' : b.phase === 'buy' ? 'may buy stock' : 'is at work'}.\`}</Waiting></div></div>
  if (b.phase === 'tile') {
    const none = legal[0]?.type
    return (
      <div className={col}>
        {books}{map}
        <div className="grid grid-cols-2 gap-1.5">{mine.hand.map((h) => <button key={h.at} type="button" {...(h.why ? {} : { 'data-choice': '' })} disabled={!!h.why} aria-pressed={tile === h.at} onClick={() => setTile(h.at)} className="flex min-h-10 items-center gap-2 rounded-lg px-2 py-0.5 text-left leading-tight disabled:opacity-60" style={{ background: 'var(--row)', boxShadow: tile === h.at ? '0 0 0 3px #fff' : undefined }}><b className="shrink-0 text-lg">{tileName(h.at)}</b><span className="text-xs">{h.why ? 'not possible' : does(h.at)}</span></button>)}</div>
        <div className="mt-auto">{none === 'redraw' ? <button data-move className="btn btn-main w-full !whitespace-normal py-3 leading-tight" disabled={busy} onClick={() => act({ type: 'redraw' })}>No tile fits: show them and draw 6 new ones</button>
          : none === 'skip' ? <button data-move className="btn btn-main w-full py-3" disabled={busy} onClick={() => act({ type: 'skip' })}>No tile to play: go on</button>
            : <button data-move className="btn btn-main w-full !whitespace-normal py-3 leading-tight" disabled={tile === null || !!why || busy} onClick={() => tile !== null && act({ type: 'tile', at: tile })}>{tile === null ? 'Tap a tile' : \`Play \${tileName(tile)}: \${does(tile)}\`}</button>}</div>
      </div>
    )
  }
  if (b.phase === 'found' || b.phase === 'survivor' || b.phase === 'next') return (
    <div className={col}>
      {books}
      <p className="text-center text-lg font-bold leading-tight" role="status">{b.phase === 'found' ? 'Which chain do you open?' : b.phase === 'survivor' ? 'They are equal. Which chain stays?' : 'Which chain is taken over first?'}{b.phase === 'found' && <span className="block text-sm font-normal text-(--soft)">You get one stock for free</span>}</p>
      <div className="my-auto grid gap-1.5">{legal.map((a) => a.type === 'chain' && <button key={a.chain} type="button" data-choice aria-pressed={chain === a.chain} onClick={() => setChain(a.chain)} className="flex min-h-11 items-center gap-2.5 rounded-xl px-2.5 py-0.5 text-left" style={{ background: 'var(--row)', boxShadow: chain === a.chain ? '0 0 0 3px #fff' : undefined }}><Tag chain={a.chain} /><b className="flex-1 text-lg">{chainName(a.chain)}</b><span className="text-sm text-(--soft)">{b.sizes[a.chain] ? plural(b.sizes[a.chain]!, 'hotel') : ['cheap', 'middle', 'dear'][CHAINS[a.chain]!.tier]}{mine.stocks[a.chain] ? \`, you have \${mine.stocks[a.chain]}\` : ''}</span></button>)}</div>
      <button data-move className="btn btn-main w-full py-3 text-lg" disabled={chain === null || busy} onClick={() => chain !== null && act({ type: 'chain', chain })}>{chain === null ? 'Tap a chain' : \`\${b.phase === 'found' ? 'Open' : b.phase === 'survivor' ? 'Keep' : 'Take over'} \${chainName(chain)}\`}</button>
    </div>
  )
  if (b.phase === 'stock' && b.merger) {
    const m = b.merger
    const [gone, big] = [m.now!, m.survivor!]
    const have = mine.stocks[gone]!
    const most = Math.max(...legal.map((a) => (a.type === 'stock' ? a.trade : 0)))
    const price = priceOf(gone, m.size)
    const hold = have - sell - trade
    return (
      <div className={col}>
        {books}
        <p className="flex items-center justify-center gap-2 text-center text-lg font-bold leading-tight" role="status"><Tag chain={big} />takes over<Tag chain={gone} /></p>
        <p className="text-center text-sm text-(--soft)">You have {plural(have, \`\${chainName(gone)} stock\`)}. What do you do with {have === 1 ? 'it' : 'them'}?</p>
        <div className="my-auto grid gap-2.5">
          {([['Sell', \`\${money(price)} each\`, sell, () => setSell(sell - 1), hold > 0 ? () => setSell(sell + 1) : null], ['Trade', \`2 for 1 \${chainName(big)}\`, trade, () => setTrade(trade - 2), hold > 1 && trade + 2 <= most ? () => setTrade(trade + 2) : null]] as const).map(([t, sub, n, less, more]) => <div key={t} className="flex items-center gap-2 rounded-xl px-3 py-2" style={{ background: 'var(--row)' }}><span className="flex-1 leading-tight"><b className="block text-lg">{t}</b><span className="text-sm text-(--soft)">{sub}</span></span><Step n={n} label={t} less={n ? less : null} more={more} /></div>)}
          <div className="flex items-center gap-2 rounded-xl px-3 py-2" style={{ background: 'var(--row)' }}><span className="flex-1 leading-tight"><b className="block text-lg">Hold</b><span className="text-sm text-(--soft)">in case it opens again</span></span><b className="w-10 text-center text-xl">{hold}</b></div>
        </div>
        <button data-move className="btn btn-main w-full !whitespace-normal py-3 leading-tight" disabled={busy} onClick={() => act({ type: 'stock', sell, trade })}>{[sell && \`Sell \${sell} for \${money(sell * price)}\`, trade && \`trade \${trade} for \${trade / 2}\`, hold && \`hold \${hold}\`].filter(Boolean).join(', ').replace(/^./, (x) => x.toUpperCase())}</button>
      </div>
    )
  }
  const cost = cart.reduce((n, c) => n + b.prices[c]!, 0)
  const open = CHAINS.flatMap((_, c) => (b.sizes[c] ? [c] : []))
  const sorted = [...cart].sort((x, y) => x - y)
  const fits = (c: number) => cart.length < 3 && legal.some((a) => a.type === 'buy' && a.chains.join() === [...cart, c].sort((x, y) => x - y).join())
  return (
    <div className={col}>
      {books}
      <p className="text-center text-lg font-bold leading-tight" role="status">{open.length ? 'Buy up to three stocks' : 'No chains yet, so no stock to buy'}{b.declared && <span className="block text-sm text-(--color-gold)">You have declared the end</span>}</p>
      <div className="my-auto grid gap-1">{open.map((c) => { const n = cart.filter((x) => x === c).length; return <div key={c} className="flex items-center gap-2 rounded-xl px-2 py-1" style={{ background: 'var(--row)' }}><Tag chain={c} className="h-8 w-8 shrink-0" /><span className="min-w-0 flex-1 leading-tight"><b className="block">{money(b.prices[c]!)}</b><span className="block truncate text-xs text-(--soft)">{chainName(c)}, {b.sizes[c]}{b.bank && b.bank[c]! < 6 ? \`, \${b.bank[c]} left\` : ''}</span></span><Step n={n} label={chainName(c)} less={n ? () => setCart(cart.filter((_, i) => i !== cart.indexOf(c))) : null} more={fits(c) ? () => setCart([...cart, c]) : null} /></div> })}</div>
      <div className="grid gap-1.5">
        {legal.some((a) => a.type === 'end') && <button data-move className="btn btn-line w-full !min-h-0 py-2 text-sm" disabled={busy} onClick={() => act({ type: 'end' })}>Declare the end of the game</button>}
        <button data-move className="btn btn-main w-full py-3 text-lg" disabled={busy} onClick={() => act({ type: 'buy', chains: sorted })}>{cart.length ? \`Buy \${cart.length} for \${money(cost)}\` : 'Buy nothing, end turn'}</button>
      </div>
    </div>
  )
}
`;export{e as default};