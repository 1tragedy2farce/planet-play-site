var e=`import { useEffect, useRef, useState } from 'react'
import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { BUGS, INFO, type Action, type Bug, type Cell, type Public } from './engine'
import { frame, hexagon, LIGHT, Pile, R, spot, Tile } from './pieces'

type Props = ControllerProps<Public, object, Action>
type Pick = { bug: Bug } | { from: Cell } | null
export function Controller(p: Props) { return <Turn key={\`\${p.board.taken}-\${p.board.offer}\`} {...p} /> }
/** Tap a new bug below or one on the map, then a bright space. */
function Turn({ board: b, me, players, legal, myTurn, busy, act }: Props) {
  const [pick, setPick] = useState<Pick>(null)
  const [to, setTo] = useState<Cell | null>(null)
  const box = useRef<HTMLDivElement>(null)
  const side = b.sides[0] === me.id ? 0 : 1
  const can = myTurn && !busy && b.offer === null
  const f = frame(b.hive)
  const px = Math.max(296 / f.w, 0.36)
  useEffect(() => { const e = box.current; if (e) e.scrollTo((e.scrollWidth - e.clientWidth) / 2, (e.scrollHeight - e.clientHeight) / 2) }, [])
  const movers = new Set(legal.flatMap((a) => (a.type === 'move' || a.type === 'lift' ? [a.from] : [])))
  const now = pick && 'bug' in pick ? legal.filter((a) => a.type === 'place' && a.bug === pick.bug) : pick ? legal.filter((a) => (a.type === 'move' || a.type === 'lift') && a.from === pick.from) : []
  const cell = (a: Action) => (a.type === 'place' ? a.at : a.type === 'move' || a.type === 'lift' ? a.to : null)
  const targets = [...new Set(now.flatMap((a) => cell(a) ?? []))]
  const chosen = to ? now.find((a) => cell(a) === to && a.type === 'move') ?? now.find((a) => cell(a) === to) : undefined
  const bug = pick ? ('bug' in pick ? pick.bug : b.hive[pick.from]?.at(-1)!.bug) : null
  const pass = legal.some((a) => a.type === 'pass')
  const other = findPlayer(players, b.sides[1 - side]!).name
  const choose = (p: Pick) => { setPick(p); setTo(null) }
  const names = Object.fromEntries(Object.entries(b.hive).map(([c, p]) => [c, \`\${LIGHT[p.at(-1)!.side]} \${INFO[p.at(-1)!.bug].name}\`]))
  const line = b.over ? (b.over.winner === null ? 'A draw' : b.over.winner === side ? 'You win!' : 'The game is over') : b.offer !== null && myTurn ? \`\${other} offers a draw\` : !myTurn ? \`You play \${LIGHT[side]}\` : pass ? 'You can neither place nor move' : b.mustQueen ? 'Your Queen Bee has to come in now' : bug ? INFO[bug].moves : movers.size ? 'Place a new bug or tap one to move' : 'Choose a bug to place'
  return (
    <div className="flex flex-1 flex-col gap-2">
      <p className="flex min-h-10 items-center justify-center text-center font-bold leading-tight" role="status">{line}</p>
      <div ref={box} className="-mx-2.5 max-h-[46dvh] min-h-0 overflow-auto rounded-xl border-2 border-(--edge) bg-(--row)" style={{ maxHeight: 'max(236px, 44dvh)' }}>
        <div className="relative mx-auto" style={{ width: f.w * px, height: f.h * px }}>
          <svg viewBox={\`\${f.x} \${f.y} \${f.w} \${f.h}\`} className="absolute inset-0 h-full w-full">
            {targets.map((c) => <path key={c} d={hexagon(R - 5)} transform={\`translate(\${spot(c).x} \${spot(c).y})\`} fill={to === c ? '#F0B65A' : '#F0B65A3d'} stroke="#F0B65A" strokeWidth="5" strokeDasharray={to === c ? undefined : '10 8'} />)}
            {Object.entries(b.hive).sort(([x], [y]) => spot(x).y - spot(y).y).map(([c, pile]) => { const up = pile.length - 1, on = pick && 'from' in pick && pick.from === c, ring = on || targets.includes(c) || (can && !pick && movers.has(c)); return <g key={c} transform={\`translate(\${spot(c).x} \${spot(c).y})\`}><Pile pile={pile} />{ring && <path d={hexagon(R)} transform={\`translate(\${up * 5} \${-up * 16})\`} fill={to === c ? '#F0B65A80' : 'none'} stroke={on ? '#fff' : '#F0B65A'} strokeWidth={on ? 8 : 5} strokeLinejoin="round" />}{b.last?.to === c && !pick && !movers.has(c) && <path d={hexagon(R)} transform={\`translate(\${up * 5} \${-up * 16})\`} fill="none" stroke="#ffffff90" strokeWidth="4" strokeDasharray="4 9" />}</g> })}
          </svg>
          {can && [...new Set([...targets, ...movers])].map((c) => { const goal = targets.includes(c), { x, y } = spot(c); return <button key={c} type="button" data-choice aria-pressed={goal ? to === c : !!pick && 'from' in pick && pick.from === c} aria-label={goal ? \`Space \${c}\${names[c] ? \`, on top of \${names[c]}\` : ''}\` : \`\${names[c]} at \${c}\`} onClick={() => (goal ? setTo(c) : choose({ from: c }))} className="absolute rounded-full" style={{ left: (x - f.x - R * 0.86) * px, top: (y - f.y - R * 0.9) * px, width: R * 1.72 * px, height: R * 1.8 * px }} /> })}
        </div>
      </div>
      <div className="mt-auto grid gap-2">
        {!b.over && b.offer === null && (
          <div className="grid grid-flow-col gap-1" style={{ gridAutoColumns: 'minmax(0, 1fr)' }}>
            {BUGS.filter((x) => b.reserve[side][x] > 0).map((x) => { const open = can && legal.some((a) => a.type === 'place' && a.bug === x), on = !!pick && 'bug' in pick && pick.bug === x; const body = <><svg viewBox="-52 -52 104 112" className="w-full max-w-13"><Tile piece={{ bug: x, side }} /></svg><b className="text-xs">× {b.reserve[side][x]}</b></>; return open ? <button key={x} type="button" data-choice aria-pressed={on} aria-label={\`New \${INFO[x].name}, \${b.reserve[side][x]} left\`} onClick={() => choose({ bug: x })} className={\`grid justify-items-center rounded-lg border-2 px-0.5 py-1 \${on ? 'border-(--color-gold) bg-(--quiet)' : 'border-(--edge) bg-(--chip)'}\`}>{body}</button> : <div key={x} className="grid justify-items-center px-0.5 py-1.5 opacity-55">{body}</div> })}
          </div>
        )}
        {b.over ? <Waiting>Look at the TV.</Waiting> : !myTurn ? <Waiting>{b.offer !== null ? \`\${other} thinks about your offer.\` : \`\${other} is thinking.\`}</Waiting>
          : b.offer !== null ? <div className="grid grid-cols-2 gap-2"><button data-move className="btn btn-line py-3" disabled={busy} onClick={() => act({ type: 'decline' })}>Play on</button><button data-move className="btn btn-main py-3" disabled={busy} onClick={() => act({ type: 'accept' })}>Agree to a draw</button></div>
            : <div className="flex gap-2">
              {legal.some((a) => a.type === 'offer') && !pick && <button data-move className="btn btn-line py-3 text-sm" disabled={busy} onClick={() => act({ type: 'offer' })}>Offer a draw</button>}
              {pass ? <button data-move className="btn btn-main flex-1 py-3" disabled={busy} onClick={() => act({ type: 'pass' })}>Pass</button>
                : <button data-move className="btn btn-main min-w-0 flex-1 !px-2 py-3 !whitespace-normal leading-tight" disabled={!chosen || busy} onClick={() => chosen && act(chosen)}>{!bug ? 'Tap a bug' : !chosen ? 'Tap a bright space' : \`\${chosen.type === 'place' ? 'Place' : chosen.type === 'lift' ? 'Lift' : 'Move'} the \${INFO[bug].name} \${b.hive[to!] ? 'on top' : 'here'}\`}</button>}
            </div>}
      </div>
    </div>
  )
}
`;export{e as default};