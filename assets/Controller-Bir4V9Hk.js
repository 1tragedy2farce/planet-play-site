var e=`import { useEffect, useState, type ReactNode } from 'react'
import { plural } from '../../../shared/game'
import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { Moored } from './Board'
import type { Action, Private, Public } from './engine'
import { fits, N, SHIPS, shipOf, square, type Fleet, type ShipId } from './fleet'
import { NAVY, PAPER, Peg, RED, SEA } from './pieces'

/** A 10 by 10 chart. The squares are real buttons; ships and pegs are drawn over them. */
function Chart({ tap, name, on, move, children }: { tap?: (cell: number) => void; name: (cell: number) => string; on: (cell: number) => boolean; move?: boolean; children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-[22rem]" style={{ background: PAPER, color: NAVY }}>
      <div className="grid grid-cols-[1rem_1fr]"><span /><div className="grid grid-cols-10 text-center text-[0.7rem] font-extrabold leading-4">{Array.from({ length: N }, (_, i) => <span key={i}>{i + 1}</span>)}</div>
        <div className="grid grid-rows-10 text-center text-[0.7rem] font-extrabold">{Array.from({ length: N }, (_, i) => <span key={i} className="grid place-items-center">{'ABCDEFGHIJ'[i]}</span>)}</div>
        <div className="relative aspect-square" style={{ background: SEA }}>
          <svg viewBox="0 0 1000 1000" className="pointer-events-none absolute inset-0 h-full w-full"><path d={Array.from({ length: N + 1 }, (_, k) => \`M\${k * 100} 0 V1000 M0 \${k * 100} H1000\`).join(' ')} stroke={NAVY} strokeWidth="5" opacity=".6" />{children}</svg>
          {tap && <div className="absolute inset-0 grid grid-cols-10 grid-rows-10">{Array.from({ length: N * N }, (_, c) => { const live = on(c); return <button key={c} type="button" {...(live ? { [move ? 'data-move' : 'data-choice']: '' } : {})} disabled={!live} aria-label={name(c)} onClick={() => tap(c)} /> })}</div>}
        </div></div>
    </div>
  )
}
const Ships = ({ fleet, sunk = [] }: { fleet: Fleet; sunk?: ShipId[] }) => <>{SHIPS.map((s) => fleet[s.id] && <Moored key={s.id} id={s.id} berth={fleet[s.id]!} cell={100} sunk={sunk.includes(s.id)} />)}</>
const at = (c: number) => \`translate(\${((c % N) + 0.5) * 100} \${(Math.floor(c / N) + 0.5) * 100})\`

export function Controller({ board: b, mine, me, players, myTurn, busy, act }: ControllerProps<Public, Private, Action>) {
  const fleet = mine.fleet
  const foe = findPlayer(players, b.seats.find((x) => x !== me.id))
  const missing = SHIPS.find((s) => !fleet[s.id])?.id
  const [ship, setShip] = useState<ShipId>(missing ?? 'carrier')
  const [across, setAcross] = useState(true)
  const [aim, setAim] = useState<number | null>(null)
  const [own, setOwn] = useState(false)
  useEffect(() => { if (missing) setShip(missing) }, [missing])
  useEffect(() => { setAim(null); setOwn(b.phase === 'battle' && b.turn !== me.id) }, [b.turn, b.phase, me.id])

  if (b.phase === 'place') {
    const ready = b.ready[me.id]
    /** The nearest place to the tapped square where the whole ship stays on the chart. */
    const berth = (c: number) => { const max = N - shipOf(ship).size; const [x, y] = [c % N, Math.floor(c / N)]; return { cell: across ? y * N + Math.min(x, max) : Math.min(y, max) * N + x, across } }
    return (
      <div className="flex flex-1 flex-col gap-2.5">
        <Chart move name={(c) => \`\${shipOf(ship).name} at \${square(berth(c).cell)}\`} on={(c) => !ready && !busy && fits(fleet, ship, berth(c))} {...(ready ? {} : { tap: (c: number) => act({ type: 'place', ship, ...berth(c) }) })}><Ships fleet={fleet} /></Chart>
        {ready ? <div className="my-auto"><Waiting>Your fleet is hidden. Waiting for {foe.name}.</Waiting></div> : <>
          <div className="grid grid-cols-3 gap-1.5">{SHIPS.map((s) => <button key={s.id} type="button" data-choice aria-pressed={ship === s.id} onClick={() => setShip(s.id)} className="whitespace-nowrap rounded-lg px-1 py-2 text-xs font-bold leading-tight" style={ship === s.id ? { background: '#e6b75e', color: '#241803' } : { background: '#ffffff14', color: fleet[s.id] ? '#a5b8b6' : PAPER }}>{s.name} {s.size}{fleet[s.id] ? ' ✓' : ''}</button>)}
            <button type="button" data-choice onClick={() => setAcross(!across)} className="rounded-lg py-1.5 text-sm font-bold" style={{ background: '#3b6875' }}>{across ? 'Across' : 'Down'} ↻</button></div>
          <div className="mt-auto grid grid-cols-2 gap-2"><button data-move className="btn btn-soft py-2.5" disabled={busy} onClick={() => act({ type: 'scatter' })}>Place for me</button><button data-move className="btn btn-main py-2.5" disabled={busy || !!missing} onClick={() => act({ type: 'ready' })}>Ready</button></div>
        </>}
      </div>
    )
  }
  const shots = b.at[foe.id] ?? []
  const fired = new Set(shots.map((s) => s.cell))
  const salvo = b.config.salvo
  const full = b.aim.length >= b.shots
  const mark = (c: number) => <g key={\`a\${c}\`} transform={at(c)}><circle r="38" fill={RED} opacity=".25" /><circle r="38" fill="none" stroke={RED} strokeWidth="11" /><path d="M-48 0 H-18 M18 0 H48 M0 -48 V-18 M0 18 V48" stroke={RED} strokeWidth="11" /></g>
  return (
    <div className="flex flex-1 flex-col gap-2.5">
      <div className="grid grid-cols-2 gap-1.5" role="group">{[false, true].map((o) => <button key={String(o)} type="button" data-choice aria-pressed={own === o} onClick={() => setOwn(o)} className="rounded-lg py-2 text-sm font-bold" style={own === o ? { background: '#e6b75e', color: '#241803' } : { background: '#ffffff14' }}>{o ? 'My fleet' : \`\${foe.name}’s waters\`}</button>)}</div>
      {own ? <Chart name={square} on={() => false}><Ships fleet={fleet} sunk={b.sunk[me.id]} />{(b.at[me.id] ?? []).map((s) => <g key={s.cell} transform={\`\${at(s.cell)} scale(1.4)\`}><Peg hit={s.hit} /></g>)}</Chart>
        : <Chart name={(c) => \`\${square(c)}\${fired.has(c) ? ', fired' : ''}\`} {...(salvo ? { move: true } : {})} on={(c) => myTurn && !busy && !fired.has(c) && (!salvo || b.aim.includes(c) || !full)} tap={(c) => (salvo ? act({ type: b.aim.includes(c) ? 'recall' : 'call', cell: c }) : setAim(c))}><Ships fleet={b.shown[foe.id] ?? {}} sunk={b.sunk[foe.id]} />{shots.map((s) => <g key={s.cell} transform={\`\${at(s.cell)} scale(1.4)\`}><Peg hit={s.hit} /></g>)}{myTurn && (salvo ? b.aim.map(mark) : aim !== null && mark(aim))}</Chart>}
      <p className="text-center text-sm leading-snug text-(--soft)" role="status">{b.last?.text ?? (myTurn ? 'You fire first.' : \`\${foe.name} fires first.\`)}</p>
      <div className="mt-auto grid min-h-14 content-end">
        {!myTurn ? <Waiting>{b.phase === 'done' ? (b.winner === me.id ? 'Their whole fleet is down.' : 'Your fleet is lost.') : \`\${foe.name} is taking aim.\`}</Waiting>
          : salvo ? <button data-move className="btn btn-main w-full py-3 text-lg" disabled={busy || !full} onClick={() => act({ type: 'salvo' })}>{full ? \`Fire \${plural(b.shots, 'shot')}\` : \`Call \${plural(b.shots - b.aim.length, 'more shot')}\`}</button>
          : <button data-move className="btn btn-main w-full py-3 text-lg" disabled={busy || aim === null} onClick={() => aim !== null && act({ type: 'fire', cell: aim })}>{aim === null ? 'Tap a square' : \`Fire at \${square(aim)}\`}</button>}
      </div>
    </div>
  )
}
`;export{e as default};