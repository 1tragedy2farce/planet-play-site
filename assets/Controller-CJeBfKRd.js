var e=`import { useState } from 'react'
import { plural } from '../../../shared/game'
import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { cardName, type Action, type Card, type Public } from './engine'
import { PLACES, ROLE } from './island'
import { cell, Land, Pawn, Ticket } from './pieces'

type Props = ControllerProps<Public, object, Action>
const S = 146, name = (p: number) => PLACES[p]!.name
export function Controller(p: Props) { return <Turn key={\`\${p.board.last?.n ?? 0}-\${p.board.turns}-\${p.board.waiting}-\${p.board.phase}-\${p.board.actions}-\${p.board.toFlood}\`} {...p} /> }
/** Tap a tile to see what you can do there, or a card to give, play or discard it. */
function Turn({ board: b, me, players, legal, myTurn, busy, act }: Props) {
  const [at, setAt] = useState<number | null>(null)
  const [card, setCard] = useState<Card | null>(null)
  const [riders, setRiders] = useState<string[]>([])
  const who = (id: string) => findPlayer(players, id)
  const hand = [...(b.hands[me.id] ?? [])].sort(), role = b.roles[me.id]!
  const over = !!b.end, mine = !over && myTurn, tight = b.over5 === me.id && !b.swim.length, swim = b.swim[0] === me.id
  const lifts = legal.flatMap((a) => (a.type === 'lift' ? [a] : []))
  const flying = card === 'lift' && !!lifts.length
  /** Everything that ends on a tile. While a special card is chosen, only that card counts. */
  const goal = (a: Action): number | null => (flying ? (a.type === 'lift' && a.who.length === riders.length && riders.every((r) => a.who.includes(r)) ? a.to : null) : card === 'sandbags' ? (a.type === 'sandbags' ? a.at : null) : card ? null : a.type === 'move' || a.type === 'swim' || a.type === 'steer' ? a.to : a.type === 'shore' ? a.at[0]! : null)
  const spots = new Set(legal.flatMap((a) => goal(a) ?? []).concat(card ? [] : legal.flatMap((a) => (a.type === 'shore' ? a.at : []))))
  const here = at === null ? [] : legal.filter((a) => (a.type === 'shore' && !card ? a.at.includes(at) : goal(a) === at))
  const label = (a: Action): string => (a.type === 'move' ? 'Move here' : a.type === 'swim' ? 'Swim here' : a.type === 'steer' ? \`Guide \${who(a.who).name} here\` : a.type === 'shore' ? (a.at.length > 1 ? \`Shore up, and \${name(a.at.find((p) => p !== at)!)}\` : 'Shore up') : a.type === 'lift' ? \`Fly to \${name(a.to)}\` : a.type === 'sandbags' ? 'Sandbags here' : a.type === 'give' ? \`Give to \${who(a.who).name}\` : a.type === 'discard' ? \`Discard \${cardName(a.card)}\` : a.type === 'capture' ? 'Capture the treasure' : '')
  const gives = card ? legal.filter((a) => (a.type === 'give' && a.card === card) || (a.type === 'discard' && a.card === card)) : []
  const main = legal.filter((a) => a.type === 'capture')
  const usable = (c: Card) => (c === 'lift' ? lifts.length > 0 : legal.some((a) => (a.type === 'give' || a.type === 'discard') && a.card === c) || (c === 'sandbags' && legal.some((a) => a.type === 'sandbags')))
  const choose = (c: Card) => { setCard(card === c ? null : c); setAt(null); setRiders([]) }
  const ride = (id: string) => setRiders(riders.includes(id) ? riders.filter((r) => r !== id) : riders.length && b.at[riders[0]!] !== b.at[id] ? [id] : [...riders, id])
  const fly = legal.find((a) => a.type === 'fly')
  const list = [...here, ...gives]
  const line = over ? (b.end!.won ? 'You made it, all of you!' : 'The sea was faster') : swim ? 'Your tile sank. Swim!' : flying ? (riders.length ? 'Tap where they fly to' : 'Who flies? All from one tile') : card === 'sandbags' && !tight ? 'Tap a flooded tile' : tight ? 'Five cards at most. Choose one to discard or play' : at !== null ? \`\${name(at)}\${b.tiles[at]!.flooded ? ', flooded' : ''}\` : mine && b.phase === 'act' ? \`\${ROLE[role].name}: \${plural(b.actions, 'action')} left\` : mine ? (b.phase === 'draw' ? 'Actions done. Now the Treasure cards' : 'Now the Flood cards') : \`\${ROLE[role].name}. \${ROLE[role].power}\`
  return (
    <div className="flex flex-1 flex-col gap-2">
      <p className="flex min-h-9 items-center justify-center text-center text-[15px] font-bold leading-tight" role="status">{line}</p>
      <div className="relative mx-auto w-full" style={{ maxWidth: flying ? 'min(300px, 41dvh)' : 'min(340px, 47dvh)', aspectRatio: 1 }}>
        <svg viewBox={\`0 0 \${6 * S} \${6 * S}\`} className="absolute inset-0 h-full w-full">
          {PLACES.map((_, p) => { const { x, y } = cell(b.spot[p]!, S), on = at === p; return <g key={p} transform={\`translate(\${x} \${y})\`} opacity={spots.size && !spots.has(p) && b.at[me.id] !== p ? 0.55 : 1}><Land place={p} tile={b.tiles[p]!} named={false} />{spots.has(p) && <rect x="-68" y="-68" width="136" height="136" rx="10" fill={on ? '#FFCB6B55' : 'none'} stroke={on ? '#fff' : '#FFCB6B'} strokeWidth={on ? 14 : 9} />}</g> })}
          {b.order.map((id) => { const l = b.order.filter((o) => b.at[o] === b.at[id]), i = l.indexOf(id), { x, y } = cell(b.spot[b.at[id]!]!, S); return <g key={id} transform={\`translate(\${x + (i - (l.length - 1) / 2) * 36} \${y + 46}) scale(\${id === me.id ? 1.5 : 1.15})\`}>{<Pawn p={who(id)} />}</g> })}
        </svg>
        {!busy && [...spots].map((p) => { const { x, y } = cell(b.spot[p]!, S); return <button key={p} type="button" data-choice aria-pressed={at === p} aria-label={\`\${name(p)}\${b.tiles[p]!.flooded ? ', flooded' : ''}\`} onClick={() => setAt(at === p ? null : p)} className="absolute" style={{ left: \`\${(x / S / 6) * 100 - 100 / 12}%\`, top: \`\${(y / S / 6) * 100 - 100 / 12}%\`, width: \`\${100 / 6}%\`, height: \`\${100 / 6}%\` }} /> })}
      </div>
      {flying ? <div className="grid grid-flow-col gap-1.5" style={{ gridAutoColumns: 'minmax(0, 1fr)' }}>{b.order.map((id) => <button key={id} type="button" data-choice aria-pressed={riders.includes(id)} onClick={() => ride(id)} className={\`btn \${riders.includes(id) ? 'btn-soft' : 'btn-line'} min-w-0 !px-1.5 py-2 text-xs\`}><span className="truncate">{id === me.id ? 'Me' : who(id).name}</span></button>)}</div> : null}
      <div className="mt-auto grid gap-2">
        {hand.length > 0 && !over && <div className="flex justify-center gap-1">{hand.map((c, i) => { const on = card === c && hand.indexOf(c) === i, pic = <svg viewBox="-53 -71 106 142" className="h-14 w-full"><Ticket c={c} /></svg>; return !busy && usable(c) && hand.indexOf(c) === i ? <button key={i} type="button" data-choice aria-pressed={on} aria-label={cardName(c)} onClick={() => choose(c)} className={\`min-w-0 max-w-12 flex-1 rounded-lg border-2 p-0.5 \${on ? 'border-(--color-gold) bg-(--quiet)' : 'border-(--edge)'}\`}>{pic}</button> : <span key={i} className="min-w-0 max-w-12 flex-1 p-1 opacity-75">{pic}</span> })}</div>}
        {fly && <button data-move className="btn btn-main w-full py-3 text-lg" disabled={busy} onClick={() => act(fly)}>Lift off, all of us!</button>}
        {list.length > 0 && <div className="grid grid-cols-2 gap-1.5">{list.map((a, i) => <button key={JSON.stringify(a)} data-move className={\`btn \${i ? 'btn-soft' : 'btn-main'} min-w-0 !px-2 \${list.length > 2 ? 'py-1.5 text-sm' : 'py-3'} !whitespace-normal leading-tight \${i === list.length - 1 && !(i % 2) ? 'col-span-2' : ''}\`} disabled={busy} onClick={() => act(a)}>{label(a)}</button>)}</div>}
        {over ? <Waiting>Look at the TV.</Waiting> : list.length ? null
          : !mine ? <Waiting>{b.swim.length ? \`\${who(b.waiting).name} is swimming.\` : \`\${who(b.waiting).name} is busy.\`}{legal.length > 0 && !card && <span className="block text-sm text-(--color-gold)">Your special card works at any time.</span>}</Waiting>
            : swim || tight || card ? <button className="btn btn-main w-full py-3" disabled>{swim ? 'Tap a bright tile' : tight && !card ? 'Tap a card' : flying && !riders.length ? 'Choose who flies' : usable(card!) && (flying || card === 'sandbags') ? 'Tap a bright tile' : 'Nobody to give it to'}</button>
              : b.phase === 'draw' ? <button data-move className="btn btn-main w-full py-3 text-lg" disabled={busy} onClick={() => act({ type: 'draw' })}>Draw a Treasure card ({b.toDraw})</button>
                : b.phase === 'flood' ? <button data-move className="btn btn-main w-full py-3 text-lg" disabled={busy} onClick={() => act({ type: 'flood' })}>Draw a Flood card ({b.toFlood})</button>
                  : <div className="grid grid-cols-[1fr_auto] gap-2">{main.length ? <button data-move className="btn btn-main py-3" disabled={busy} onClick={() => act(main[0]!)}>Capture the treasure</button> : <button className="btn btn-main py-3" disabled>Tap a bright tile</button>}<button data-move className="btn btn-line !px-3 py-3 text-sm" disabled={busy} onClick={() => act({ type: 'rest' })}>Stop here</button></div>}
      </div>
    </div>
  )
}
`;export{e as default};