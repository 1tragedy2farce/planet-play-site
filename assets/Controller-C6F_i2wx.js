var e=`import { useState } from 'react'
import { plural } from '../../../shared/game'
import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { cardName, cardOf, EVENT, eventOf, HAND, ROLE, type Action, type EventCard, type Private, type Public } from './engine'
import { DISEASE, TOWNS } from './islands'
import { Cube, EventPicture, Isles, PAINT } from './pieces'

type Props = ControllerProps<Public, Private, Action>
type Menu = 'share' | 'cure' | 'build' | 'store'
export function Controller(p: Props) { const b = p.board; return <Turn key={\`\${b.last?.n ?? 0}-\${b.turns}-\${b.waiting}-\${b.phase}-\${b.actions}-\${b.toInfect}\`} {...p} /> }
/** Tap a town to see how to get there. What can be done where you are is always on the buttons below. */
function Turn({ board: b, mine, legal, me, players, myTurn, busy, act }: Props) {
  const [at, setAt] = useState<number | null>(null)
  const [event, setEvent] = useState<EventCard | null>(null)
  const [who, setWho] = useState(me.id)
  const [menu, setMenu] = useState<Menu | null>(null)
  const [wide, setWide] = useState(false)
  const name = (id: string) => (id === me.id ? 'me' : findPlayer(players, id).name), town = (t: number) => TOWNS[t]!.name
  const here = b.at[me.id]!, role = b.roles[me.id]!, over = !!b.end, hand = [...mine.hand].sort((x, y) => x - y), full = b.over7 === me.id
  const of = <T extends Action['type']>(type: T) => legal.filter((a): a is Extract<Action, { type: T }> => a.type === type)
  const goes = of('go'), flights = of('flight').filter((a) => a.who === who), grants = of('grant'), hardy = of('hardy')
  /** Where a tap leads to something, for the card or pawn chosen now. */
  const can = new Set(event === 'flight' ? flights.map((a) => a.to) : event === 'grant' ? grants.map((a) => a.to) : event === 'hardy' ? hardy.map((a) => a.town) : goes.filter((a) => !['charter', 'expert'].includes(a.by)).map((a) => a.to))
  const reach = new Set([...can, ...(event ? [] : goes.map((a) => a.to))])
  const how = (a: Extract<Action, { type: 'go' }>) => \`\${a.who === me.id ? '' : \`Send \${name(a.who)}: \`}\${a.by === 'drive' ? 'Drive/Ferry' : a.by === 'shuttle' ? 'Shuttle Flight' : a.by === 'join' ? 'Go to the pawn there' : a.by === 'direct' ? \`Direct Flight: discard \${town(a.card!)}\` : a.by === 'charter' ? \`Charter Flight: discard \${town(a.card!)}\` : \`Discard \${town(a.card!)}\`}\`
  const grantName = (a: { from: number | null }) => (a.from === null ? 'Build the station' : \`Move the station from \${town(a.from)}\`)
  const label = (a: Action): string => {
    switch (a.type) {
      case 'go': return how(a)
      case 'flight': return \`Fly \${name(a.who)} to \${town(a.to)}\`
      case 'grant': return grantName(a)
      case 'hardy': return \`Remove \${town(a.town)} for good\`
      case 'build': return a.from === null ? (role === 'operations' ? 'Build a station here' : \`Build: discard \${town(here)}\`) : \`Move the station from \${town(a.from)}\`
      case 'treat': return \`Treat \${DISEASE[a.disease].name}\`
      case 'share': return a.give ? \`Give \${cardName(a.card)} to \${name(a.who)}\` : \`Take \${cardName(a.card)} from \${name(a.who)}\`
      case 'cure': { const c = TOWNS[a.cards[0]!]!.colour, kept = hand.filter((x) => TOWNS[x]?.colour === c && !a.cards.includes(x)); return \`Cure \${DISEASE[c].name}\${kept.length ? \`, keep \${kept.map(town).join(', ')}\` : ''}\` }
      case 'store': return \`Store \${EVENT[a.event].name}\`
      default: return ''
    }
  }
  const act1 = !b.epidemics.length && b.phase === 'act' && myTurn && !full && !mine.peek && !over
  const groups: [Menu, string, Action[]][] = [['cure', 'Discover a Cure', of('cure')], ['build', 'Build a station', of('build')], ['share', 'Share Knowledge', of('share')], ['store', 'Store an Event', of('store')]]
  const chosen: Action[] = event === 'flight' ? flights.filter((a) => a.to === at) : event === 'grant' ? grants.filter((a) => a.to === at) : event === 'hardy' ? hardy.filter((a) => a.town === at) : event ? [] : at !== null ? goes.filter((a) => a.to === at) : menu ? groups.find((g) => g[0] === menu)![2] : []
  const local: Action[] = act1 && at === null && !event && !menu ? [...of('cure').slice(0, of('cure').length === 1 ? 1 : 0), ...of('treat'), ...groups.slice(1).flatMap((g) => (g[2].length === 1 ? g[2] : []))] : []
  const menus = act1 && at === null && !event && !menu ? groups.filter((g) => g[2].length > 1) : []
  const pickEvent = (e: EventCard) => { setEvent(event === e ? null : e); setAt(null); setMenu(null); setWho(me.id); setWide(true) }
  const pickCard = (c: number) => { const e = eventOf(c); if (e) pickEvent(e); else { setEvent(null); setMenu(null); setAt(at === c ? null : c) } }
  const playable = (e: EventCard) => legal.some((a) => a.type === e)
  const Z = 0.5, W = 1160, H = 890, on = TOWNS[at ?? here]!, big = !wide
  const box = big ? [Math.min(Math.max(on.x - W * Z / 2, -36), W - 36 - W * Z), Math.min(Math.max(on.y - H * Z / 2, -36), H - 36 - H * Z), W * Z, H * Z] as const : [-36, -36, W, H] as const
  const tap = (e: { currentTarget: HTMLElement; clientX: number; clientY: number; detail: number }) => {
    const list = [...(reach.size ? reach : TOWNS.keys())]
    if (!e.detail) return setAt(list[(list.indexOf(at ?? -1) + 1) % list.length]!)
    const r = e.currentTarget.getBoundingClientRect(), x = box[0] + ((e.clientX - r.left) / r.width) * box[2], y = box[1] + ((e.clientY - r.top) / r.height) * box[3]
    const near = TOWNS.map((t, i) => ({ i, d: Math.hypot(t.x - x, t.y - y) })).reduce((a, c) => (c.d < a.d ? c : a)).i
    setMenu(null); setAt(at === near ? null : near)
  }
  const cubes = at === null ? '' : DISEASES_IN(b.cubes[at]!)
  const line = over ? (b.end!.won ? 'You did it together!' : 'The fever was faster') : mine.peek ? 'Tap the card that comes next' : full ? \`At most \${HAND} cards. Discard one\` : event ? (event === 'flight' ? \`Tap a town for \${name(who)}\` : event === 'grant' ? 'Tap a town for the station' : event === 'hardy' ? 'Tap a town from the discard pile' : EVENT[event].text) : at !== null ? \`\${town(at)}\${cubes}\` : act1 ? \`\${ROLE[role].name}: \${plural(b.actions, 'action')} left\` : myTurn ? (b.epidemics.length ? 'An Epidemic!' : b.phase === 'draw' ? 'Actions done. Draw two Player cards' : 'Now towns are infected') : \`\${ROLE[role].name}. \${ROLE[role].power}\`
  return (
    <div className="flex flex-1 flex-col gap-1.5">
      <p className="flex min-h-9 items-center justify-center text-center text-[14px] font-bold leading-tight" role="status">{line}</p>
      <div className="relative mx-auto w-full overflow-hidden rounded-xl border-2 border-(--edge)" style={{ aspectRatio: \`\${W} / \${H}\`, maxWidth: mine.peek ? '30dvh' : 'min(100%, 43dvh)' }}>
        <svg viewBox={box.join(' ')} className="absolute inset-0 h-full w-full"><Isles cubes={b.cubes} stations={b.stations} at={b.at} order={b.order} who={(id) => findPlayer(players, id)} active={me.id} pick={at} can={act1 || event ? can : null} names={big ? 'all' : 'none'} /></svg>
        {!over && !mine.peek && <button type="button" data-choice aria-label={at === null ? 'Choose a town' : \`\${town(at)} is chosen. Tap another\`} onClick={tap} className="absolute inset-0" />}
        <button type="button" onClick={() => setWide(!wide)} className="absolute right-1 top-1 rounded-lg bg-(--ink) px-2 py-1 text-xs font-bold">{wide ? 'Closer' : 'Whole map'}</button>
      </div>
      {event === 'flight' && b.order.length > 1 && <div className="grid grid-flow-col gap-1" style={{ gridAutoColumns: 'minmax(0, 1fr)' }}>{b.order.map((id) => <button key={id} type="button" data-choice aria-pressed={who === id} onClick={() => { setWho(id); setAt(null) }} className={\`btn \${who === id ? 'btn-soft' : 'btn-line'} min-w-0 !px-1 py-1 text-xs\`}><span className="truncate">{name(id)}</span></button>)}</div>}
      {!over && !mine.peek && <div className="grid grid-cols-3 gap-1" role="group" aria-label="Your cards">{[...hand, ...(role === 'planner' && b.stored ? [cardOf(b.stored)] : [])].map((c) => {
        const e = eventOf(c), a = full ? of('discard').find((x) => x.card === c) : undefined, sel = e ? event === e : at === c, off = e ? !playable(e) : false
        const face = <><span className="grid w-5 shrink-0 place-items-center"><svg viewBox={e ? '-32 -30 64 60' : '-14 -14 28 28'} className="w-full">{e ? <EventPicture e={e} /> : <Cube d={TOWNS[c]!.colour} />}</svg></span><span className="min-w-0 truncate">{cardName(c)}</span></>
        const cls = \`flex h-6 min-w-0 items-center gap-0.5 rounded-md border-2 bg-(--row) px-0.5 text-[11px] font-bold \${sel ? 'border-(--color-gold)' : ''}\`
        return <button key={c} type="button" {...(a ? { 'data-move': true } : { 'data-choice': true })} aria-label={a ? \`Discard \${cardName(c)}\` : cardName(c)} aria-pressed={sel} disabled={busy || (!a && off)} onClick={() => (a ? act(a) : pickCard(c))} className={\`\${cls} \${e ? 'col-span-2' : ''}\`} style={{ borderColor: sel ? undefined : e ? '#fff' : PAINT[TOWNS[c]!.colour] }}>{face}</button>
      })}</div>}
      <div className="mt-auto grid gap-1.5">
        {over ? <Waiting>Look at the TV.</Waiting>
          : mine.peek ? <><p className="text-center text-xs text-(--soft)">Top first: {mine.peek.order.length ? mine.peek.order.map(town).join(', ') : 'nothing yet'}</p><div className="grid grid-cols-2 gap-1.5">{mine.peek.cards.map((t) => <button key={t} data-move className="btn btn-main min-w-0 !px-1 py-2 text-sm" disabled={busy} onClick={() => act({ type: 'put', town: t })}><svg viewBox="-14 -14 28 28" className="w-5 shrink-0"><Cube d={TOWNS[t]!.colour} /></svg><span className="truncate">{town(t)}</span></button>)}</div></>
            : event === 'calm' || event === 'forecast' ? <button data-move className="btn btn-main w-full py-2.5" disabled={busy || !playable(event)} onClick={() => act({ type: event })}>Play {EVENT[event].name}</button>
              : chosen.length ? <div className={\`grid gap-1.5 overflow-y-auto \${chosen.length > 2 ? 'max-h-32 grid-cols-2' : ''}\`}>{chosen.map((a, i) => <button key={JSON.stringify(a)} data-move className={\`btn \${i ? 'btn-soft' : 'btn-main'} min-w-0 !whitespace-normal !px-2 \${chosen.length > 2 ? 'py-1.5 text-xs' : 'py-2 text-sm'} leading-tight\`} disabled={busy} onClick={() => act(a)}>{label(a)}</button>)}</div>
                : null}
        {(event || menu || (at !== null && act1)) && !mine.peek && !over && <button type="button" data-choice className="btn btn-line w-full py-1 text-sm" onClick={() => { setEvent(null); setMenu(null); setAt(null) }}>{at !== null && !chosen.length && !event ? 'No way there now. Back' : 'Back'}</button>}
        {(local.length > 0 || menus.length > 0) && <div className="grid grid-cols-2 gap-1.5">{local.map((a) => <button key={JSON.stringify(a)} data-move className="btn btn-soft min-w-0 !whitespace-normal !px-2 py-1.5 text-sm leading-tight" disabled={busy} onClick={() => act(a)}>{label(a)}</button>)}{menus.map(([m, text]) => <button key={m} type="button" data-choice className="btn btn-soft min-w-0 !px-1 py-1.5 text-sm" onClick={() => setMenu(m)}>{text}</button>)}</div>}
        {over || mine.peek || event || menu ? null
          : full ? null
            : b.epidemics.length && myTurn ? <button data-move className="btn btn-main w-full py-3" disabled={busy} onClick={() => act({ type: 'epidemic' })}>{b.epidemics[0] === 'new' ? 'Increase and infect' : 'Intensify: shuffle the discards'}</button>
              : myTurn && b.phase === 'draw' ? <button data-move className="btn btn-main w-full py-3" disabled={busy} onClick={() => act({ type: 'draw' })}>Draw two Player cards</button>
                : myTurn && b.phase === 'infect' ? <button data-move className="btn btn-main w-full py-3" disabled={busy} onClick={() => act({ type: 'infect' })}>Draw an Infection card ({b.toInfect})</button>
                  : act1 ? <button data-move className="btn btn-line w-full py-1.5 text-sm" disabled={busy} onClick={() => act({ type: 'rest' })}>{b.actions ? 'End my actions' : 'On to the cards'}</button>
                    : <Waiting>{b.peeking ? \`\${name(b.peeking)} reads the forecast.\` : \`\${name(b.waiting)} is busy.\`}</Waiting>}
      </div>
    </div>
  )
}
const DISEASES_IN = (c: number[]) => { const l = (Object.keys(DISEASE) as (keyof typeof DISEASE)[]).flatMap((d, i) => (c[i] ? [\`\${c[i]} \${DISEASE[d].name}\`] : [])); return l.length ? \`: \${l.join(', ')}\` : '' }
`;export{e as default};