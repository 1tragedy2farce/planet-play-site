var e=`import { useEffect, useState } from 'react'
import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { COLS, ROWS, type Action, type Public } from './engine'
import { checkerOf, TEAL } from './pieces'

/** The grid in small. Tap a slot to hold your checker over it, then let go. */
export function Controller({ board: b, legal, me, players, myTurn, busy, act }: ControllerProps<Public, object, Action>) {
  const [slot, setSlot] = useState<number | null>(null)
  useEffect(() => setSlot(null), [b.last, b.game])
  const open = (c: number) => legal.some((a) => a.column === c)
  const say = b.phase === 'between' ? (b.winner ? (b.winner === me.id ? 'That one is yours. Next game coming up.' : \`\${findPlayer(players, b.winner).name} wins that one. Next game coming up.\`) : 'The grid is full. Nobody wins, so play it again.')
    : \`\${findPlayer(players, b.turn).name} is choosing a slot.\`
  return (
    <div className="flex flex-1 flex-col gap-3">
      <div className="mx-auto w-full max-w-[24rem]">
        <div className="grid h-12 grid-cols-7 px-1.5">{Array.from({ length: COLS }, (_, c) => <div key={c} className="grid place-items-center">{slot === c && <svg viewBox="-50 -50 100 100" className="pop h-10 w-10">{checkerOf(me)}</svg>}</div>)}</div>
        <div className="grid grid-cols-7 rounded-2xl p-1.5 shadow-xl" style={{ background: TEAL, outline: '3px solid #fff1d0' }}>
          {Array.from({ length: COLS }, (_, c) => (
            <button key={c} type="button" {...(myTurn && open(c) ? { 'data-choice': '' } : {})} disabled={!myTurn || !open(c) || busy} aria-label={\`Slot \${c + 1}\${open(c) || !myTurn ? '' : ', full'}\`} aria-pressed={slot === c} onClick={() => setSlot(c)} className="grid gap-1 rounded-lg p-0.5" style={{ background: slot === c ? '#ffffff38' : undefined }}>
              {Array.from({ length: ROWS }, (_, r) => { const v = b.cells[r * COLS + c]; return <svg key={r} viewBox="-50 -50 100 100" className="block w-full"><circle r="46" fill="#0d3135" />{v !== null && v !== undefined && checkerOf(findPlayer(players, b.seats[v]))}{b.line.includes(r * COLS + c) && <circle r="44" fill="none" stroke="#fff" strokeWidth="10" />}</svg> })}
              <span className="text-center text-sm font-bold text-[#fff1d0]">{c + 1}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="mt-auto grid min-h-16 content-center">
        {myTurn ? <button data-move className="btn btn-main w-full py-3.5 text-lg" disabled={slot === null || busy} onClick={() => slot !== null && act({ type: 'drop', column: slot })}>{slot === null ? 'Tap a slot' : \`Drop into slot \${slot + 1}\`}</button> : <Waiting>{say}</Waiting>}
      </div>
    </div>
  )
}
`;export{e as default};