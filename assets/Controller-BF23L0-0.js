var e=`import { useState, type ReactNode } from 'react'
import { plural } from '../../../shared/game'
import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { citiesOf, type Action, type Private, type Public } from './engine'
import { CITIES } from './map'
import { areaName, FUEL_NAME, PlantCard, Token } from './pieces'
import { bestRun, capacity, FUELS, payFor, plantOf, priceOf, room, type Run } from './plants'

type Props = ControllerProps<Public, Private, Action>
export function Controller(p: Props) { const b = p.board, a = b.auction; return <Turn key={\`\${b.round}-\${b.phase}-\${b.turn}-\${a?.plant ?? ''}-\${a?.high?.amount ?? ''}-\${citiesOf(b, p.me.id)}-\${b.areas.length}\`} {...p} /> }
const Plant = ({ no, className = 'w-full' }: { no: number; className?: string }) => <svg viewBox="-63 -51 126 102" className={className}><PlantCard no={no} /></svg>

function Turn({ board: b, mine, legal, me, players, myTurn, busy, act }: Props) {
  const name = (id: string) => findPlayer(players, id).name
  const a = b.auction, money = b.money[me.id] ?? 0, plants = b.plants[me.id] ?? [], stock = b.stock[me.id]!, cities = citiesOf(b, me.id)
  const offers = [...new Set(legal.flatMap((x) => (x.type === 'offer' ? [x.plant] : [])))], builds = legal.flatMap((x) => (x.type === 'build' ? [x.city] : [])).sort((x, y) => mine.costs[x]! - mine.costs[y]!)
  const [pick, setPick] = useState<number | null>(null)
  const least = a ? (a.high?.amount ?? a.plant - 1) + 1 : pick ?? 0
  const [bid, setBid] = useState(0)
  const [on, setOn] = useState<number[]>(mine.run.plants)
  const [coal, setCoal] = useState<number | null>(null)
  const has = (t: Action['type']) => legal.some((x) => x.type === t)
  const line = (text: ReactNode) => <p className="flex min-h-9 items-center justify-center text-center text-[16px] font-bold leading-tight" role="status">{text}</p>
  const purse = <div className="flex items-center justify-around rounded-lg bg-(--row) px-3 py-1.5 text-center font-bold"><span><span className="text-(--color-gold)">{money}</span> Elektro</span><span>{plural(cities, 'city', 'cities')}</span><span>lights <span className="text-(--color-gold)">{Math.min(cities, capacity(mine.run.plants))}</span></span></div>
  const own = <div className="grid gap-1.5"><div className="grid grid-cols-4 gap-1.5" aria-label="Your power plants">{plants.map((no) => <Plant key={no} no={no} />)}{!plants.length && <p className="col-span-4 py-3 text-center text-sm text-(--soft)">You have no power plants yet.</p>}</div><div className="flex justify-center gap-4 text-lg font-bold" aria-label="Your resources">{FUELS.filter((f) => stock?.[f]).map((f) => <span key={f} className="flex items-center gap-1"><svg viewBox="-15 -15 30 30" className="w-7"><Token of={f} /></svg>{stock[f]}</span>)}</div></div>
  const wrap = (top: ReactNode, bottom?: ReactNode) => <div className="flex flex-1 flex-col gap-2">{purse}{top}{bottom && <div className="mt-auto grid gap-2">{bottom}</div>}</div>
  const main = (text: string, x: Action | null) => <button data-move={x ? true : undefined} className="btn btn-main w-full py-3 text-lg" disabled={busy || !x} onClick={() => x && act(x)}>{text}</button>
  const quiet = (text: string, x: Action) => <button data-move className="btn btn-line w-full py-2" disabled={busy} onClick={() => act(x)}>{text}</button>
  const choice = (key: number, chosen: boolean, label: string, go: () => void, inside: ReactNode) => <button key={key} type="button" data-choice aria-label={label} aria-pressed={chosen} onClick={go} className={\`min-w-0 rounded-xl border-2 p-1 \${chosen ? 'border-(--color-gold) bg-(--color-gold)/20' : 'border-transparent bg-(--row)'}\`}>{inside}</button>

  if (b.phase === 'done') return wrap(<>{own}<Waiting>Look at the board.</Waiting></>)
  if (!myTurn) return wrap(<>{line(b.active.length === 1 ? \`\${name(b.active[0]!)} is on\` : 'Waiting for the others')}{a && <div className="mx-auto w-36"><Plant no={a.plant} /><p className="text-center text-sm">{a.high?.id === me.id ? \`Your bid: \${a.high.amount}\` : \`\${name(a.high!.id)} bids \${a.high!.amount}\`}</p></div>}<p className="mt-auto text-center text-sm text-(--soft)">Your power plants</p>{own}</>)
  if (has('area')) return wrap(<>{line('Add an area to the map')}<div className="grid grid-cols-2 gap-2">{legal.flatMap((x) => (x.type === 'area' ? [choice(x.area, pick === x.area, areaName(x.area), () => setPick(x.area), <span className="block py-3 text-sm font-bold">{areaName(x.area)}</span>)] : []))}</div></>, main(pick === null ? 'Tap an area' : \`Play in \${areaName(pick)}\`, pick === null ? null : { type: 'area', area: pick }))
  if (b.phase === 'plants') {
    const amount = Math.min(money, Math.max(least, bid)), step = (k: number) => <button key={k} type="button" data-choice onClick={() => setBid(Math.max(least, Math.min(money, amount + k)))} disabled={k > 0 ? amount >= money : amount <= least} className="rounded-xl bg-(--quiet) py-2.5 font-bold disabled:opacity-40">{k > 0 ? \`+\${k}\` : \`−\${-k}\`}</button>
    const steps = <div className="grid grid-cols-4 gap-1.5">{[-1, 1, 5, 10].map(step)}</div>
    if (a) return wrap(<><div className="mx-auto w-40"><Plant no={a.plant} /></div>{line(<>{name(a.high!.id)} bids&nbsp;<span className="text-(--color-gold)">{a.high!.amount}</span></>)}{own}</>, has('bid') ? <>{steps}{main(\`Bid \${amount}\`, { type: 'bid', amount })}{quiet('Pass', { type: 'pass' })}</> : <>{line(\`You cannot bid \${least}.\`)}{main('Pass', { type: 'pass' })}</>)
    return wrap(<>{line(offers.length ? 'Which plant goes up for auction?' : 'You cannot pay for any of these plants.')}<div className={\`grid gap-1.5 \${offers.length > 4 ? 'grid-cols-3' : 'grid-cols-2'}\`}>{offers.map((no) => choice(no, pick === no, \`Power plant \${no}\`, () => { setPick(no); setBid(no) }, <Plant no={no} />))}</div>{pick !== null && steps}</>, <>{offers.length > 0 && main(pick === null ? 'Tap a power plant' : \`Bid \${amount} for plant \${pick}\`, pick === null ? null : { type: 'offer', plant: pick, amount })}{has('pass') && quiet('Buy no plant this round', { type: 'pass' })}</>)
  }
  if (b.phase === 'lose') return wrap(<>{line(\`You may only keep \${b.keep} plants. Which one goes?\`)}<div className="grid grid-cols-3 gap-1.5">{legal.flatMap((x) => (x.type === 'lose' ? [choice(x.plant, pick === x.plant, \`Power plant \${x.plant}\`, () => setPick(x.plant), <Plant no={x.plant} />)] : []))}</div></>, main(pick === null ? 'Tap a power plant' : \`Give up plant \${pick}\`, pick === null ? null : { type: 'lose', plant: pick }))
  if (b.phase === 'trim') return wrap(<>{line('There is no room for all your fuel. What goes back?')}{own}</>, <>{main('Put back 1 coal', { type: 'drop', fuel: 'coal' })}{main('Put back 1 oil', { type: 'drop', fuel: 'oil' })}</>)
  if (b.phase === 'fuel') {
    const space = room(plants), run = bestRun(plants, stock, 99), wind = plants.filter((no) => plantOf(no).burns === 'none')
    return wrap(
      <><ul className="grid gap-1.5">{FUELS.map((f) => {
        const max = space[f] + (f === 'coal' || f === 'oil' ? space.hybrid : 0), buy = legal.some((x) => x.type === 'buy' && x.fuel === f), back = legal.some((x) => x.type === 'back' && x.fuel === f)
        return <li key={f} className={\`flex items-center gap-2 rounded-xl bg-(--row) px-2 py-1 \${max ? '' : 'opacity-50'}\`}><svg viewBox="-15 -15 30 30" className="w-8 shrink-0"><Token of={f} /></svg><span className="min-w-0 flex-1 text-sm leading-tight"><b className="block">{FUEL_NAME[f]}</b><span className="text-(--soft)">{max ? \`\${stock[f]} of \${max}\` : 'not needed'}</span></span>
          <button data-move className="btn btn-line h-11 w-11 p-0 text-xl" aria-label={\`Put 1 \${FUEL_NAME[f]} back\`} disabled={busy || !back} onClick={() => act({ type: 'back', fuel: f })}>−</button>
          <button data-move className="btn btn-soft h-11 w-[5.5rem] px-1 text-sm" aria-label={\`Buy 1 \${FUEL_NAME[f]} for \${b.fuel[f] ? priceOf(f, b.fuel[f]) : 0}\`} disabled={busy || !buy} onClick={() => act({ type: 'buy', fuel: f })}>{b.fuel[f] ? \`Buy for \${priceOf(f, b.fuel[f])}\` : 'Sold out'}</button></li>
      })}</ul><div className="grid grid-cols-4 gap-1">{plants.map((no) => <span key={no} className={run.plants.includes(no) ? '' : 'opacity-40'}><Plant no={no} /></span>)}</div>
        <p className="text-center text-sm text-(--soft)">{plants.length === wind.length ? 'Your plants need no fuel.' : \`With this you can light \${plural(capacity(run.plants), 'city', 'cities')}.\`}</p></>,
      main('Done buying', { type: 'done' }))
  }
  if (b.phase === 'build') {
    const to = pick !== null && builds.includes(pick) ? pick : null
    return wrap(<>{line(builds.length ? \`Build a house? You light up to \${capacity(plants)}.\` : 'You cannot pay for any city now.')}<div className="grid max-h-[46dvh] grid-cols-2 gap-1.5 overflow-y-auto">{builds.map((c) => choice(c, to === c, \`\${CITIES[c]![0]} for \${mine.costs[c]}\`, () => setPick(c), <span className="flex items-center justify-between gap-1 px-1.5 py-1.5 text-sm font-bold"><span className="truncate">{CITIES[c]![0]}</span><span className="text-(--color-gold)">{mine.costs[c]}</span></span>))}</div></>,
      <>{builds.length > 0 && main(to === null ? 'Tap a city' : \`Build in \${CITIES[to]![0]} for \${mine.costs[to]}\`, to === null ? null : { type: 'build', city: to })}{builds.length ? quiet('Done building', { type: 'done' }) : main('Done building', { type: 'done' })}</>)
  }
  // Running the plants: the best way is chosen to begin with.
  const same = (r: Run) => r.plants.length === on.length && r.plants.every((no) => on.includes(no))
  const ways = legal.flatMap((x) => (x.type === 'power' && same(x) ? [x] : [])), best = same(mine.run) ? mine.run.coal : null
  const way = ways.find((w) => w.coal === (coal ?? best)) ?? ways[0] ?? null, lit = way ? Math.min(cities, capacity(way.plants)) : 0
  return wrap(
    <>{line('Which plants do you run?')}<div className="grid grid-cols-3 gap-1.5">{plants.map((no) => choice(no, on.includes(no), \`Power plant \${no}\`, () => { setOn(on.includes(no) ? on.filter((x) => x !== no) : [...on, no]); setCoal(null) }, <Plant no={no} />))}</div>
      {ways.length > 1 && way && <div className="flex items-center justify-center gap-1.5 text-sm"><span>Coal in hybrids</span>{ways.map((w) => <button key={w.coal} type="button" data-choice aria-pressed={w === way} onClick={() => setCoal(w.coal)} className={\`h-10 min-w-10 rounded-lg font-bold \${w === way ? 'bg-(--color-gold) text-[#231705]' : 'bg-(--row)'}\`}>{w.coal}</button>)}</div>}
      <p className="text-center text-sm text-(--soft)">{way ? \`Lights \${lit} of your \${plural(cities, 'city', 'cities')}.\` : 'You do not have the fuel for all of these.'}</p></>,
    main(way ? \`Earn \${payFor(lit)} Elektro\` : 'Not enough fuel', way))
}
`;export{e as default};