var e=`import { useEffect, useState } from 'react'
import { mix } from '../../ui/colour'
import { Icon } from '../../ui/icons'
import { findPlayer, type ControllerProps } from '../views'
import type { DraughtsPublic } from './Board'
import { Disc } from './Disc'
import { isKing, seatOf, squareName, type DraughtsAction, type DraughtsMove } from './engine'

/** The table from your own side: your discs are always nearest your thumb. */
export function DraughtsController({ board: b, legal, me, players, myTurn, busy, act, theme }: ControllerProps<DraughtsPublic, { seat: number }, DraughtsAction>) {
  const [from, setFrom] = useState<number | null>(null)
  const [to, setTo] = useState<number | null>(null)
  const [sure, setSure] = useState(false)
  const n = b.config.boardSize
  const seat = b.order.indexOf(me.id)
  const moves = legal.filter((a): a is DraughtsMove => a.type === 'move')
  const can = (type: DraughtsAction['type']) => legal.some((a) => a.type === type)
  const movable = [...new Set(moves.map((m) => m.from))]
  const targets = moves.filter((m) => m.from === from).map((m) => m.to)
  useEffect(() => {
    // Mid-capture there is only one disc to think about, so pick it up automatically.
    setFrom(b.chain !== null && myTurn ? b.chain : null)
    setTo(null)
  }, [b.moves, b.turn])
  const colours = b.order.map((p) => findPlayer(players, p).colour)
  const squares = Array.from({ length: n * n }, (_, i) => (seat === 1 ? n * n - 1 - i : i))
  const mustCapture = myTurn && b.config.mandatoryCapture && moves.length > 0 && moves.every((m) => Math.abs(Math.floor(m.from / n) - Math.floor(m.to / n)) >= 2) && !b.config.flyingKings

  const tap = (i: number) => {
    if (targets.includes(i)) return setTo(i)
    if (movable.includes(i)) { setFrom(i); setTo(null) }
  }
  const step = from === null ? 1 : to === null ? 2 : 3
  return (
    <div className="flex flex-1 flex-col gap-3">
      <div className="mx-auto w-full max-w-[27rem] rounded-2xl p-1.5" style={{ background: mix(theme.secondary, '#0A0F22', 0.3) }}>
        <div className="grid overflow-hidden rounded-xl" style={{ gridTemplateColumns: \`repeat(\${n}, 1fr)\` }} role="group" aria-label="Your side of the board">
          {squares.map((i) => {
            const p = b.board[i]!
            const dark = (Math.floor(i / n) + (i % n)) % 2 === 1
            const target = targets.includes(i)
            const mine = movable.includes(i)
            const held = from === i
            return (
              <button
                key={i} data-choice disabled={!myTurn || busy || (!target && !mine)} onClick={() => tap(i)} tabIndex={dark ? 0 : -1}
                aria-label={\`\${squareName(i, n)}\${p ? \`, \${findPlayer(players, b.order[seatOf(p)]).name}’s \${isKing(p) ? 'king' : 'disc'}\` : ', empty'}\${target ? ', possible move' : ''}\`} aria-pressed={held || to === i}
                className="relative aspect-square" style={{ background: held || to === i ? theme.accent : dark ? mix(theme.ground, '#070A1A', 0.5) : mix(theme.accent, theme.ground, 0.24) }}
              >
                {p > 0 && <svg viewBox="-50 -50 100 100" className="absolute inset-0" style={{ opacity: myTurn && seatOf(p) === seat && !mine ? 0.55 : 1 }}><Disc colour={colours[seatOf(p)] ?? 'white'} king={isKing(p)} /></svg>}
                {mine && !held && <span className="glow absolute inset-[7%] rounded-full border-[3px] border-white" />}
                {target && <span className="absolute inset-[27%] rounded-full bg-mint shadow-[0_0_0_4px_#60e6b055]" />}
              </button>
            )
          })}
        </div>
      </div>
      {b.drawOffer && b.drawOffer !== me.id && can('accept-draw') && (
        <div className="pop panel flex items-center justify-between gap-2 p-3">
          <span className="font-semibold">{findPlayer(players, b.drawOffer).name} offers a draw</span>
          <span className="flex gap-2"><button className="btn btn-main text-sm" disabled={busy} onClick={() => act({ type: 'accept-draw' })}>Accept</button><button className="btn btn-soft text-sm" disabled={busy} onClick={() => act({ type: 'decline-draw' })}>Decline</button></span>
        </div>
      )}
      <div className="mt-auto grid gap-2.5">
        {myTurn && <p className="text-center font-semibold text-[#ffe9cf]">{b.chain !== null ? 'Keep capturing with the same disc.' : mustCapture ? 'A capture is available, so you must take it.' : step === 1 ? \`Tap one of your \${movable.length} glowing discs.\` : step === 2 ? 'Now tap a green space.' : 'Ready when you are.'}</p>}
        <button data-move className="btn btn-main w-full py-5 text-xl" disabled={step !== 3 || !myTurn || busy} onClick={() => from !== null && to !== null && act({ type: 'move', from, to })}>
          {step === 3 ? <><Icon name="check" />Move {squareName(from!, n)} to {squareName(to!, n)}</> : step === 2 ? 'Choose where to go' : 'Choose a disc'}
        </button>
        {can('end-turn') && <button data-move className="btn btn-soft w-full" disabled={busy} onClick={() => act({ type: 'end-turn' })}>Stop here and end turn</button>}
        <div className="flex justify-between">
          <button className="btn btn-ghost text-sm" disabled={!can('offer-draw') || busy} onClick={() => act({ type: 'offer-draw' })}>{b.drawOffer === me.id ? 'Draw offered' : 'Offer a draw'}</button>
          {sure ? <span className="flex gap-1"><button className="btn btn-danger text-sm" disabled={busy} onClick={() => act({ type: 'resign' })}>Yes, resign</button><button className="btn btn-ghost text-sm" onClick={() => setSure(false)}>No</button></span>
            : <button className="btn btn-ghost text-sm" disabled={!can('resign')} onClick={() => setSure(true)}>Resign</button>}
        </div>
      </div>
    </div>
  )
}
`;export{e as default};