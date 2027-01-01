var e=`import { useEffect, useState } from 'react'
import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { CARD_TEXT, cardName, outcome, type Action, type Move, type Private, type Public } from './engine'
import { HOME, SAFE, START, toGo } from './moves'
import { CREAM, HEDGE, Invite, InviteBack, Pawn } from './pieces'

type Play = Move & { card: number }

/** Your four pawns, the card, and a button for every way to play it. */
export function Controller({ board: b, mine, legal, me, players, myTurn, busy, act }: ControllerProps<Public, Private, Action>) {
  const pawns = b.pawns[me.id] ?? []
  const side = b.sides[me.id] ?? 0
  const [pawn, setPawn] = useState<number | null>(null)
  const [held, setHeld] = useState<number | null>(null)
  const hand = b.config.hand
  useEffect(() => { setPawn(null); setHeld(null) }, [b.last?.n, b.turn, b.phase])
  const name = (id: string) => findPlayer(players, id).name
  const all = legal.filter((a): a is Play => 'pawn' in a)
  const cards = [...new Set(legal.flatMap((a) => ('card' in a ? [a.card] : [])))]
  const card = hand ? held : b.card
  // Splitting 3 and 4 or 4 and 3 often comes to the same thing. Offer each result once.
  const seen = new Set<string>()
  const plays = all.filter((a) => a.card === card).map((a) => ({ a, r: outcome(b, me.id, a)! })).filter(({ r }) => { const k = JSON.stringify(r.pawns); return seen.has(k) ? false : !!seen.add(k) })
  const usable = [...new Set(plays.flatMap(({ a }) => (a.type === 'split' ? [a.pawn, a.pawn2] : [a.pawn])))].sort()
  const crowded = plays.length > 5 && usable.length > 1
  const shown = crowded ? (pawn === null ? [] : plays.filter(({ a }) => a.pawn === pawn || (a.type === 'split' && a.pawn2 === pawn))) : plays
  const label = ({ a, r }: (typeof plays)[number]) => {
    const n = \`Pawn \${a.pawn + 1}\`
    const first = a.type === 'start' ? \`\${n}: come out of Start\` : a.type === 'move' ? \`\${n}: \${a.by < 0 ? \`back \${-a.by}\` : \`move \${a.by}\`}\` : a.type === 'split' ? \`\${n}: \${a.by}, pawn \${a.pawn2 + 1}: \${a.by2}\` : a.type === 'swap' ? \`\${n}: swap with \${name(a.target)}’s \${a.their + 1}\` : \`\${n}: take the place of \${name(a.target)}’s \${a.their + 1}\`
    const hit = r.bumped.map(([who, i]) => (who === me.id ? \`your own \${i + 1}\` : \`\${name(who)}’s \${i + 1}\`))
    const to = r.pawns[me.id]!
    const extra = [r.slides ? 'slides' : '', a.type !== 'pardon' && hit.length ? \`sends back \${hit.join(' and ')}\` : '', to.filter((x) => x === HOME).length > pawns.filter((x) => x === HOME).length ? 'gets Home' : to.some((x, i) => x >= SAFE && x < HOME && pawns[i]! < SAFE) ? 'into the Safety Zone' : ''].filter(Boolean)
    return <span>{first}{extra.length > 0 && <span className="block text-sm font-semibold opacity-80">{extra.join(', ')}</span>}</span>
  }
  const discard = legal.some((a) => a.type === 'discard')
  return (
    <div className="flex flex-1 flex-col gap-2.5">
      <div className="grid grid-cols-4 gap-1.5">{pawns.map((at, i) => {
        const pickable = myTurn && crowded && usable.includes(i)
        return <button key={i} type="button" {...(pickable ? { 'data-choice': '' } : {})} disabled={!pickable} aria-pressed={pawn === i} onClick={() => setPawn(i)} className="well grid justify-items-center gap-0.5 px-1 py-1.5" style={pawn === i && crowded ? { background: '#f0c04c', color: '#2b1f06' } : pickable ? { outline: '2px solid #f0c04c' } : undefined}><svg viewBox="-34 -34 76 76" className="h-10 w-10"><Pawn p={me} n={i + 1} /></svg><span className="whitespace-nowrap text-xs font-bold">{at === START ? 'Start' : at === HOME ? 'Home' : \`\${toGo(side, at)} to go\`}</span></button>
      })}</div>
      {hand && <div className="grid grid-cols-5 gap-1.5">{mine.hand.map((c, i) => <button key={i} type="button" {...(myTurn && cards.includes(c) ? { 'data-choice': '' } : {})} disabled={!myTurn || !cards.includes(c)} aria-pressed={held === c} aria-label={cardName(c)} onClick={() => { setHeld(c); setPawn(null) }} style={{ opacity: !myTurn || cards.includes(c) ? 1 : 0.45, transform: held === c ? 'translateY(-4px)' : undefined, outline: held === c ? '3px solid #f0c04c' : undefined }} className="rounded-lg"><svg viewBox="-104 -138 208 280" className="block w-full"><Invite card={c} /></svg></button>)}</div>}
      <div className="my-auto grid justify-items-center gap-2 text-center">
        {!hand && (myTurn && b.phase === 'draw' ? <button type="button" data-move aria-label="Draw a card" disabled={busy} onClick={() => act({ type: 'draw' })} className="active:scale-95"><svg viewBox="-108 -142 218 288" className="h-44"><InviteBack /></svg></button> : b.last && plays.length < 4 && <svg viewBox="-108 -142 218 288" className="h-32"><g key={b.last.n} className="pop"><Invite card={b.last.card} /></g></svg>)}
        <p className="leading-snug text-(--soft)" role="status">{!myTurn ? b.last?.note : hand && held === null ? (discard ? 'No card lets you move. Throw one away.' : 'Choose a card to play') : crowded && pawn === null ? \`\${CARD_TEXT[card!]}. Tap a pawn first.\` : card !== null ? CARD_TEXT[card] : ''}</p>
      </div>
      <div className="no-bar grid max-h-[16.500rem] content-end gap-2 overflow-y-auto pb-1" style={{ alignContent: shown.length > 4 ? 'start' : 'end' }}>
        {!myTurn ? <Waiting>{b.phase === 'done' ? 'That was the last pawn home.' : \`\${name(b.turn)} is playing.\`}</Waiting>
          : !hand && b.phase === 'draw' ? <button data-move className="btn btn-main w-full py-3 text-lg" disabled={busy} onClick={() => act({ type: 'draw' })}>Draw a card</button>
          : discard ? <button data-move className="btn btn-main w-full py-3 text-lg" disabled={busy || held === null} onClick={() => held !== null && act({ type: 'discard', card: held })}>{held === null ? 'Choose a card' : \`Throw away \${cardName(held)}\`}</button>
          : <>{shown.map((x, i) => <button key={i} data-move className="btn w-full px-4 py-2 leading-tight !whitespace-normal" style={{ background: CREAM, color: HEDGE, boxShadow: '0 .22em 0 #b9a678' }} disabled={busy} onClick={() => act(x.a)}>{label(x)}</button>)}{legal.some((a) => a.type === 'pass') && <button data-move className="btn btn-soft w-full py-2.5" disabled={busy} onClick={() => act({ type: 'pass' })}>Stay put</button>}</>}
      </div>
    </div>
  )
}
`;export{e as default};