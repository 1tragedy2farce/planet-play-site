var e=`import { useState } from 'react'
import { plural } from '../../../shared/game'
import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { between, dark, isKing, SIDE, sideOf, squareName, type Action, type Public, type Side } from './engine'
import { CREAM, Man, NAVY } from './pieces'

/** Your side of the board. Tap a checker, tap each square it goes to, then move it. */
export function Controller(p: ControllerProps<Public, object, Action>) {
  return <Turn key={\`\${p.board.turn}\${p.board.cells.join('')}\`} {...p} />
}
function Turn({ board: b, legal, me, players, myTurn, busy, act }: ControllerProps<Public, object, Action>) {
  const side = b.sides.indexOf(me.id) as Side
  const [path, setPath] = useState<number[]>([])
  const fits = (way: number[], start: number[]) => start.every((q, i) => way[i] === q)
  const ways = legal.filter((a) => fits(a.path, path))
  const next = new Set(ways.flatMap((a) => (a.path.length > path.length ? [a.path[path.length]!] : [])))
  const full = path.length > 1 && ways.some((a) => a.path.length === path.length)
  const jump = path.length > 1 && Math.abs(path[1]! - path[0]!) > 9
  const gone = jump ? path.slice(1).map((q, i) => between(path[i]!, q)) : []
  const here = path.at(-1)
  const lift = path.length ? b.cells[path[0]!]! : 0
  const tap = (q: number) => setPath(path.length && next.has(q) ? [...path, q] : q === path[0] ? [] : [q])
  return (
    <div className="flex flex-1 flex-col gap-3">
      <div className="flex items-center justify-center gap-2.5 text-lg font-bold" role="status"><svg viewBox="-46 -46 92 98" className="h-9 w-9"><Man side={side} /></svg>{myTurn ? (b.must ? 'You can jump, so you must' : 'Your move') : \`You are \${SIDE[side]}\`}</div>
      <div className="mx-auto grid aspect-square w-full max-w-[25rem] shadow-xl" style={{ gridTemplateColumns: 'repeat(8, 1fr)', outline: \`5px solid \${NAVY}\` }}>
        {Array.from({ length: 64 }, (_, i) => {
          const q = side ? i : 63 - i
          const c = q === here ? lift : q === path[0] || gone.includes(q) ? 0 : b.cells[q]!
          const goal = path.length > 0 && next.has(q)
          const start = legal.some((a) => a.path[0] === q)
          const can = myTurn && !busy && (goal || start)
          return (
            <button key={q} type="button" {...(can && !(full && !goal) ? { 'data-choice': '' } : {})} disabled={!can} aria-label={dark(q) ? \`\${squareName(q)}\${c ? \`, \${SIDE[sideOf(c)!].toLowerCase()}\${isKing(c) ? ' king' : ''}\` : ''}\` : 'light square'} aria-pressed={path.includes(q)} onClick={() => tap(q)}
              className="relative grid aspect-square place-items-center" style={{ background: path.includes(q) ? '#e9b23f' : b.last?.path.includes(q) && !path.length ? '#c96a4c' : dark(q) ? '#a83a30' : '#f2dfb8' }}>
              {c !== 0 && <svg viewBox="-47 -56 94 106" className="h-full w-full"><Man side={sideOf(c)!} king={isKing(c)} /></svg>}
              {b.config.hints && (goal ? <span className="absolute h-[34%] w-[34%] rounded-full" style={{ background: CREAM }} /> : myTurn && !path.length && start && <span className="absolute inset-[2%] rounded-full border-[3px]" style={{ borderColor: '#ffd36b' }} />)}
            </button>
          )
        })}
      </div>
      <div className="mt-auto grid min-h-16 content-center">
        {myTurn ? <button data-move className="btn btn-main w-full py-3.5 text-lg !whitespace-normal" disabled={!full || busy} onClick={() => act({ type: 'move', path })}>{full ? (jump ? \`Jump \${plural(gone.length, 'checker')}\` : \`Move to \${squareName(here!)}\`) : path.length > 1 ? 'Keep jumping' : path.length ? 'Tap where it goes' : 'Tap a checker'}</button>
          : <Waiting>{findPlayer(players, b.sides[b.turn]).name} is {b.must ? 'about to jump' : 'thinking'}.</Waiting>}
      </div>
    </div>
  )
}
`;export{e as default};