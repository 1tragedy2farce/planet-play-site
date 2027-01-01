var e=`import { useState } from 'react'
import { plural } from '../../../shared/game'
import { colourOf } from '../../../shared/protocol'
import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { reach, type Action, type Public } from './engine'
import { CREAM, DEEP, GOLD, Marble, TIN } from './pieces'
import { HOLES, NEXT, POINTS } from './star'

/** The star turned so that your point is at the bottom. Tap a marble, tap a hole, then move. */
export function Controller(p: ControllerProps<Public, object, Action>) { return <Turn key={\`\${p.board.round}\${p.board.turn}\`} {...p} /> }
function Turn({ board: b, legal, me, players, myTurn, busy, act }: ControllerProps<Public, object, Action>) {
  const [from, setFrom] = useState<number | null>(null)
  const [to, setTo] = useState<number | null>(null)
  const home = b.home[me.id] ?? 0
  const t = (home * Math.PI) / 3
  const at = (h: number) => { const x = HOLES[h]!.x, y = HOLES[h]!.y * Math.sqrt(3); return { x: x * Math.cos(t) + y * Math.sin(t), y: -x * Math.sin(t) + y * Math.cos(t) } }
  const ways = from === null ? null : reach(b.holes, from)
  const movable = new Set(legal.flatMap((a) => (a.type === 'move' ? [a.from] : [])))
  const path = to === null ? [] : ways!.get(to)!
  const jumps = from !== null && to !== null && !NEXT[from]!.includes(to) ? path.length - 1 : 0
  const colour = (id: string) => findPlayer(players, id).colour
  const goal = POINTS[(home + 3) % 6]!
  const [W, H] = [26, 29.8]
  return (
    <div className="flex flex-1 flex-col gap-2">
      <p className="flex items-center justify-center gap-2 font-bold" role="status"><svg viewBox="-50 -50 104 106" className="h-7 w-7"><Marble colour={me.colour} /></svg>{b.done[me.id] ?? 0} of 10 across{myTurn ? '. Your move' : ''}</p>
      <div className="relative -mx-2 max-w-[27rem] self-center" style={{ width: 'min(calc(100% + 1rem), 27rem, 58dvh)', aspectRatio: \`\${W} / \${H}\` }}>
        <svg viewBox={\`\${-W / 2} \${-H / 2} \${W} \${H}\`} className="absolute inset-0 h-full w-full">
          <path d={Array.from({ length: 12 }, (_, i) => { const r = i % 2 ? 8.7 : 14.85, a = Math.PI / 2 + (i * Math.PI) / 6; return \`\${i ? 'L' : 'M'}\${r * Math.cos(a)} \${r * Math.sin(a)}\` }).join('') + 'Z'} fill={TIN} stroke={GOLD} strokeWidth=".25" strokeLinejoin="round" />
          {HOLES.map((_, h) => <circle key={h} cx={at(h).x} cy={at(h).y} r=".55" fill={DEEP} stroke={goal.includes(h) ? colourOf(me.colour).hex : '#3d8289'} strokeWidth=".16" />)}
          {path.slice(1).map((h, i) => <path key={h} d={\`M\${at(path[i]!).x} \${at(path[i]!).y} L\${at(h).x} \${at(h).y}\`} stroke={CREAM} strokeWidth=".3" strokeDasharray=".1 .6" strokeLinecap="round" />)}
        </svg>
        {HOLES.map((_, h) => {
          const id = b.holes[h]
          const goes = !!ways?.has(h)
          const own = id === me.id && movable.has(h)
          const can = myTurn && !busy && (goes || own)
          const { x, y } = at(h)
          const show = h === to ? me.id : h === from && to !== null ? null : id
          if (!show && !can) return null
          return (
            <button key={h} type="button" {...(can ? { 'data-choice': '' } : {})} disabled={!can} aria-pressed={h === from || h === to} aria-label={id ? \`Marble of \${findPlayer(players, id).name}, hole \${h + 1}\` : \`Hole \${h + 1}\`}
              onClick={() => { if (goes) setTo(h); else { setFrom(h); setTo(null) } }} className="absolute grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full" style={{ left: \`\${(x / W + 0.5) * 100}%\`, top: \`\${(y / H + 0.5) * 100}%\`, width: \`\${200 / W}%\`, aspectRatio: '1', boxShadow: h === from || h === to ? \`0 0 0 .16rem \${CREAM}\` : undefined }}>
              {show ? <svg viewBox="-50 -50 104 106" className="h-full w-full"><Marble colour={colour(show)} /></svg> : b.config.hints ? <span className="h-[52%] w-[52%] rounded-full" style={{ background: GOLD }} /> : null}
            </button>
          )
        })}
      </div>
      <div className="mt-auto grid min-h-14 content-end">
        {!myTurn ? <Waiting>{findPlayer(players, b.turn).name} is moving.</Waiting>
          : legal[0]?.type === 'pass' ? <button data-move className="btn btn-main w-full py-3 text-lg" disabled={busy} onClick={() => act({ type: 'pass' })}>No move possible, pass</button>
            : <button data-move className="btn btn-main w-full py-3 text-lg" disabled={to === null || busy} onClick={() => from !== null && to !== null && act({ type: 'move', from, to })}>{from === null ? 'Tap one of your marbles' : to === null ? 'Tap a hole' : jumps ? \`Make \${plural(jumps, 'jump')}\` : 'Hop here'}</button>}
      </div>
    </div>
  )
}
`;export{e as default};