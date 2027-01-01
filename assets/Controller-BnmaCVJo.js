var e=`import { useEffect, useState } from 'react'
import { plural } from '../../../shared/game'
import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { outflanked, squareName, type Action, type Cell, type Public } from './engine'
import { Disc, PAPER, RED, SUMI } from './pieces'

/** The sheet in small. Tap a square, then place the disc. */
export function Controller({ board: b, me, players, myTurn, busy, act }: ControllerProps<Public, object, Action>) {
  const n = b.config.boardSize
  const seat = b.sides.indexOf(me.id)
  const side = (seat + 1) as Cell
  const [pick, setPick] = useState<number | null>(null)
  useEffect(() => setPick(null), [b.last?.cell, b.turn])
  const turns = pick === null ? [] : outflanked(b.cells, n, pick, side)
  const hint = b.config.showMoves
  const other = findPlayer(players, b.turn).name
  return (
    <div className="flex flex-1 flex-col gap-3">
      <div className="flex items-center justify-center gap-3 text-lg font-bold" role="status">
        <svg viewBox="-52 -52 104 108" className="h-9 w-9"><Disc side={side as 1 | 2} /></svg>
        {myTurn ? \`Your move. You are \${seat ? 'White' : 'Black'}\` : \`You are \${seat ? 'White' : 'Black'}\`}
      </div>
      <div className="mx-auto grid aspect-square w-full max-w-[24rem] p-1 shadow-xl" style={{ gridTemplateColumns: \`repeat(\${n}, 1fr)\`, background: PAPER, outline: \`3px solid \${SUMI}\` }}>
        {b.cells.map((c, i) => {
          const open = hint && myTurn && b.open.includes(i)
          const can = myTurn && !c && (!hint || open)
          return (
            <button key={i} type="button" {...(can ? { 'data-choice': '' } : {})} disabled={!can || busy} aria-label={\`\${squareName(i, n)}\${c === 1 ? ', black' : c === 2 ? ', white' : open ? ', possible' : ''}\`} aria-pressed={pick === i} onClick={() => setPick(i)}
              className="relative grid aspect-square place-items-center" style={{ border: '1px solid #6b5d4a', background: pick === i ? '#e7b7a4' : turns.includes(i) && hint ? '#e6cfa6' : undefined }}>
              {c ? <svg viewBox="-50 -50 100 104" className="h-full w-full"><Disc side={c} />{b.last?.cell === i && <circle r="13" fill={RED} />}</svg> : pick === i ? <svg viewBox="-50 -50 100 104" className="h-full w-full opacity-70"><Disc side={side as 1 | 2} /></svg> : open ? <span className="h-[30%] w-[30%] rounded-full" style={{ background: RED }} /> : null}
            </button>
          )
        })}
      </div>
      <div className="mt-auto grid min-h-16 content-center">
        {myTurn ? <button data-move className="btn btn-main w-full py-3.5 text-lg !whitespace-normal" disabled={pick === null || busy} onClick={() => pick !== null && act({ type: 'place', cell: pick })}>{pick === null ? 'Tap a square' : \`Place on \${squareName(pick, n)}\${hint ? \`, turn over \${plural(turns.length, 'disc')}\` : ''}\`}</button>
          : <Waiting>{b.passed === me.id ? 'You had no move, so your turn was skipped.' : \`\${other} is thinking.\`}</Waiting>}
      </div>
    </div>
  )
}
`;export{e as default};