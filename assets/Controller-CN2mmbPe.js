var e=`import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import type { Action, Public } from './engine'
import { Back, Face, Shape, TINT } from './sweets'
import { LAST, SPACES, STICKY } from './trail'

/** One big deck to tap. No reading needed. */
export function Controller({ board: b, me, players, myTurn, busy, act }: ControllerProps<Public, object, Action>) {
  const at = b.at[me.id] ?? 0
  const stuck = b.stuck[me.id]
  const colour = SPACES[at]?.colour
  const mine = b.last?.playerId === me.id
  return (
    <div className="flex flex-1 flex-col gap-3 text-center">
      <p className="text-lg font-bold" role="status">{at >= LAST ? 'You are in the Castle!' : at === 0 ? 'You are at Start' : \`\${LAST - at} spaces to the Castle\`}</p>
      <div className="my-auto">
        {myTurn ? (
          <button type="button" data-move disabled={busy} onClick={() => act({ type: 'draw' })} aria-label="Draw a card" className="mx-auto block active:scale-95"><svg viewBox="-112 -152 224 304" className="pop h-60"><g className="glow"><rect x="-108" y="-148" width="216" height="296" rx="28" fill="none" stroke="#ffd257" strokeWidth="7" /></g><Back /></svg></button>
        ) : b.last ? <svg viewBox="-112 -152 224 304" className="mx-auto h-52" role="img" aria-label={b.last.note}><g key={b.last.n} className="pop"><Face card={b.last.card} /></g></svg> : null}
      </div>
      {stuck && colour && <div className="panel flex items-center gap-3 p-3 text-left"><svg viewBox="-42 -42 84 84" className="h-12 w-12 shrink-0"><rect x="-40" y="-40" width="80" height="80" rx="16" fill={TINT[colour]} /><Shape colour={colour} /></svg><p className="leading-snug">You are stuck in {STICKY[at]}. Draw {colour} to get out.</p></div>}
      <div className="grid min-h-14 content-center">{myTurn ? <button data-move className="btn btn-main w-full py-3.5 text-xl" disabled={busy} onClick={() => act({ type: 'draw' })}>Draw a card</button> : <Waiting>{mine ? \`\${b.last!.note}.\` : \`\${findPlayer(players, b.turn).name} draws next.\`}</Waiting>}</div>
    </div>
  )
}
`;export{e as default};