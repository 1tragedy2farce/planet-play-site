var e=`import { useState } from 'react'
import { plural } from '../../../shared/game'
import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { alive, fate, N, pathOf, STARTS, type Action, type Private, type Public } from './engine'
import { Button, Cloth, CLOTH, corner, Dragon, Sewn, T, Tile, where } from './pieces'
import { least } from './tiles'

type Props = ControllerProps<Public, Private, Action>
const SIZE = CLOTH + 68
const pct = (n: number) => \`\${((n + 34) / SIZE) * 100}%\`
export function Controller(p: Props) { return <Turn key={\`\${p.board.phase}-\${p.board.laid}-\${p.board.turn}\`} {...p} /> }
function Turn({ board: b, mine, me, players, legal, myTurn, busy, act }: Props) {
  const [mark, setMark] = useState<number | null>(null)
  const [hold, setHold] = useState<{ tile: number; turn: number } | null>(null)
  const [give, setGive] = useState<number | null>(null)
  const [take, setTake] = useState<number | null>(null)
  const name = (id: string) => findPlayer(players, id).name
  const can = myTurn && !busy
  const picking = b.phase === 'start'
  const inPlay = alive(b).includes(me.id)
  const spot = b.spots[me.id]
  const laying = b.phase === 'tile' && myTurn && spot
  const trip = laying && hold ? fate(b, me.id, hold.tile, hold.turn) : null
  const ok = hold && legal.some((a) => a.type === 'tile' && a.tile === hold.tile && a.turn === least(hold.tile, hold.turn))
  const warn = !trip || trip.end ? null : trip.met ? \`You and \${name(trip.met)} would both be out\` : ok ? 'Every tile takes you over the edge' : 'That goes over the edge. Try another way'
  const ghost = picking && mark !== null ? STARTS[mark]! : null
  const free = (i: number) => legal.some((a) => a.type === 'start' && a.mark === i)
  const slide = (d: number) => setMark((m) => { let i = m ?? 0; do i = (i + d + 48) % 48; while (!free(i)); return i })
  const tap = (tile: number) => setHold((h) => (h?.tile === tile ? { tile, turn: (h.turn + 1) % 4 } : { tile, turn: 0 }))
  const small = (tile: number, turn: number) => <svg viewBox={\`0 0 \${T} \${T}\`} className="block w-full"><Tile tile={tile} turn={turn} /></svg>
  return (
    <div className="flex flex-1 flex-col gap-2">
      <p className="text-center font-bold leading-tight" role="status">{b.phase === 'done' ? 'The cloth is finished.' : picking ? (myTurn ? 'Where does your path begin?' : b.starts[me.id] ? 'Your start mark is set' : 'Choose a start mark soon') : !inPlay ? 'Your path is off the cloth. You are out.' : \`Your path crosses \${plural(pathOf(b, me.id).length, 'tile')}\`}</p>
      <div className={\`relative mx-auto aspect-square \${picking ? 'w-full max-w-[24rem]' : 'w-[min(100%,17.2rem)]'}\`}>
        <svg viewBox={\`-34 -34 \${SIZE} \${SIZE}\`} className="absolute inset-0 h-full w-full">
          <Cloth />
          {b.board.map((t, c) => t && <g key={c} transform={\`translate(\${corner(c).x} \${corner(c).y})\`}><Tile tile={t.tile} turn={t.turn} /></g>)}
          {laying && !hold && <rect x={corner(spot.cell).x + 6} y={corner(spot.cell).y + 6} width="138" height="138" rx="10" fill="#ffffff30" stroke="#fff" strokeWidth="9" />}
          {laying && hold && <g transform={\`translate(\${corner(spot.cell).x} \${corner(spot.cell).y})\`}><Tile tile={hold.tile} turn={hold.turn} glow="#4a72c4" /></g>}
          {b.order.map((id) => <Sewn key={id} steps={id === me.id && trip ? [...pathOf(b, id), ...trip.steps] : pathOf(b, id)} colour={findPlayer(players, id).colour} w={id === me.id ? 19 : 12} />)}
          {b.order.filter((id) => b.spots[id] && !(id === me.id && trip)).map((id) => { const { x, y } = where(b.spots[id]!); return <g key={id} transform={\`translate(\${x} \${y})\`}><Button p={findPlayer(players, id)} r={id === me.id ? 40 : 32} /></g> })}
          {trip && (() => { const e = trip.steps[trip.steps.length - 1]!; const { x, y } = where({ cell: e.cell, point: e.to }); return <g transform={\`translate(\${x} \${y})\`}><Button p={me} r={40} out={!trip.end} /></g> })()}
          {ghost && (() => { const { x, y } = where(ghost); return <g transform={\`translate(\${x} \${y})\`}><rect x={corner(ghost.cell).x - x + 6} y={corner(ghost.cell).y - y + 6} width="138" height="138" rx="10" fill="#ffffff30" stroke="#fff" strokeWidth="7" /><Button p={me} r={40} /></g> })()}
        </svg>
        {picking && can && STARTS.map((s, i) => { const { x, y } = where(s); const flat = s.point < 2 || (s.point > 3 && s.point < 6); return free(i) && <button key={i} type="button" data-choice aria-pressed={mark === i} aria-label={\`\${['Top', 'Right', 'Bottom', 'Left'][Math.floor(s.point / 2)]} edge, mark \${(i % (2 * N)) + 1}\`} onClick={() => setMark(i)} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: pct(x + (s.point === 2 || s.point === 3 ? -20 : s.point > 5 ? 20 : 0)), top: pct(y + (s.point < 2 ? 20 : flat ? -20 : 0)), width: flat ? '7.6%' : '14%', height: flat ? '14%' : '7.6%' }} /> })}
      </div>
      {b.phase === 'swap' && myTurn ? (
        <div className="mt-auto grid gap-2">
          <p className="text-center text-sm leading-tight">Swap with the tiles of whoever just went out, as often as you like.</p>
          <div className="flex justify-center gap-1.5">{mine.hand.map((t) => <button key={t} type="button" data-choice aria-pressed={give === t} aria-label={\`Give your tile \${t + 1}\`} onClick={() => setGive(t)} className={\`w-12 rounded-lg p-0.5 \${give === t ? 'bg-(--main)' : 'bg-transparent'}\`}>{small(t, 0)}</button>)}<span className="self-center px-1 text-sm font-bold">for</span>{mine.spoils.map((t) => <button key={t} type="button" data-choice aria-pressed={take === t} aria-label={\`Take tile \${t + 1}\`} onClick={() => setTake(t)} className={\`w-12 rounded-lg p-0.5 \${take === t ? 'bg-(--main)' : 'bg-transparent'}\`}>{small(t, 0)}</button>)}</div>
          <div className="grid grid-cols-2 gap-2"><button data-move className="btn btn-soft py-3" disabled={give === null || take === null || busy} onClick={() => give !== null && take !== null && act({ type: 'swap', give, take })}>Swap them</button><button data-move className="btn btn-main py-3" disabled={busy} onClick={() => act({ type: 'keep' })}>Go on</button></div>
        </div>
      ) : picking ? (
        <div className="mt-auto grid gap-2">
          {myTurn ? <><div className="grid grid-cols-2 gap-2"><button type="button" data-choice className="btn btn-line py-2.5" disabled={!can} onClick={() => slide(-1)}>◀ Move along</button><button type="button" data-choice className="btn btn-line py-2.5" disabled={!can} onClick={() => slide(1)}>Move along ▶</button></div>
            <button data-move className="btn btn-main w-full py-3.5 text-lg" disabled={mark === null || busy} onClick={() => mark !== null && act({ type: 'start', mark })}>{mark === null ? 'Tap a mark at the edge' : 'Start here'}</button></> : <Waiting>{name(b.turn)} is choosing a start mark.</Waiting>}
        </div>
      ) : (
        <div className="mt-auto grid gap-2">
          {inPlay && b.phase !== 'done' && <div className="flex items-center justify-center gap-2">
            {mine.hand.map((t) => { const on = hold?.tile === t; return <button key={t} type="button" data-choice disabled={!can} aria-pressed={on} aria-label={\`Tile \${t + 1}\${on ? ', tap to turn' : ''}\`} onClick={() => tap(t)} className={\`w-[4.7rem] rounded-xl p-1 \${on ? 'bg-(--main)' : 'bg-transparent'}\`}>{small(t, on ? hold.turn : 0)}</button> })}
            {b.dragon === me.id && <svg viewBox={\`0 0 \${T} \${T}\`} className="w-12" role="img" aria-label="You have the Dragon tile"><Dragon /></svg>}
          </div>}
          {laying ? <>
            <p className={\`min-h-5 text-center text-sm leading-tight \${warn ? 'font-bold text-(--color-gold)' : ''}\`}>{warn ?? (hold ? 'Tap the tile again to turn it' : 'Tap one of your tiles')}</p>
            <button data-move className="btn btn-main w-full py-3 text-lg" disabled={!ok || busy} onClick={() => hold && act({ type: 'tile', tile: hold.tile, turn: least(hold.tile, hold.turn) })}>Sew it on</button>
          </> : <Waiting>{b.phase === 'done' ? 'Look at the TV.' : b.dragon === me.id ? 'You have the Dragon tile, so you draw first when there are tiles again.' : \`\${name(b.turn)} is \${b.phase === 'swap' ? 'swapping tiles' : 'choosing a tile'}.\`}</Waiting>}
        </div>
      )}
    </div>
  )
}
`;export{e as default};