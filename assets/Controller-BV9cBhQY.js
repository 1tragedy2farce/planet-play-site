var e=`import { useState } from 'react'
import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { columns, look, moves, next, sideOf, SPACES, type Action, type Public } from './engine'
import { Bird, lean, Rock, spot } from './pieces'

/** The arrows as they sit around a marble, row by row. */
const ARROWS: [number, string][] = [[3, 'Left'], [4, 'Up left'], [5, 'Up right'], [0, 'Right'], [1, 'Down right'], [2, 'Down left']]
const W = 1010, H = 900
/** The same board as on the TV. Tap one, two or three marbles in a line, then an arrow. */
export function Controller(p: ControllerProps<Public, object, Action>) { return <Turn key={p.board.turns} {...p} /> }
function Turn({ board: b, me, players, myTurn, busy, act }: ControllerProps<Public, object, Action>) {
  const [line, setLine] = useState<number[]>([])
  const [dir, setDir] = useState<number | null>(null)
  const side = sideOf(b, me.id)
  const can = myTurn && !busy
  const move = line.length && dir !== null ? look(b.cells, line, dir) : null
  const fine = move && typeof move !== 'string' ? move : null
  const free = (d: number) => line.length > 0 && typeof look(b.cells, line, d) !== 'string'
  const all = columns(b.cells, side)
  const tap = (c: number) => {
    if (b.cells[c] === side) {
      setDir(null)
      if (line.includes(c)) { const rest = line.filter((x) => x !== c); return setLine(all.some((l) => l.join() === rest.join()) ? rest : [c]) }
      const longer = all.filter((l) => l.includes(c) && line.length > 0 && line.every((x) => l.includes(x))).sort((x, y) => x.length - y.length)[0]
      return setLine(longer ?? [c])
    }
    // A space beside the column works as an arrow.
    const ways = [0, 1, 2, 3, 4, 5].filter((d) => free(d) && line.some((m) => next(m, d) === c))
    if (ways.length) setDir(ways[(ways.indexOf(dir ?? -1) + 1) % ways.length]!)
  }
  const arrow = (d: number, s: number) => { const v = lean(d); return \`rotate(\${(Math.atan2(v.y, v.x) * 180) / Math.PI}) scale(\${s})\` }
  const birds = b.order[1 - side]! && (side ? 'puffin' : 'gull')
  const label = !line.length ? 'Tap your marbles' : dir === null ? 'Tap an arrow' : !fine ? '' : fine.off ? \`Push a \${birds} off\` : fine.pushed.length ? \`Push \${fine.pushed.length === 1 ? \`a \${birds}\` : \`\${fine.pushed.length} \${birds}s\`}\` : fine.kind === 'side-step' ? 'Side-step' : 'Move'
  const stuck = line.length > 0 && !ARROWS.some(([d]) => free(d))
  return (
    <div className="flex flex-1 flex-col gap-2">
      <p className="text-center font-bold leading-tight" role="status">{b.ending ? b.ending.reason : \`You play the \${side ? 'gulls' : 'puffins'}. \${b.lost[1 - side]} of \${b.config.goal} pushed off\`}</p>
      <div className="relative -mx-3 self-stretch" style={{ aspectRatio: \`\${W}/\${H}\` }}>
        <svg viewBox={\`\${-W / 2} \${-H / 2 + 6} \${W} \${H}\`} className="absolute inset-0 h-full w-full">
          <Rock faint />
          {b.last && [...b.last.marbles].map((c) => <circle key={c} cx={spot(c).x} cy={spot(c).y} r="41" fill="none" stroke="#FFF3C9" strokeWidth="6" strokeDasharray="10 11" />)}
          {b.cells.map((s, c) => s !== null && <g key={c} transform={\`translate(\${spot(c).x} \${spot(c).y})\`}>{line.includes(c) && <circle r="53" fill="#FFD75E" stroke="#fff" strokeWidth="5" />}<Bird side={s} /></g>)}
          {fine && [...fine.marbles, ...fine.pushed].map((c) => { const p = spot(c), v = lean(fine.dir); const mine = fine.marbles.includes(c); return <g key={c} transform={\`translate(\${p.x + v.x / 2} \${p.y + v.y / 2}) \${arrow(fine.dir, 1)}\`}><path d="M-30 -10 H4 V-26 L36 0 L4 26 V10 H-30Z" fill={mine ? '#FFD75E' : '#fff'} stroke="#20272d" strokeWidth="6" strokeLinejoin="round" /></g> })}
        </svg>
        {can && SPACES.map((_, c) => { const { x, y } = spot(c); return <button key={c} type="button" data-choice aria-label={\`Space \${c + 1}\${b.cells[c] === null ? ', free' : b.cells[c] === side ? ', yours' : ', theirs'}\`} aria-pressed={line.includes(c)} onClick={() => tap(c)} className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ left: \`\${((x + W / 2) / W) * 100}%\`, top: \`\${((y + H / 2 - 6) / H) * 100}%\`, width: '10.4%', height: '11.6%' }} /> })}
      </div>
      <div className="mt-auto grid min-h-[7.4rem] content-end gap-2">
        {!myTurn ? <Waiting>{b.ending ? 'Look at the TV.' : \`\${findPlayer(players, b.turn).name} is lining up a push.\`}</Waiting> : <>
          <div className="grid grid-cols-6 gap-1.5">
            {ARROWS.map(([d, way]) => <button key={d} type="button" data-choice className={\`btn \${dir === d ? 'btn-soft' : 'btn-line'} !px-0 py-2\`} disabled={!free(d) || busy} aria-pressed={dir === d} aria-label={way} onClick={() => setDir(d)}><svg viewBox="-40 -40 80 80" className="h-7 w-7"><path transform={arrow(d, 1)} d="M-32 -9 H4 V-27 L35 0 L4 27 V9 H-32Z" fill="currentColor" /></svg></button>)}
          </div>
          <button data-move className="btn btn-main w-full py-3.5 text-lg" disabled={!fine || busy} onClick={() => fine && act({ type: 'move', marbles: fine.marbles, dir: fine.dir })}>{stuck ? 'These cannot move' : label}</button>
        </>}
        {myTurn && !line.length && !moves(b.cells, side).length && <p className="text-center">No move is left.</p>}
      </div>
    </div>
  )
}
`;export{e as default};