var e=`import { useState } from 'react'
import { plural } from '../../../shared/game'
import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { box, scoreOf, type Action, type Public } from './engine'
import { Domino, halves, Plot, Q, Realm, type Put } from './pieces'

type Props = ControllerProps<Public, object, Action>
export function Controller(p: Props) { return <Turn key={\`\${p.board.game}-\${p.board.phase}-\${p.board.round}-\${p.board.step}-\${p.board.turn}-\${p.board.queue.length}\`} {...p} /> }
/** Your kingdom. Tap a bright square to try the domino there, and again for the next way it fits. */
function Turn({ board: b, me, players, legal, myTurn, busy, act }: Props) {
  const [slot, setSlot] = useState<number | null>(null)
  const [cell, setCell] = useState<{ x: number; y: number; k: number } | null>(null)
  const land = b.lands[me.id]!, score = b.scores[me.id]!, lost = b.discards[me.id]!
  const can = myTurn && !busy
  const picking = myTurn && (b.phase === 'first' || b.phase === 'pick')
  const placing = myTurn && b.phase === 'place' && b.hand !== null
  const ways: Put[] = placing ? legal.flatMap((a) => (a.type === 'place' ? [{ domino: b.hand!, x: a.x, y: a.y, turn: a.turn }] : [])) : []
  const covers = (x: number, y: number) => ways.filter((w) => halves(w).some((h) => h.x === x && h.y === y))
  const open = new Map(ways.flatMap((w) => halves(w).map((h) => [\`\${h.x},\${h.y}\`, { x: h.x, y: h.y }])))
  const here = cell ? covers(cell.x, cell.y) : []
  const put = cell ? here[cell.k % here.length] : undefined
  const gain = put ? scoreOf(b.config, b.size, [...land, ...halves(put).map((h) => ({ ...h, domino: put.domino }))], lost).total - score.total : 0
  const e = box([...land, ...open.values()])
  const w = Math.max(5, e.x1 - e.x0 + 1), h = Math.max(placing || picking ? 4 : 5, e.y1 - e.y0 + 1)
  const x0 = e.x0 - (w - (e.x1 - e.x0 + 1)) / 2, y0 = e.y0 - (h - (e.y1 - e.y0 + 1)) / 2
  const free = b.next.flatMap((o, i) => (o.king ? [] : [i]))
  const status = b.phase === 'done' ? 'Your kingdom is complete' : b.phase === 'between' ? \`Round \${b.game} is over\` : picking ? (b.phase === 'first' ? 'Put your king on a domino' : 'Now choose your next domino') : placing ? (ways.length ? 'Tap a bright square for your domino' : 'This domino fits nowhere') : \`\${plural(score.total, 'point')} so far\`
  return (
    <div className="flex flex-1 flex-col gap-2">
      <p className="text-center font-bold leading-tight" role="status">{status}</p>
      {picking && <div className="grid grid-cols-2 gap-2">{b.next.map((o, i) => <button key={o.domino} type="button" data-choice disabled={!can || o.king !== null} aria-pressed={slot === i} aria-label={\`Domino \${o.domino + 1}\`} onClick={() => setSlot(i)} className={\`relative rounded-lg p-1 \${slot === i ? 'bg-(--color-gold)' : 'bg-(--chip)'} \${o.king ? 'opacity-40' : ''}\`}><svg viewBox={\`-3 -3 \${Q * 2 + 6} \${Q + 8}\`} className="block w-full"><Domino n={o.domino} /></svg><span className="absolute bottom-1 right-1 rounded-tl bg-[#F3E6C4] px-1 text-xs font-bold text-[#3F2E22]">{o.king ? findPlayer(players, o.king).name.slice(0, 9) : o.domino + 1}</span></button>)}</div>}
      <div className="flex min-h-0 flex-1 items-center justify-center">
        <div className="relative w-full" style={{ aspectRatio: \`\${w}/\${h}\`, maxWidth: \`\${Math.min(24, ((picking ? 13.5 : 19.5) * w) / h)}rem\` }}>
          <svg viewBox={\`\${x0 * Q} \${y0 * Q} \${w * Q} \${h * Q}\`} className="absolute inset-0 h-full w-full overflow-visible">
            {placing && [...open.values()].map((c) => <rect key={\`\${c.x},\${c.y}\`} x={c.x * Q + 4} y={c.y * Q + 4} width={Q - 8} height={Q - 8} rx="8" fill="#ffffff40" stroke="#FFF3C4" strokeWidth="5" strokeDasharray="14 9" />)}
            <Realm land={land} colour={me.colour} />
            {put && (() => { const pair = halves(put), x = Math.min(...pair.map((q) => q.x)), y = Math.min(...pair.map((q) => q.y)); return <g>{pair.map((q, i) => <g key={i} transform={\`translate(\${q.x * Q} \${q.y * Q})\`}><Plot land={q.land} crowns={q.crowns} /></g>)}<rect x={x * Q} y={y * Q} width={Q * (put.turn % 2 ? 1 : 2)} height={Q * (put.turn % 2 ? 2 : 1)} fill="none" stroke="#FFE08A" strokeWidth="9" /></g> })()}
          </svg>
          {placing && can && [...open.values()].map((c) => <button key={\`\${c.x},\${c.y}\`} type="button" data-choice aria-label={\`Square \${c.x - e.x0 + 1} across, \${c.y - e.y0 + 1} down\`} onClick={() => setCell((o) => (o && o.x === c.x && o.y === c.y ? { ...o, k: o.k + 1 } : { ...c, k: 0 }))} className="absolute" style={{ left: \`\${((c.x - x0) / w) * 100}%\`, top: \`\${((c.y - y0) / h) * 100}%\`, width: \`\${100 / w}%\`, height: \`\${100 / h}%\` }} />)}
        </div>
      </div>
      <div className="mt-auto grid gap-2">
        {!myTurn ? <><Waiting>{b.phase === 'done' ? 'Look at the TV.' : b.phase === 'between' ? \`\${findPlayer(players, b.turn!).name} starts the next round.\` : \`\${findPlayer(players, b.turn!).name} is \${b.phase === 'place' ? 'building' : 'choosing a domino'}.\`}</Waiting>{lost > 0 && <p className="text-center text-sm">{plural(lost, 'domino', 'dominoes')} without a place</p>}</>
          : b.phase === 'between' ? <button data-move className="btn btn-main w-full py-3.5 text-lg" disabled={busy} onClick={() => act({ type: 'next' })}>Start round {b.game + 1} of 3</button>
            : picking ? <button data-move className="btn btn-main w-full py-3 text-lg" disabled={slot === null || busy} onClick={() => slot !== null && act({ type: 'pick', slot })}>{slot === null ? (free.length === 1 ? 'Tap the last domino' : 'Tap a domino') : 'Put my king here'}</button>
              : ways.length ? <>
                <div className="flex items-center gap-3"><svg viewBox={\`-3 -3 \${Q * 2 + 6} \${Q + 8}\`} className="w-28 shrink-0" role="img" aria-label={\`Domino \${b.hand! + 1}\`}><Domino n={b.hand!} /></svg><button type="button" data-choice className="btn btn-line flex-1 py-2.5" disabled={here.length < 2 || busy} onClick={() => setCell((o) => o && { ...o, k: o.k + 1 })}>{here.length > 1 ? \`Turn it (\${(cell!.k % here.length) + 1} of \${here.length})\` : 'Turn it'}</button></div>
                <button data-move className="btn btn-main w-full py-3 text-lg" disabled={!put || busy} onClick={() => put && act({ type: 'place', x: put.x, y: put.y, turn: put.turn })}>{put ? \`Lay it here\${gain ? \`, \${gain > 0 ? '+' : '−'}\${plural(Math.abs(gain), 'point')}\` : ''}\` : 'Choose a square'}</button>
              </> : <><svg viewBox={\`-3 -3 \${Q * 2 + 6} \${Q + 8}\`} className="mx-auto w-32"><Domino n={b.hand!} /></svg><button data-move className="btn btn-main w-full py-3 text-lg" disabled={busy} onClick={() => act({ type: 'discard' })}>Discard it</button></>}
      </div>
    </div>
  )
}
`;export{e as default};