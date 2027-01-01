var e=`import { useEffect, useRef, useState } from 'react'
import { plural } from '../../../shared/game'
import { colourOf } from '../../../shared/protocol'
import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { bounds } from './Board'
import { linesOf, nameOf, pointsFor, spotsFor, type Action, type Placed, type Private, type Public } from './engine'
import { Stamp } from './pieces'

const CELL = 46
/** Your hand, and the whole grid to push around with a finger. Tap a stamp, then one of the places where it fits. */
export function Controller(p: ControllerProps<Public, Private, Action>) { return <Turn key={\`\${p.board.turns}-\${p.board.turn}\`} {...p} /> }
function Turn({ board: b, mine, me, players, myTurn, busy, act }: ControllerProps<Public, Private, Action>) {
  const [put, setPut] = useState<(Placed & { i: number })[]>([])
  const [pick, setPick] = useState<number | null>(null)
  const [trade, setTrade] = useState<number[] | null>(null)
  const view = useRef<HTMLDivElement>(null)
  const can = myTurn && !busy
  const r = bounds([...b.grid, ...put], 1)
  const focus = b.last?.at[0] ?? b.grid[0] ?? { x: 0, y: 0 }
  const plain = put.map(({ tile, x, y }) => ({ tile, x, y }))
  const spots = can && pick !== null ? spotsFor(b.grid, plain, mine.hand[pick]!) : []
  const points = put.length ? pointsFor(linesOf(b.grid, plain)) : 0
  // Start with the newest stamps in the middle.
  useEffect(() => { const v = view.current; if (v) v.scrollTo((focus.x - r.x + 0.5) * CELL - v.clientWidth / 2, (focus.y - r.y + 0.5) * CELL - v.clientHeight / 2) }, [])
  // Adding a row on the left or above must not make the page jump.
  const last = useRef(r)
  useEffect(() => { const v = view.current; if (v) { v.scrollLeft += (last.current.x - r.x) * CELL; v.scrollTop += (last.current.y - r.y) * CELL } last.current = r }, [r.x, r.y])
  // If a stamp fits only outside the picture, move there.
  useEffect(() => {
    const v = view.current
    if (!v || !spots.length) return
    const at = (p: { x: number; y: number }) => ({ left: (p.x - r.x + 0.5) * CELL, top: (p.y - r.y + 0.5) * CELL })
    if (spots.map(at).some((c) => c.left > v.scrollLeft && c.left < v.scrollLeft + v.clientWidth && c.top > v.scrollTop && c.top < v.scrollTop + v.clientHeight)) return
    const c = at(spots[0]!)
    v.scrollTo({ left: c.left - v.clientWidth / 2, top: c.top - v.clientHeight / 2, behavior: 'smooth' })
  }, [pick])
  const tap = (i: number) => {
    if (trade) return setTrade(trade.includes(i) ? trade.filter((x) => x !== i) : [...trade, i])
    if (put.some((p) => p.i === i)) { setPut([]); setPick(i) } else setPick(pick === i ? null : i)
  }
  const box = (p: { x: number; y: number }) => ({ left: (p.x - r.x) * CELL, top: (p.y - r.y) * CELL, width: CELL, height: CELL })
  const short = b.opening && put.length < b.opening
  const hint = !myTurn ? \`You have \${plural(b.scores[me.id]!, 'point')}\` : trade ? 'Which ones go back?' : b.opening ? \`Start with \${plural(b.opening, 'matching tile')}\` : pick === null ? (put.length ? 'Add more, or play' : 'Tap a stamp from your hand') : spots.length ? 'Tap a white place' : 'It does not fit anywhere now'
  return (
    <div className="flex flex-1 flex-col gap-2">
      <p className="text-center text-lg font-bold leading-tight" role="status">{b.over ? 'The album is full' : hint}</p>
      <div ref={view} className="-mx-3 h-[17rem] overflow-auto rounded-xl" style={{ background: '#F7EFDC', touchAction: 'pan-x pan-y' }}>
        <div className="relative mx-auto" style={{ width: r.w * CELL, height: r.h * CELL, marginTop: Math.max(0, (272 - r.h * CELL) / 2) }}>
          {[...b.grid, ...put].map((p) => { const fresh = b.last?.at.some((q) => q.x === p.x && q.y === p.y); const draft = 'i' in p; return <svg key={\`\${p.x},\${p.y}\`} viewBox="-50 -50 100 100" className="absolute" style={box(p)} role="img" aria-label={nameOf(p.tile)}><Stamp tile={p.tile} />{(fresh || draft) && <rect x="-46" y="-46" width="92" height="92" fill="none" stroke={colourOf(draft ? me.colour : findPlayer(players, b.last!.playerId).colour).hex} strokeWidth="8" />}</svg> })}
          {spots.map((p) => <button key={\`\${p.x},\${p.y}\`} type="button" data-choice aria-label={\`Column \${p.x - r.x + 1}, row \${p.y - r.y + 1}\`} onClick={() => { setPut([...put, { tile: mine.hand[pick!]!, ...p, i: pick! }]); setPick(null) }} className="absolute rounded-md" style={{ ...box(p), background: '#fff', boxShadow: 'inset 0 0 0 3px #A92F27' }} />)}
        </div>
      </div>
      <div className="grid grid-cols-6 gap-1.5">{mine.hand.map((t, i) => { const used = put.some((p) => p.i === i); const on = pick === i || trade?.includes(i); return <button key={i} type="button" {...(can ? { 'data-choice': '' } : {})} disabled={!can} aria-pressed={!!on} aria-label={\`\${nameOf(t)}\${used ? ', on the page' : ''}\`} onClick={() => tap(i)} className="rounded-md" style={{ opacity: used ? 0.3 : 1, transform: on ? 'translateY(-6px)' : undefined, boxShadow: on ? '0 0 0 4px #F6CB35' : undefined }}><svg viewBox="-49 -49 98 98" className="block w-full"><Stamp tile={t} hole="#22384F" /></svg></button> })}</div>
      <div className="mt-auto grid min-h-24 content-end gap-2">
        {!myTurn ? <Waiting>{b.over ? 'Look at the TV.' : \`\${findPlayer(players, b.turn).name} is choosing.\`}</Waiting> : trade ? <>
          <button data-move className="btn btn-main w-full py-3 text-lg" disabled={!trade.length || trade.length > b.bag || busy} onClick={() => act({ type: 'trade', tiles: trade.map((i) => mine.hand[i]!) })}>{trade.length > b.bag ? \`Only \${b.bag} left in the bag\` : trade.length ? \`Trade in \${plural(trade.length, 'tile')}\` : 'Tap stamps to trade'}</button>
          <button type="button" data-choice className="btn btn-ghost w-full py-1.5" onClick={() => setTrade(null)}>Back</button>
        </> : <>
          <button data-move className="btn btn-main w-full py-3 text-lg" disabled={!put.length || !!short || busy} onClick={() => act({ type: 'play', at: plain })}>{!put.length ? 'Put a stamp down first' : short ? \`\${b.opening - put.length} more to start\` : \`Play \${put.length} for \${plural(points, 'point')}\`}</button>
          {put.length ? <button type="button" data-choice className="btn btn-line w-full py-2" onClick={() => { setPut([]); setPick(null) }}>Take them back</button>
            : b.opening ? null : b.bag ? <button type="button" data-choice className="btn btn-line w-full py-2" onClick={() => { setPick(null); setTrade([]) }}>Trade tiles instead</button>
              : mine.hand.every((t) => !spotsFor(b.grid, [], t).length) ? <button data-move className="btn btn-soft w-full py-2" disabled={busy} onClick={() => act({ type: 'pass' })}>Pass, nothing fits</button> : null}
        </>}
      </div>
    </div>
  )
}
`;export{e as default};