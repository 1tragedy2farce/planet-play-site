var e=`import { useState } from 'react'
import { plural } from '../../../shared/game'
import { colourOf } from '../../../shared/protocol'
import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { targets, trouble, xy, type Action, type Fence, type Public } from './engine'
import { Field, Hurdle, mid, PITCH, Sheep, SQ } from './pieces'

const SIZE = 9 * PITCH - 14
const WAY = ['the top', 'the right', 'the bottom', 'the left']
/** The same field as on the TV. Tap a square to walk there, or switch to fences and tap a corner between squares. */
export function Controller(p: ControllerProps<Public, object, Action>) { return <Turn key={p.board.turns} {...p} /> }
function Turn({ board: b, me, players, myTurn, busy, act }: ControllerProps<Public, object, Action>) {
  const [mode, setMode] = useState<'move' | 'fence'>('move')
  const [to, setTo] = useState<number | null>(null)
  const [fence, setFence] = useState<Fence | null>(null)
  const can = myTurn && !busy
  const go = myTurn ? targets(b, me.id) : []
  const left = b.left[me.id]!
  const why = fence && trouble(b, fence)
  const pct = (n: number) => \`\${((n + 14) / (SIZE + 28)) * 100}%\`
  const tapPost = (x: number, y: number) => setFence((f) => (f && f.x === x && f.y === y ? { ...f, dir: f.dir === 'h' ? 'v' : 'h' } : { x, y, dir: trouble(b, { x, y, dir: 'h' }) && !trouble(b, { x, y, dir: 'v' }) ? 'v' : 'h' }))
  return (
    <div className="flex flex-1 flex-col gap-2.5">
      <p className="text-center font-bold leading-tight" role="status">{b.winner ? 'The field is crossed.' : \`Get to \${WAY[b.side[me.id]!]}. \${plural(b.steps[me.id]!, 'step')} to go\`}</p>
      <div className="relative -mx-2 aspect-square self-stretch">
        <svg viewBox={\`-14 -14 \${SIZE + 28} \${SIZE + 28}\`} className="absolute inset-0 h-full w-full">
          <Field />
          <rect {...[{ x: 0, y: -12, width: SIZE, height: 12 }, { x: SIZE, y: 0, width: 12, height: SIZE }, { x: 0, y: SIZE, width: SIZE, height: 12 }, { x: -12, y: 0, width: 12, height: SIZE }][b.side[me.id]!]!} fill={colourOf(me.colour).hex} />
          {mode === 'move' && go.map((c) => { const { x, y } = xy(c); return <rect key={c} x={x * PITCH} y={y * PITCH} width={SQ} height={SQ} rx="11" fill={to === c ? '#fff' : '#fff8'} stroke="#fff" strokeWidth="6" /> })}
          {b.fences.map((f) => <Hurdle key={\`\${f.x},\${f.y}\`} f={f} />)}
          {b.order.map((id) => { const { x, y } = xy(id === me.id && to !== null && mode === 'move' ? to : b.at[id]!); return <g key={id} transform={\`translate(\${mid(x)} \${mid(y)}) scale(1.08)\`}><Sheep p={findPlayer(players, id)} /></g> })}
          {mode === 'fence' && fence && <Hurdle f={fence} ghost={why ? 'no' : 'yes'} />}
        </svg>
        {mode === 'move' && go.map((c) => { const { x, y } = xy(c); return <button key={c} type="button" data-choice disabled={!can} aria-pressed={to === c} aria-label={\`Column \${x + 1}, row \${y + 1}\`} onClick={() => setTo(c)} className="absolute" style={{ left: pct(x * PITCH - 7), top: pct(y * PITCH - 7), width: pct(PITCH - 14), height: pct(PITCH - 14) }} /> })}
        {mode === 'fence' && can && Array.from({ length: 64 }, (_, i) => { const x = i % 8, y = Math.floor(i / 8); return <button key={i} type="button" data-choice aria-label={\`Fence at column \${x + 1}, row \${y + 1}\`} onClick={() => tapPost(x, y)} className="absolute" style={{ left: pct(mid(x)), top: pct(mid(y)), width: pct(PITCH - 14), height: pct(PITCH - 14) }}>{!b.fences.some((f) => f.x === x && f.y === y) && !(fence?.x === x && fence.y === y) && <span className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/70" />}</button> })}
      </div>
      <div className="mt-auto grid min-h-[6.6rem] content-end gap-2">
        {!myTurn ? <Waiting>{b.winner ? 'Look at the TV.' : \`\${findPlayer(players, b.turn).name} is thinking.\`}</Waiting> : <>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" data-choice className={\`btn \${mode === 'move' ? 'btn-soft' : 'btn-line'} py-2.5\`} aria-pressed={mode === 'move'} onClick={() => setMode('move')}>Move</button>
            <button type="button" data-choice className={\`btn \${mode === 'fence' ? 'btn-soft' : 'btn-line'} py-2.5\`} aria-pressed={mode === 'fence'} disabled={!left} onClick={() => setMode('fence')}>{left ? \`Fence (\${left} left)\` : 'No fences left'}</button>
          </div>
          {mode === 'move' ? (go.length ? <button data-move className="btn btn-main w-full py-3.5 text-lg" disabled={to === null || busy} onClick={() => to !== null && act({ type: 'move', to })}>{to === null ? 'Tap a white square' : 'Move here'}</button> : left ? <p className="py-3 text-center font-bold">Your sheep is stuck. Put up a fence.</p> : <button data-move className="btn btn-main w-full py-3.5 text-lg" disabled={busy} onClick={() => act({ type: 'pass' })}>Pass, you cannot move</button>)
            : <button data-move className="btn btn-main w-full flex-col !gap-0.5 py-2.5 !whitespace-normal leading-tight" disabled={!fence || !!why || busy} onClick={() => fence && act({ type: 'fence', ...fence })}>{!fence ? 'Tap between four squares' : why ? why : 'Put the fence here'}{fence && <span className="block text-sm font-normal">Tap it again to turn it</span>}</button>}
        </>}
      </div>
    </div>
  )
}
`;export{e as default};