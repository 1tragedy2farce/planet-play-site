var e=`import { useState } from 'react'
import { plural } from '../../../shared/game'
import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { cardName, line, POINTS, type Action, type Card, type Private, type Public } from './engine'
import { CARS, CITIES, ROUTES, TICKETS } from './network'
import { CarCard, Network, PAINT, Sign, track } from './pieces'

type Props = ControllerProps<Public, Private, Action>
type Claim = Extract<Action, { type: 'claim' }>
const ALL: Card[] = [...CARS, 'loco']
export function Controller(p: Props) { return <Turn key={\`\${p.board.turns}-\${p.board.phase}-\${p.mine.offer ? 1 : 0}\`} {...p} /> }
/** Tap the map to choose a route you can pay for, or a card to draw it. */
function Turn({ board: b, mine, legal, me, players, myTurn, busy, act }: Props) {
  const [route, setRoute] = useState<number | null>(null)
  const [near, setNear] = useState<{ x: number; y: number } | null>(null)
  const [keep, setKeep] = useState<number[]>([])
  const who = (id: string) => findPlayer(players, id)
  const claims = legal.filter((a): a is Claim => a.type === 'claim'), open = [...new Set(claims.map((a) => a.route))]
  const offer = mine.offer, over = !!b.end, turn = myTurn && !offer && !over
  const held = mine.tickets, shown = offer ? offer.tickets.map((id) => ({ id, done: false })) : held
  const rings = new Set(shown.filter((t) => !t.done && (!offer || !keep.length || keep.includes(t.id))).flatMap((t) => [TICKETS[t.id]!.a, TICKETS[t.id]!.b]))
  const ways = route === null ? [] : claims.filter((a) => a.route === route)
  // The cheapest way to use Locomotives comes first for every colour.
  const best = ways.filter((a, i) => ways.findIndex((o) => o.track === a.track && o.colour === a.colour) === i), rest = ways.filter((a) => !best.includes(a)), pays = [...best, ...rest].slice(0, 6)
  const choose = (i: number | null) => { setRoute(i); setNear(i === null ? null : track(i, 0)) }
  const step = (d: number) => choose(open[((route === null ? (d > 0 ? -1 : 0) : open.indexOf(route)) + d + open.length) % open.length]!)
  const tap = (e: { currentTarget: HTMLElement; clientX: number; clientY: number; detail: number }) => {
    if (!open.length) return
    if (!e.detail) return step(1)
    const r = e.currentTarget.getBoundingClientRect(), x = box[0] + ((e.clientX - r.left) / r.width) * box[2], y = box[1] + ((e.clientY - r.top) / r.height) * box[3]
    choose(open.map((i) => ({ i, d: Math.hypot(track(i, 0).x - x, track(i, 0).y - y) })).reduce((a, c) => (c.d < a.d ? c : a)).i)
  }
  const Z = 0.52, box = near ? [Math.min(Math.max(near.x - 545 * Z, -10), 1080 - 1090 * Z), Math.min(Math.max(near.y - 440 * Z, -24), 866 - 880 * Z), 1090 * Z, 880 * Z] as const : [-10, -24, 1090, 890] as const
  const payment = (a: Claim) => { const n = ROUTES[a.route]!.length - a.locos; return [n && a.colour ? \`\${n} \${a.colour}\` : '', a.locos ? plural(a.locos, 'Loco') : ''].filter(Boolean).join(' + ') }
  const draw = (from: 'deck' | number) => legal.find((a) => a.type === 'draw' && a.from === from), pass = legal.find((a) => a.type === 'pass')
  const line1 = over ? 'Everything is counted' : offer ? \`Keep at least \${offer.keep === 1 ? 'one ticket' : 'two tickets'}\` : !turn ? (b.phase === 'start' ? 'Your tickets are secret' : \`\${who(b.turn).name} is on\`) : b.phase === 'second' ? 'Take your second card' : route !== null ? \`\${line(route)}: \${ROUTES[route]!.length} long, \${plural(POINTS[ROUTES[route]!.length]!, 'point')}\` : open.length ? 'Draw cards, or tap a route on the map' : 'Draw cards. No route to claim yet'
  return (
    <div className="flex flex-1 flex-col gap-2">
      <p className="flex min-h-9 items-center justify-center text-center text-[15px] font-bold leading-tight" role="status">{line1}</p>
      <div className="relative mx-auto w-full overflow-hidden rounded-xl border-2 border-(--edge)" style={{ aspectRatio: '1090 / 880', maxWidth: 'min(100%, 45dvh)' }}>
        <svg viewBox={box.join(' ')} className="absolute inset-0 h-full w-full"><Network owner={b.owner} who={who} pick={route} can={turn && open.length && b.phase === 'turn' ? new Set(open) : null} rings={rings} names={!!near} dot={near ? 11 : 15} fresh={null} /></svg>
        {turn && open.length > 0 && <button type="button" data-choice aria-label={route === null ? \`Choose a route: \${open.length} you can claim\` : \`Route \${line(route)}. Tap elsewhere to change\`} onClick={tap} className="absolute inset-0" />}
        {near && <button type="button" onClick={() => choose(null)} className="absolute right-1 top-1 rounded-lg bg-(--ink) px-2 py-1 text-xs font-bold">Whole map</button>}
      </div>
      {offer ? null : <div className="grid grid-cols-9 gap-0.5" role="group" aria-label="Your cards">{ALL.map((c) => { const n = mine.hand.filter((x) => x === c).length; return <div key={c} aria-label={\`\${n} \${cardName(c)}\`} className={\`flex flex-col items-center rounded-md bg-(--row) pt-0.5 \${n ? '' : 'opacity-35'}\`}><svg viewBox="-13 -13 26 26" className="w-[78%]">{c === 'loco' ? CARS.map((p, i) => <path key={p} d="M0 0 L12.500 0 A12.500 12.500 0 0 1 8.840 8.840Z" fill={PAINT[p]} transform={\`rotate(\${i * 45})\`} />) : <><rect x="-13" y="-13" width="26" height="26" rx="5" fill={PAINT[c]} /><Sign c={c} r={8} /></>}</svg><b className="text-sm leading-5">{n}</b></div> })}</div>}
      {shown.length > 0 && !over && <div className={offer ? 'grid gap-1.5' : 'flex min-h-6 gap-1 overflow-x-auto'}>{shown.map((t) => { const k = TICKETS[t.id]!, text = \`\${CITIES[k.a]!.name} – \${CITIES[k.b]!.name}\`, on = keep.includes(t.id); return offer
        ? <button key={t.id} type="button" data-choice aria-pressed={on} onClick={() => setKeep(on ? keep.filter((x) => x !== t.id) : [...keep, t.id])} className={\`btn \${on ? 'btn-soft !border-(--color-gold)' : 'btn-line'} min-w-0 !justify-between !px-3 py-2 text-[15px]\`}><span className="truncate">{text}</span><b className="text-(--color-gold)">{k.points}</b></button>
        : <span key={t.id} className={\`shrink-0 rounded-md bg-(--row) px-2 py-0.5 text-xs font-semibold \${t.done ? 'text-(--color-haze) line-through decoration-2' : 'text-(--soft)'}\`} aria-label={\`\${text}, \${k.points} points, \${t.done ? 'joined' : 'not joined yet'}\`}>{text} <b className="text-(--color-gold)">{k.points}</b></span> })}</div>}
      <div className="mt-auto grid gap-2">
        {offer ? <button data-move className="btn btn-main w-full py-3" disabled={busy || keep.length < offer.keep} onClick={() => act({ type: 'keep', tickets: offer.tickets.filter((t) => keep.includes(t)) })}>{keep.length < offer.keep ? \`Choose at least \${offer.keep}\` : \`Keep \${plural(keep.length, 'ticket')}\`}</button>
          : over ? <Waiting>Look at the TV.</Waiting>
            : !turn ? <Waiting>{b.phase === 'start' ? \`Waiting for \${b.choosing.map((id) => who(id).name).join(', ')}.\` : b.finals !== null ? \`Final turns. You have \${plural(b.trains[me.id]!, 'train')} left.\` : \`You have \${plural(b.trains[me.id]!, 'train')} left.\`}</Waiting>
              : route !== null ? <>
                <div className="grid grid-cols-2 gap-1.5">{pays.map((a, i) => <button key={\`\${a.track}-\${a.colour}-\${a.locos}\`} data-move className={\`btn \${i ? 'btn-soft' : 'btn-main'} min-w-0 !px-1.5 \${pays.length > 4 ? 'py-1' : 'py-2'} text-sm \${i === pays.length - 1 && !(i % 2) ? 'col-span-2' : ''}\`} disabled={busy} onClick={() => act(a)}>Pay {payment(a)}</button>)}</div>
                <div className="grid grid-cols-2 gap-1.5"><button type="button" data-choice className="btn btn-line py-1.5 text-sm" onClick={() => step(1)}>Next route</button><button type="button" data-choice className="btn btn-line py-1.5 text-sm" onClick={() => choose(null)}>Draw instead</button></div>
              </> : pass ? <button data-move className="btn btn-main w-full py-3" disabled={busy} onClick={() => act(pass)}>Nothing to do. Pass</button> : <>
                <div className="grid grid-cols-3 gap-1.5">{[...b.open.map((c, i) => ({ c: c as Card | null, from: i as number | 'deck' })), ...(b.deck ? [{ c: null, from: 'deck' as const }] : [])].map(({ c, from }) => { const a = draw(from); return <button key={from} data-move aria-label={c ? \`Take the \${cardName(c)}\` : 'Draw from the deck'} disabled={busy || !a} onClick={() => a && act(a)} className="flex justify-center rounded-lg border-2 border-(--color-gold) bg-(--row) p-0.5 disabled:border-transparent disabled:opacity-40"><svg viewBox="-68 -44 136 88" className="h-10 w-full"><CarCard c={c} /></svg></button> })}</div>
                {b.phase === 'turn' && legal.some((a) => a.type === 'tickets') && <button data-move className="btn btn-line w-full py-1.5 text-sm" disabled={busy} onClick={() => act({ type: 'tickets' })}>Draw Destination Tickets instead</button>}
              </>}
      </div>
    </div>
  )
}
`;export{e as default};