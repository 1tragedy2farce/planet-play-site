var e=`import { useState, type ReactNode } from 'react'
import { plural } from '../../../shared/game'
import { Spots, Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { workersFor, type Action, type Private, type Public } from './engine'
import { dieAt, ESTATES, GOODS, kindOf, tileName, tileText, type Tile } from './land'
import { CLARET, CREAM, Estate, Hex, HEX, INK, Silver, spot, Star, Ware, Worker } from './pieces'

type Props = ControllerProps<Public, Private, Action>
type Of<T extends Action['type']> = Extract<Action, { type: T }>
type Tab = 'take' | 'place' | 'sell' | 'buy'
const Cube = ({ n, used }: { n: number; used?: boolean }) => <svg viewBox="-52 -52 104 104" className={\`w-9 \${used ? 'opacity-30' : ''}\`}><rect x="-48" y="-48" width="96" height="96" rx="20" fill={CREAM} stroke={INK} strokeWidth="4" /><Spots face={n} fill={CLARET} /></svg>
const Small = ({ tile, className = 'w-12' }: { tile: Tile; className?: string }) => <svg viewBox="-28 -32 56 64" className={className}><Hex tile={tile} /></svg>
export function Controller(p: Props) { const b = p.board; return <Turn key={\`\${b.n}-\${b.phase}-\${b.farms[p.me.id]?.estate}\`} {...p} /> }

function Turn({ board: b, legal, me, players, myTurn, busy, act }: Props) {
  const f = b.farms[me.id]!
  const of = <T extends Action['type']>(type: T) => legal.filter((a): a is Of<T> => a.type === type)
  const dice = b.dice[me.id] ?? []
  const open = [0, 1].filter((d) => dice[d] && !dice[d]!.used && (d === 0 || dice[0]!.used || dice[0]!.value !== dice[1]!.value))
  const todo = myTurn ? b.todo : null
  const free = todo !== null
  const [chosen, setDie] = useState<number | null>(null)
  const die = free ? 2 : chosen !== null && open.includes(chosen) ? chosen : (open[0] ?? null)
  const takes = of('take').filter((a) => a.die === die), places = of('place').filter((a) => a.die === die), sells = of('sell').filter((a) => a.die === die), buys = of('buy'), fetches = of('fetch')
  const [wanted, setTab] = useState<Tab | null>(null)
  const tabs = ([['take', takes.length], ['place', places.length], ['sell', sells.length], ['buy', buys.length]] as [Tab, number][]).filter(([, n]) => n > 0).map(([t]) => t)
  const tab = wanted && tabs.includes(wanted) ? wanted : (tabs[0] ?? null)
  const [pick, setPick] = useState<{ depot: number | null; tile: Tile } | null>(null)
  const [held, setHeld] = useState<Tile | null>(null)
  const go = (a: Action) => act(a)
  const cost = (to: number, use: Parameters<typeof workersFor>[3]) => (die === null || die === 2 ? 0 : workersFor(f, dice[die]!.value, to, use))
  const pay = (n: number) => (n ? \` (\${plural(n, 'worker')})\` : '')
  const Main = ({ a, children, soft }: { a: Action | undefined; children: ReactNode; soft?: boolean }) => <button data-move className={\`btn \${soft ? 'btn-soft' : 'btn-main'} w-full !whitespace-normal !px-2 \${soft ? 'py-1.5 text-sm' : 'py-2.5 text-base'} leading-tight\`} disabled={busy || !a} onClick={() => a && go(a)}>{children}</button>
  const line = (text: ReactNode) => <p className="flex min-h-9 items-center justify-center text-center text-[15px] font-bold leading-tight" role="status">{text}</p>

  const purse = (
    <div className="flex items-center justify-between gap-1 rounded-lg bg-(--row) px-2 py-1 text-[15px] font-bold" aria-label="What you have">
      {([[<Star key="i" />, f.points, 'points'], [<Worker key="i" />, f.workers, 'workers'], [<Silver key="i" />, f.silver, 'Silverlings']] as [ReactNode, number, string][]).map(([i, n, t]) => <span key={t} className="flex items-center gap-1" aria-label={\`\${n} \${t}\`}><svg viewBox="-17 -18 34 34" className="w-6">{i}</svg>{n}</span>)}
      <span className="flex gap-0.5">{f.goods.map((k, g) => k > 0 && <svg key={g} viewBox="-24 -24 48 48" className="w-7"><Ware good={g} n={k} /></svg>)}</span>
    </div>
  )
  /** Your land, with places to tap when a stored tile is chosen. */
  const s = 22
  const landView = (tile: Tile | null) => {
    const spaces = places.filter((a) => a.tile === tile)
    return (
      <div className="relative mx-auto w-full" style={{ aspectRatio: '274 / 248', maxWidth: 'min(100%, 39dvh)' }}>
        <svg viewBox="-137 -124 274 248" className="absolute inset-0 h-full w-full"><Estate estate={f.estate} land={f.land} s={s} />{spaces.map((a) => { const [x, y] = spot(a.at, s); return <polygon key={a.at} points={HEX(s)} transform={\`translate(\${x} \${y})\`} fill="none" stroke="#fff" strokeWidth="4" className="glow" /> })}</svg>
        {spaces.map((a) => { const [x, y] = spot(a.at, s), w = cost(dieAt(f.estate, a.at), kindOf(a.tile)); return <button key={a.at} data-move disabled={busy} onClick={() => go(a)} aria-label={\`Add \${tileName(a.tile)} on a \${dieAt(f.estate, a.at)}\${pay(w)}\`} className="absolute rounded-full" style={{ left: \`\${((x + 137 - 19) / 274) * 100}%\`, top: \`\${((y + 124 - 21) / 248) * 100}%\`, width: \`\${(38 / 274) * 100}%\`, height: \`\${(42 / 248) * 100}%\` }}>{w > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-(--ink) px-0.5 text-[11px] font-bold">-{w}</span>}</button> })}
      </div>
    )
  }
  /** The chosen tile with its effect, and what to throw away when the storage is full. */
  const choose = (list: (Of<'take'> | Of<'buy'> | Of<'fetch'>)[], verb: string) => {
    if (!pick) return null
    const same = list.filter((a) => a.tile === pick.tile && a.depot === pick.depot)
    const extra = verb === 'Buy' ? ' for 2 Silverlings' : verb === 'Take' ? pay(cost((pick.depot ?? 0) + 1, 'take')) : ''
    return <div className="grid gap-1.5"><div className="flex items-center gap-2 rounded-xl bg-(--row) p-1.5"><Small tile={pick.tile} className="w-10 shrink-0" /><p className="min-w-0 text-sm leading-tight"><b className="text-(--color-gold)">{tileName(pick.tile)}</b>: {tileText(pick.tile)}.</p></div>
      {same.length === 1 && !same[0]!.drop ? <Main a={same[0]}>{verb} it{extra}</Main> : <><p className="text-center text-[13px] leading-tight">Storage full. {verb} it{extra}, throw away:</p><div className="grid grid-flow-col gap-1.5" style={{ gridAutoColumns: 'minmax(0, 1fr)' }}>{same.map((a) => <button key={a.drop} data-move className="btn btn-main min-w-0 flex-col !gap-0 !rounded-xl !px-1 py-1 text-xs leading-tight" disabled={busy} onClick={() => go(a)}><Small tile={a.drop!} className="w-8" />{tileName(a.drop!)}</button>)}</div></>}</div>
  }
  const shelf = (list: (Of<'take'> | Of<'buy'> | Of<'fetch'>)[]) => {
    const depots = [...new Set(list.map((a) => a.depot))]
    return <div className={\`grid gap-1 overflow-y-auto \${pick ? 'max-h-[22dvh]' : 'max-h-[42dvh]'}\`}>{depots.map((d) => { const w = d === null || list[0]!.type !== 'take' ? 0 : cost(d + 1, 'take'); return <div key={d ?? 'black'} className="flex items-center gap-1 rounded-xl bg-(--row) px-1.5 py-1">{d === null ? <span className="w-9 shrink-0 text-center text-[11px] font-bold leading-tight">black depot</span> : <span className="relative shrink-0"><Cube n={d + 1} />{w > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-(--main) px-0.5 text-[11px] font-bold text-(--main-ink)">-{w}</span>}</span>}<div className="flex min-w-0 flex-1 flex-wrap gap-0.5">{[...new Set(list.filter((a) => a.depot === d).map((a) => a.tile))].map((t) => <button key={t} type="button" data-choice aria-label={tileName(t)} aria-pressed={pick?.tile === t && pick.depot === d} onClick={() => setPick({ depot: d, tile: t })} className={\`rounded-xl border-2 p-0.5 \${pick?.tile === t && pick.depot === d ? 'border-(--color-gold) bg-white/10' : 'border-transparent'}\`}><Small tile={t} className="w-10" /></button>)}</div></div> })}</div>
  }

  if (b.phase === 'done') return <div className="flex flex-1 flex-col gap-2">{purse}{landView(null)}<Waiting>Look at the TV.</Waiting></div>
  if (b.phase === 'estate') {
    const list = of('estate'), estates = [...new Set(list.map((a) => a.estate))]
    if (!myTurn) return <div className="flex flex-1 flex-col gap-2">{landView(null)}<Waiting>The others are choosing.</Waiting></div>
    const e = held !== null && estates.includes(Number(held)) ? Number(held) : estates[0]!
    return <div className="flex flex-1 flex-col gap-2">{line('Choose an estate, then a space for your first castle')}<div className="grid grid-cols-2 gap-1.5">{estates.map((x) => <button key={x} type="button" data-choice aria-pressed={x === e} onClick={() => setHeld(\`\${x}\`)} className={\`rounded-xl border-2 py-2 font-bold \${x === e ? 'border-(--color-gold) bg-(--row)' : 'border-transparent bg-(--quiet)'}\`}>Estate {x + 1}</button>)}</div>
      <div className="relative mx-auto w-full" style={{ aspectRatio: '274 / 248' }}><svg viewBox="-137 -124 274 248" className="absolute inset-0 h-full w-full"><Estate estate={e} land={ESTATES[e]!.land.split('').map(() => null)} s={s} /></svg>{list.filter((a) => a.estate === e).map((a) => { const [x, y] = spot(a.at, s); return <button key={a.at} data-move disabled={busy} aria-label={\`Castle on the \${dieAt(e, a.at)}\`} onClick={() => go(a)} className="glow absolute rounded-full border-[3px] border-white" style={{ left: \`\${((x + 137 - 19) / 274) * 100}%\`, top: \`\${((y + 124 - 20) / 248) * 100}%\`, width: \`\${(38 / 274) * 100}%\`, height: \`\${(40 / 248) * 100}%\` }} /> })}</div><p className="text-center text-sm text-(--soft)">Tap one of the four dark green spaces.</p></div>
  }
  if (!myTurn) {
    const turn = b.turn === me.id ? '' : \`\${findPlayer(players, b.turn).name} is on.\`
    return <div className="flex flex-1 flex-col gap-2">{purse}<div className="flex items-center justify-center gap-2">{dice.map((d, i) => <Cube key={i} n={d.value} used={d.used} />)}{f.store.map((t, i) => <Small key={i} tile={t} className="w-10" />)}</div>{landView(null)}<Waiting>{turn} {b.row.indexOf(me.id) > b.row.indexOf(b.turn) ? 'These are your dice for this round.' : 'You are done for this round.'}</Waiting></div>
  }
  const skip = of('skip')[0]
  if (todo && todo.do !== 'castle') {
    const goods = of('goods')
    return (
      <div className="flex flex-1 flex-col gap-2">{purse}
        {line(todo.do === 'ship' ? 'Your ship: from which depot do you take the goods?' : todo.do === 'sell' ? 'Warehouse: sell one type of goods' : todo.do === 'place' ? 'City Hall: add another tile, on any number' : 'Take one more tile, without a die')}
        {todo.do === 'fetch' && shelf(fetches)}
        {todo.do === 'ship' && <div className="grid max-h-[56dvh] gap-1.5 overflow-y-auto">{goods.map((a, i) => <button key={i} data-move disabled={busy} onClick={() => go(a)} aria-label={\`Depot \${a.depot + 1}\${a.second !== null ? \` and \${a.second + 1}\` : ''}: \${a.keep.map((g) => GOODS[g]).join(', ')}\`} className="btn btn-soft w-full !justify-start gap-2 !px-2 py-1.5"><Cube n={a.depot + 1} />{a.second !== null && <Cube n={a.second + 1} />}<span className="flex flex-wrap gap-0.5">{a.keep.map((g) => { const k = b.depots[a.depot]!.goods[g]! + (a.second === null ? 0 : b.depots[a.second]!.goods[g]!); return k > 0 && <svg key={g} viewBox="-24 -24 48 48" className="w-8"><Ware good={g} n={k} /></svg> })}</span></button>)}</div>}
        {todo.do === 'sell' && <div className="grid gap-1.5">{sells.map((a) => <button key={a.good} data-move disabled={busy} onClick={() => go(a)} className="btn btn-main w-full gap-2 py-2"><svg viewBox="-24 -24 48 48" className="w-8"><Ware good={a.good} /></svg>Sell {f.goods[a.good]} {GOODS[a.good]}</button>)}</div>}
        {todo.do === 'place' && <>{landView(held ?? places[0]?.tile ?? null)}<div className="flex justify-center gap-1">{[...new Set(places.map((a) => a.tile))].map((t) => <button key={t} type="button" data-choice aria-label={tileName(t)} aria-pressed={(held ?? places[0]?.tile) === t} onClick={() => setHeld(t)} className={\`rounded-xl border-2 p-0.5 \${(held ?? places[0]?.tile) === t ? 'border-(--color-gold)' : 'border-transparent'}\`}><Small tile={t} className="w-11" /></button>)}</div></>}
        <div className="mt-auto grid gap-1.5">{todo.do === 'fetch' && choose(fetches, 'Fetch')}{skip && <button data-move className="btn btn-line w-full py-2 text-sm" disabled={busy} onClick={() => go(skip)}>No, go on</button>}</div>
      </div>
    )
  }
  const workers = of('workers').find((a) => a.die === die), end = of('end')[0]
  const tile = held && places.some((a) => a.tile === held) ? held : (places[0]?.tile ?? null)
  const NAME: Record<Tab, string> = { take: 'Take', place: 'Add', sell: 'Sell', buy: 'Buy' }
  return (
    <div className="flex flex-1 flex-col gap-2">{purse}
      <div className="flex items-center justify-center gap-2">
        {free ? line('Castle: one more action, with any number') : dice.map((d, i) => <button key={i} type="button" aria-label={\`Die \${d.value}\${d.used ? ', used' : ''}\`} aria-pressed={die === i} disabled={!open.includes(i)} onClick={() => { setDie(i); setPick(null) }} className={\`rounded-xl border-[3px] p-0.5 \${die === i ? 'border-(--color-gold)' : 'border-transparent'}\`}><Cube n={d.value} used={d.used} /></button>)}
        {!free && <span className="flex gap-0.5 border-l border-white/20 pl-2" aria-label="Your storage">{f.store.map((t, i) => <Small key={i} tile={t} className="w-9" />)}{f.store.length === 0 && <span className="text-xs text-(--soft)">storage empty</span>}</span>}
      </div>
      {tabs.length > 0 && <div className="grid auto-cols-fr grid-flow-col gap-1">{tabs.map((t) => <button key={t} type="button" aria-pressed={tab === t} onClick={() => { setTab(t); setPick(null) }} className={\`rounded-lg py-1.5 text-sm font-bold \${tab === t ? 'bg-(--color-gold) text-(--ink)' : 'bg-(--row)'}\`}>{NAME[t]}</button>)}</div>}
      {tab === 'take' && shelf(takes)}{tab === 'buy' && shelf(buys)}
      {tab === 'place' && <>{landView(tile)}<div className="flex justify-center gap-1">{[...new Set(places.map((a) => a.tile))].map((t) => <button key={t} type="button" data-choice aria-label={tileName(t)} aria-pressed={tile === t} onClick={() => setHeld(t)} className={\`rounded-xl border-2 p-0.5 \${tile === t ? 'border-(--color-gold)' : 'border-transparent'}\`}><Small tile={t} className="w-10" /></button>)}</div>{tile && <p className="text-center text-xs leading-tight text-(--soft)"><b>{tileName(tile)}</b>: {tileText(tile)}. Tap a space.</p>}</>}
      {tab === 'sell' && <div className="grid gap-1.5">{sells.map((a) => <button key={a.good} data-move disabled={busy} onClick={() => go(a)} className="btn btn-soft w-full gap-2 py-2"><svg viewBox="-24 -24 48 48" className="w-8"><Ware good={a.good} /></svg>Sell {f.goods[a.good]} {GOODS[a.good]}{pay(cost(a.good + 1, 'sell'))}</button>)}</div>}
      <div className="mt-auto grid gap-1.5">
        {tab === 'take' && choose(takes, 'Take')}{tab === 'buy' && choose(buys, 'Buy')}
        {workers && <Main a={workers} soft={Boolean(pick)}>Take {f.land.includes('y14') ? 4 : 2} workers{f.land.includes('y13') ? ' and 1 Silverling' : ''}</Main>}
        {end && <Main a={end} soft={Boolean(pick)}>End my turn</Main>}
      </div>
    </div>
  )
}
`;export{e as default};