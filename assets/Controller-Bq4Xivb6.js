var e=`import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { HOME, spaceOf, TRACK, type Action, type Public } from './engine'
import { Bubble, Cap } from './pieces'

/** The bubble to press, and a button for each peg that can use the number. */
export function Controller({ board: b, legal, me, players, myTurn, busy, act }: ControllerProps<Public, object, Action>) {
  const pegs = b.pegs[me.id] ?? []
  const side = b.sides[me.id] ?? 0
  const won = b.finished.indexOf(me.id)
  const where = (at: number) => (at === HOME ? 'Home' : at >= TRACK ? 'Finish' : at === 0 ? 'Start' : \`\${TRACK - at} to go\`)
  const what = (i: number) => {
    const from = pegs[i]!
    const to = from === HOME ? 0 : from + b.die!
    const space = spaceOf(side, to)
    const hit = space === null ? undefined : b.order.find((o) => o !== me.id && b.pegs[o]!.some((at) => spaceOf(b.sides[o]!, at) === space))
    return \`\${from === HOME ? 'Bring it out to Start' : to >= TRACK ? (from >= TRACK ? \`Move up \${b.die}\` : 'Into your Finish line') : \`Move \${b.die}\`}\${hit ? \`, and send \${findPlayer(players, hit).name} home\` : ''}\`
  }
  const moves = legal.filter((a) => a.type === 'move')
  return (
    <div className="flex flex-1 flex-col gap-3">
      <div className="grid grid-cols-4 gap-1.5">{pegs.map((at, i) => <div key={i} className="well grid justify-items-center gap-0.5 px-1 py-1.5"><svg viewBox="-40 -40 82 82" className="h-11 w-11"><Cap p={me} n={i + 1} /></svg><span className="whitespace-nowrap text-xs font-bold">{where(at)}</span></div>)}</div>
      <div className="my-auto grid justify-items-center gap-3">
        <button type="button" {...(myTurn && b.phase === 'pop' ? { 'data-move': '' } : {})} disabled={!myTurn || b.phase !== 'pop' || busy} aria-label="Pop the die" onClick={() => act({ type: 'pop' })} className="transition-transform active:scale-90"><svg viewBox="-122 -122 244 244" className={b.phase === 'move' ? 'h-28' : 'h-48'}>{myTurn && b.phase === 'pop' && <circle className="glow" r="117" fill="none" stroke="#ffd08a" strokeWidth="8" />}<Bubble face={b.die} n={b.pops} /></svg></button>
        <p className="min-h-6 text-center leading-snug text-(--soft)" role="status">{myTurn ? (b.phase === 'pop' ? 'Press the bubble' : \`You popped a \${b.die}. Which peg?\`) : b.last?.note}</p>
      </div>
      <div className="mt-auto grid min-h-14 content-end gap-2">
        {myTurn ? moves.map((a) => a.type === 'move' && <button key={a.peg} data-move className="btn btn-main flex w-full items-center gap-3 !justify-start px-4 py-2 text-left leading-tight !whitespace-normal" disabled={busy} onClick={() => act(a)}><svg viewBox="-40 -40 82 82" className="h-9 w-9 shrink-0"><Cap p={me} n={a.peg + 1} /></svg><span>{what(a.peg)}</span></button>)
          : <Waiting>{won >= 0 ? 'All four pegs are in. Well played!' : \`\${findPlayer(players, b.turn).name} is \${b.phase === 'pop' ? 'about to pop' : 'moving a peg'}.\`}</Waiting>}
      </div>
    </div>
  )
}
`;export{e as default};