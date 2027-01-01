var e=`import { useState } from 'react'
import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { CORNERS, dead, LAYOUT, SIDE_NAMES, SIZE, WILD, REMOVE, type Action, type Private, type Public } from './engine'
import { Bloom, Card, cardName, CREAM, rankOf, SIDES, Suit, suitInk } from './pieces'

type P = ControllerProps<Public, Private, Action>
/** Your cards on top, the beds where the chosen card can go below. */
export function Controller(p: P) { return <Turn key={\`\${p.board.last?.n ?? 0}-\${p.board.turn}\`} {...p} /> }
function Turn({ board: b, mine, me, players, legal, myTurn, busy, act }: P) {
  const [slot, setSlot] = useState<number | null>(null)
  const [cell, setCell] = useState<number | null>(null)
  const side = b.side[me.id]!
  const card = slot === null ? null : mine.hand[slot]!
  const spots = card && myTurn ? legal.flatMap((a) => (a.type === 'play' && a.card === card ? [a.cell] : [])) : []
  const isDead = !!card && dead(b, card)
  const swap = !!card && legal.some((a) => a.type === 'swap' && a.card === card)
  const taking = !!card && REMOVE.includes(card)
  const choose = (i: number) => { setSlot(i); const s = myTurn ? legal.flatMap((a) => (a.type === 'play' && a.card === mine.hand[i] ? [a.cell] : [])) : []; setCell(s.length === 1 ? s[0]! : null) }
  const hint = !card ? 'Tap one of your cards' : isDead ? 'Both spaces are taken: a dead card' : !spots.length ? (taking ? 'There is no chip to take yet' : 'It cannot be used now') : taking ? 'Tap the chip to take away' : WILD.includes(card) ? 'Wild! Tap any open space' : 'Tap the space for your flower'
  return (
    <div className="flex flex-1 flex-col gap-2">
      <div className="flex items-center justify-center gap-2 text-sm font-bold"><svg viewBox="-38 -38 76 80" className="h-7 w-7"><Bloom side={side} /></svg>{b.order.length > b.sides ? \`You plant \${SIDE_NAMES[side]} with \${b.order.filter((id) => id !== me.id && b.side[id] === side).map((id) => findPlayer(players, id).name).join(', ')}\` : \`You plant \${SIDE_NAMES[side]}\`}</div>
      <div className="flex justify-center gap-1">{mine.hand.map((c, i) => <button key={i} type="button" {...(myTurn ? { 'data-choice': '' } : {})} aria-pressed={slot === i} aria-label={\`\${cardName(c)}\${dead(b, c) ? ', dead' : ''}\`} onClick={() => choose(i)} className="block min-w-0 max-w-[3.4rem] flex-1 rounded-md transition-transform" style={{ transform: slot === i ? 'translateY(-3px)' : undefined, boxShadow: slot === i ? '0 0 0 3px #fff' : undefined, opacity: dead(b, c) ? 0.55 : 1 }}><svg viewBox="-2 -2 104 144" className="block w-full"><Card card={c} /></svg></button>)}</div>
      <div className="mx-auto grid w-full max-w-[21rem] gap-px rounded-lg p-1" style={{ gridTemplateColumns: \`repeat(\${SIZE}, 1fr)\`, background: 'var(--well)' }}>{b.chips.map((owner, at) => {
        const can = spots.includes(at)
        const c = LAYOUT[at]
        const face = owner !== null ? <svg viewBox="-38 -38 76 80" className="h-full w-full"><Bloom side={owner} /></svg> : CORNERS.includes(at) ? <span className="h-full w-full rounded-[3px]" style={{ background: '#8FBF8A' }} /> : <span className="flex items-center justify-center text-[.78rem] font-extrabold leading-none tracking-tighter" style={{ color: suitInk(c!) }}>{rankOf(c!)}<svg viewBox="-22 -22 44 44" className="h-2.5 w-2.5"><Suit s={c![1]!} /></svg></span>
        const look = { background: cell === at ? SIDES[side] : can ? '#fff' : CREAM, opacity: card && !can && owner === null && myTurn ? 0.45 : 1, boxShadow: cell === at ? '0 0 0 3px #fff' : can ? \`0 0 0 2px var(--color-gold)\` : undefined, zIndex: can ? 1 : 0 }
        return can ? <button key={at} type="button" data-choice aria-pressed={cell === at} aria-label={\`Row \${Math.floor(at / SIZE) + 1}, column \${(at % SIZE) + 1}\`} onClick={() => setCell(at)} className="relative grid aspect-square min-w-0 place-items-center overflow-hidden rounded-[4px]" style={look}>{cell === at && owner === null ? <svg viewBox="-38 -38 76 80" className="h-full w-full"><Bloom side={side} /></svg> : face}</button> : <span key={at} className="relative grid aspect-square min-w-0 place-items-center overflow-hidden rounded-[4px]" style={look}>{face}</span>
      })}</div>
      <div className="mt-auto grid min-h-[4.9rem] content-end gap-1.5">
        {!myTurn ? <Waiting>{b.ending ? 'Look at the TV.' : \`\${findPlayer(players, b.turn).name} is choosing a card.\`}</Waiting>
          : legal[0]?.type === 'pass' ? <button data-move className="btn btn-main w-full py-3" disabled={busy} onClick={() => act({ type: 'pass' })}>No card fits: pass</button> : <>
            <p className="text-center text-sm" role="status">{hint}</p>
            {isDead ? <button data-move className="btn btn-main w-full py-3" disabled={!swap || busy} onClick={() => card && act({ type: 'swap', card })}>{swap ? 'Swap it for a new card' : 'One swap in a turn'}</button>
              : <button data-move className="btn btn-main w-full py-3" disabled={cell === null || !card || busy} onClick={() => card && cell !== null && act({ type: 'play', card, cell })}>{cell === null ? 'Choose a space' : taking ? 'Take this chip away' : \`Plant it in row \${Math.floor(cell / SIZE) + 1}, column \${(cell % SIZE) + 1}\`}</button>}
          </>}
      </div>
    </div>
  )
}
`;export{e as default};