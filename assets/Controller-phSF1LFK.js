var e=`import { useEffect, useState } from 'react'
import { clock, Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { SIDE, type Action, type Public } from './engine'
import { kindOf, NAME, sideOf, squareName, type Kind, type Move, type Side } from './moves'
import { DARK, GOLD, LIGHT, Piece } from './pieces'

/** Your side of the board. Tap a piece, tap where it goes, then move it. */
export function Controller(p: ControllerProps<Public, object, Action>) {
  const { board: b, me, players, myTurn, busy, act } = p
  const side = b.sides.indexOf(me.id) as Side
  const other = findPlayer(players, b.sides[1 - side])
  const [more, setMore] = useState(false)
  const turn = b.line.length + b.turn + b.lost.length * 100 + Number(b.progress!.text) * 10_000
  useEffect(() => setMore(false), [turn, b.offer])
  const asked = b.offer !== null && b.offer !== side
  return (
    <div className="flex flex-1 flex-col gap-2.5">
      <div className="flex items-center justify-between gap-2 font-bold" role="status">
        <span className="flex items-center gap-2"><svg viewBox="-34 -50 68 98" className="h-9 w-7"><Piece kind="k" side={side} /></svg>{b.over ? 'The game is over' : b.check !== null && b.turn === side ? 'You are in check' : myTurn && !asked ? 'Your move' : \`You are \${SIDE[side]}\`}</span>
        {b.config.clock !== 'none' && <span className="flex gap-1.5 tabular-nums">{([side, 1 - side] as Side[]).map((s) => <span key={s} className="rounded-md px-2 py-0.5" style={s === side ? { background: '#f1e4c8', color: '#17232b' } : { background: '#0c1519', color: '#b9c9cc' }}>{clock(b.left[s])}</span>)}</span>}
      </div>
      <Squares key={turn} {...p} side={side} asked={asked}>
        {asked ? <div className="grid gap-2"><p className="text-center text-lg font-bold">{other.name} offers a draw.</p><div className="grid grid-cols-2 gap-2"><button data-move className="btn btn-main py-3 !whitespace-normal" disabled={busy} onClick={() => act({ type: 'accept' })}>Agree to a draw</button><button data-move className="btn btn-soft py-3 !whitespace-normal" disabled={busy} onClick={() => act({ type: 'decline' })}>Play on</button></div></div>
          : !myTurn ? <Waiting>{b.offer === side ? \`Waiting for \${other.name} to answer.\` : \`\${other.name} is thinking.\`}</Waiting>
            : more ? <div className="grid grid-cols-2 gap-2">
              <button data-move className="btn btn-soft py-2.5 !whitespace-normal" disabled={busy || !p.legal.some((a) => a.type === 'offer')} onClick={() => act({ type: 'offer' })}>Offer a draw</button>
              <button data-move className="btn btn-soft py-2.5" disabled={busy} onClick={() => act({ type: 'resign' })}>Resign</button>
              <button className="btn btn-main col-span-2 py-2.5" onClick={() => setMore(false)}>Back to the game</button>
            </div> : null}
      </Squares>
      {myTurn && !asked && !more && <div className="flex justify-center gap-4 text-sm font-bold">{b.claim && <button data-move className="px-2 py-1 underline" disabled={busy} onClick={() => act({ type: 'claim' })}>Claim a draw: {b.claim === 'fifty' ? '50 quiet moves' : 'same position, third time'}</button>}<button data-choice className="px-2 py-1 underline" onClick={() => setMore(true)}>Draw or resign</button></div>}
    </div>
  )
}

function Squares({ board: b, legal, side, asked, myTurn, busy, act, children }: ControllerProps<Public, object, Action> & { side: Side; asked: boolean; children: React.ReactNode }) {
  const [from, setFrom] = useState<number | null>(null)
  const [to, setTo] = useState<number | null>(null)
  const moves = legal.filter((a): a is { type: 'move' } & Move => a.type === 'move')
  const free = myTurn && !asked && !busy
  const goes = moves.filter((m) => m.from === from)
  const here = goes.filter((m) => m.to === to)
  const tap = (q: number) => { if (sideOf(b.board[q]!) === side) { setFrom(q === from ? null : q); setTo(null) } else setTo(q) }
  const say = (m: Move) => {
    const kind = kindOf(b.board[m.from]!)
    if (kind === 'k' && Math.abs(m.to - m.from) === 2) return 'Castle'
    const took = b.board[m.to] !== ' ' ? kindOf(b.board[m.to]!) : kind === 'p' && m.from % 8 !== m.to % 8 ? 'p' : null
    return took ? \`Take the \${NAME[took]} on \${squareName(m.to)}\` : \`Move \${NAME[kind]} to \${squareName(m.to)}\`
  }
  return (
    <>
      <div className="mx-auto grid aspect-square w-full max-w-[25rem] shadow-xl" style={{ gridTemplateColumns: 'repeat(8, 1fr)', outline: '5px solid #3a2418' }}>
        {Array.from({ length: 64 }, (_, i) => {
          const q = side ? (7 - (i % 8)) + (i >> 3) * 8 : (i % 8) + (7 - (i >> 3)) * 8
          const c = b.board[q]!
          const own = sideOf(c) === side
          const goal = goes.some((m) => m.to === q)
          const can = free && (goal || (own && moves.some((m) => m.from === q)))
          const dark = ((q % 8) + (q >> 3)) % 2 === 0
          const hot = b.last && (b.last.from === q || b.last.to === q)
          return (
            <button key={q} type="button" {...(can ? { 'data-choice': '' } : {})} disabled={!can} aria-label={\`\${squareName(q)}\${c === ' ' ? '' : \`, \${SIDE[sideOf(c)!].toLowerCase()} \${NAME[kindOf(c)]}\`}\`} aria-pressed={q === from || q === to} onClick={() => tap(q)}
              className="relative grid aspect-square place-items-center" style={{ background: q === from || q === to ? GOLD : b.check === q ? '#d2654f' : hot ? '#c9ad6c' : dark ? DARK : LIGHT }}>
              {c !== ' ' && <svg viewBox="-46 -50 92 100" className="h-[96%] w-full"><Piece kind={kindOf(c)} side={sideOf(c)!} /></svg>}
              {goal && b.config.hints && (c === ' ' ? <span className="absolute h-[28%] w-[28%] rounded-full" style={{ background: '#17232bb0' }} /> : <span className="absolute inset-[3%] rounded-full border-[3px]" style={{ borderColor: '#b3321f' }} />)}
            </button>
          )
        })}
      </div>
      <div className="mt-auto grid min-h-[3.75rem] content-center">
        {children ?? (here.length > 1 ? <div className="grid gap-1"><p className="text-center text-sm font-bold">Promote the pawn to</p><div className="grid grid-cols-4 gap-1.5">{here.map((m) => <button key={m.promote} data-move className="btn btn-main grid justify-items-center px-1 py-1 text-sm" disabled={busy} onClick={() => act(m as Action)}><svg viewBox="-46 -50 92 100" className="h-10 w-10"><Piece kind={m.promote as Kind} side={side} /></svg>{NAME[m.promote as Kind]}</button>)}</div></div>
          : <button data-move className="btn btn-main w-full py-3 text-lg !whitespace-normal" disabled={!here.length || busy} onClick={() => act(here[0] as Action)}>{here[0] ? say(here[0]) : from === null ? 'Tap a piece' : \`Where does the \${NAME[kindOf(b.board[from]!)]} go?\`}</button>)}
      </div>
    </>
  )
}
`;export{e as default};