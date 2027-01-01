var e=`import { useRef, useState, type PointerEvent } from 'react'
import { colourOf } from '../../../shared/protocol'
import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { ROUTES, type Way } from './city'
import { FARES, PAWNS, SURFACE, type Action, type Private, type Public, type Ticket } from './engine'
import { Badge, City, Pin, Slip, spot, TICKET, trail } from './pieces'

type P = ControllerProps<Public, Private, Action>
const WAYS: Way[] = ['taxi', 'bus', 'underground', 'boat']
const fare = (way: Way): Ticket => (way === 'boat' ? 'black' : way)
const BY: Record<Ticket, string> = { taxi: 'by taxi', bus: 'by bus', underground: 'by underground', black: 'with a black ticket' }

export function Controller(p: P) { return <Turn key={\`\${p.board.phase}-\${p.board.pawn}-\${p.board.log.length}-\${p.myTurn}\`} {...p} /> }
function Turn({ board: b, mine, me, players, legal, myTurn, busy, act }: P) {
  const [pick, setPick] = useState<{ to: number; way: Way } | null>(null)
  const [black, setBlack] = useState(false)
  const [double, setDouble] = useState(false)
  const amX = me.id === b.x
  const own = b.pawns.flatMap((q, i) => (q.owner === me.id ? [i] : []))
  const col = 'flex flex-1 flex-col gap-2'
  if (b.phase === 'cast') return (
    <div className={col}>
      <svg viewBox="-46 -46 92 92" className="mx-auto mt-2 w-28" aria-hidden="true"><g transform="scale(2)"><Badge pawn="x" ring="#ECE4D0" /></g></svg>
      <h2 className="text-center font-display font-semibold text-3xl">Who will be Mr. X?</h2>
      <p className="text-center text-(--soft)">Mr. X plays alone against all the detectives. He moves in secret, on this phone. It is the harder part.</p>
      <button data-move className="btn btn-main mt-auto w-full py-4 text-xl" disabled={busy} onClick={() => act({ type: 'volunteer' })}>I will be Mr. X</button>
      <p className="text-center text-sm text-(--soft)">Everybody else is a detective.</p>
    </div>
  )
  const pawn = amX ? null : b.phase === 'pawn' && myTurn ? b.pawn : own[0] ?? 0
  const here = amX ? mine.at! : b.pawns[pawn!]!.at
  const moves = legal.flatMap((a) => (a.type === 'move' && !a.double ? [a] : []))
  const can = (to: number, ticket: Ticket) => moves.some((m) => m.to === to && m.ticket === ticket)
  const trips = myTurn && moves.length ? ROUTES[here]!.filter((r) => can(r.to, fare(r.way)) || (amX && can(r.to, 'black'))) : []
  const route = pick && trips.find((r) => r.to === pick.to && r.way === pick.way)
  const ticket: Ticket | null = route ? (black || !can(route.to, fare(route.way)) ? 'black' : fare(route.way)) : null
  const wallet = (have: Record<string, number>, kinds: Ticket[]) => <span className="flex gap-1">{kinds.map((t) => <span key={t} className="grid h-7 min-w-7 place-items-center rounded-md px-1 text-sm font-extrabold" style={{ background: TICKET[t].fill, color: TICKET[t].ink, boxShadow: t === 'black' ? 'inset 0 0 0 1.5px #8fa3a8' : undefined }} aria-label={\`\${have[t]} \${TICKET[t].name}\`}>{have[t]}</span>)}</span>
  const map = <Map b={b} here={here} me={amX ? 'x' : pawn!} ring={colourOf(me.colour).hex} hue={(id) => colourOf(findPlayer(players, id).colour).hex} lit={route ? { d: trail(here, route.to, route.way, route.past), to: route.to } : null} />
  const top = amX
    ? <div className="flex items-center justify-between gap-2"><b className="text-lg leading-tight">You are at {here}</b>{wallet(b.fares, [...FARES, 'black'])}</div>
    : <div className="flex items-center justify-between gap-2"><span className="flex min-w-0 items-center gap-1.5"><svg viewBox="-24 -24 48 48" className="h-8 w-8 shrink-0"><Badge pawn={pawn!} ring={colourOf(me.colour).hex} /></svg><b className="text-lg leading-tight">{PAWNS[pawn!]} at {here}</b></span>{wallet(b.pawns[pawn!]!.tickets, FARES)}</div>
  const seen = b.seen ? (b.showing !== null ? \`Mr. X is at \${b.seen.at}!\` : \`Last seen at \${b.seen.at} on move \${b.seen.move}, now move \${b.log.length}\`) : \`Not seen yet. He shows himself after move \${SURFACE[0]}\`
  const due = SURFACE.find((n) => n > b.log.length)
  if (!myTurn || b.phase === 'done') return (
    <div className={col}>
      {top}{map}
      <div className="my-auto grid gap-1.5"><Waiting>{b.phase === 'done' ? 'Look at the TV.' : b.phase === 'pawn' ? \`\${findPlayer(players, b.active!).name} moves \${PAWNS[b.pawn]}.\` : \`\${findPlayer(players, b.x!).name} moves in secret.\`}</Waiting><p className="text-center text-sm text-(--soft)">{amX ? (due ? \`You show yourself after move \${due}. Now \${b.log.length}\` : 'No more windows') : seen}</p></div>
      {!amX && own.length > 1 && <p className="text-center text-sm text-(--soft)">You also move {own.slice(1).map((i) => \`\${PAWNS[i]} (\${b.pawns[i]!.at})\`).join(', ')}</p>}
    </div>
  )
  if (b.phase === 'surface') return <div className={col}>{top}{map}<p className="my-auto text-center text-lg font-bold leading-tight" role="status">Do you show yourself?<span className="block text-sm font-normal text-(--soft)">Then you take one ticket from every detective.</span></p><button data-move className="btn btn-soft w-full py-3" disabled={busy} onClick={() => act({ type: 'show' })}>Show myself at {here}</button><button data-move className="btn btn-main w-full py-3 text-lg" disabled={busy} onClick={() => act({ type: 'hide' })}>Stay hidden</button></div>
  if (b.phase === 'take') return <div className={col}>{top}<p className="my-auto text-center text-xl font-bold leading-tight" role="status">Take a ticket from {PAWNS[b.pawn]}<span className="block text-base font-normal text-(--soft)">at {b.pawns[b.pawn]!.at}</span></p><div className="grid gap-2">{FARES.map((t) => <button key={t} data-move className="btn btn-soft w-full !justify-start gap-3 py-2.5 text-lg" disabled={busy || !legal.some((a) => a.type === 'take' && a.ticket === t)} onClick={() => act({ type: 'take', ticket: t })}><svg viewBox="-30 -20 60 40" className="h-9 w-14 shrink-0"><Slip ticket={t} /></svg>{TICKET[t].name}, {b.pawns[b.pawn]!.tickets[t]} left</button>)}</div></div>
  return (
    <div className={col}>
      {top}{map}
      <p className="text-center text-sm leading-tight text-(--soft)">{amX ? (due === b.log.length + 1 ? 'You must show yourself after this move' : \`Move \${b.log.length + 1}. You show yourself after move \${due}\`) : seen}</p>
      <div className="my-auto grid gap-1.5">{WAYS.map((way) => { const list = trips.filter((r) => r.way === way); return list.length > 0 && <div key={way} className="grid grid-cols-[3rem_1fr] items-center gap-2"><svg viewBox="-30 -20 60 40" role="img" aria-label={way === 'boat' ? 'Boat, black ticket' : TICKET[fare(way)].name}><Slip ticket={fare(way)}>{way === 'boat' ? '≈' : undefined}</Slip></svg><div className="flex flex-wrap gap-1.5">{list.map((r) => { const on = pick?.to === r.to && pick.way === way; return <button key={r.to} type="button" data-choice aria-pressed={on} aria-label={\`\${r.to} \${way === 'boat' ? 'by boat' : BY[fare(way)]}\`} onClick={() => setPick({ to: r.to, way })} className="h-10 min-w-12 rounded-lg px-1.5 text-lg font-extrabold" style={{ background: on ? '#fff' : 'var(--row)', color: on ? '#1c2a33' : '#fff', boxShadow: \`inset 0 0 0 2px \${way === 'boat' ? '#6db6d6' : TICKET[fare(way)].fill}\` }}>{r.to}</button> })}</div></div> })}</div>
      {amX && <div className="grid grid-cols-2 gap-1.5"><button type="button" data-choice aria-pressed={ticket ? ticket === 'black' : black} disabled={!b.fares.black || (!!route && !can(route.to, 'black'))} onClick={() => setBlack(!black)} className={\`btn !min-h-0 !px-1 !py-2 text-sm \${(ticket ? ticket === 'black' : black) ? 'btn-soft' : 'btn-line'}\`}>Black ticket ({b.fares.black})</button><button type="button" data-choice aria-pressed={double} disabled={!legal.some((a) => a.type === 'move' && a.double)} onClick={() => setDouble(!double)} className={\`btn !min-h-0 !px-1 !py-2 text-sm \${double ? 'btn-soft' : 'btn-line'}\`}>{b.halfway ? 'Second half' : \`Double move (\${b.doubles})\`}</button></div>}
      <button data-move className="btn btn-main w-full !whitespace-normal py-3 leading-tight" disabled={!route || busy} onClick={() => route && act({ type: 'move', to: route.to, ticket: ticket!, double })}>{route ? \`\${double ? 'First half: go' : 'Go'} to \${route.to} \${BY[ticket!]}\` : \`Choose a stop\${amX ? '' : \` for \${PAWNS[pawn!]}\`}\`}</button>
    </div>
  )
}

/** The streets around you. Drag to look elsewhere, tap the button for the whole city. */
function Map({ b, here, me, ring, hue, lit }: { b: Public; here: number; me: number | 'x'; ring: string; hue: (id: string) => string; lit: { d: string; to: number } | null }) {
  const [shift, setShift] = useState({ x: 0, y: 0 })
  const [far, setFar] = useState(false)
  const from = useRef<{ x: number; y: number; sx: number; sy: number } | null>(null)
  const [w, h] = far ? [1400, 800] : [440, 251]
  const at = spot(here)
  const to = lit ? spot(lit.to) : at
  // Keep both ends of the trip in view when they fit.
  const mid = Math.abs(to.x - at.x) < w - 70 && Math.abs(to.y - at.y) < h - 80 ? { x: (at.x + to.x) / 2, y: (at.y + to.y) / 2 - 14 } : at
  const clamp = (v: number, size: number, all: number) => Math.max(-30, Math.min(all + 30 - size, v))
  const [vx, vy] = far ? [0, 0] : [clamp(mid.x - w / 2 + shift.x, w, 1400), clamp(mid.y - h / 2 + shift.y, h, 800)]
  const drag = (e: PointerEvent<SVGSVGElement>) => { const f = from.current; if (!f || far) return; const k = w / e.currentTarget.getBoundingClientRect().width; setShift({ x: f.sx - (e.clientX - f.x) * k, y: f.sy - (e.clientY - f.y) * k }) }
  return (
    <div className="relative">
      <svg viewBox={\`\${vx} \${vy} \${w} \${h}\`} className="block w-full select-none rounded-xl" style={{ touchAction: 'none', boxShadow: '0 0 0 2px var(--edge)' }} role="img" aria-label={\`Map around stop \${here}\`}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); from.current = { x: e.clientX, y: e.clientY, sx: shift.x, sy: shift.y } }} onPointerMove={drag} onPointerUp={() => { from.current = null }} onPointerCancel={() => { from.current = null }}>
        <City id="fg-ph" fog={false} />
        {lit && <><path d={lit.d} fill="none" stroke="#fff" strokeWidth="7" strokeDasharray="3 13" strokeLinecap="round" /><circle cx={to.x} cy={to.y} r="26" fill="none" stroke="#fff" strokeWidth="6" /></>}
        {b.seen && b.showing === null && <circle cx={spot(b.seen.at).x} cy={spot(b.seen.at).y} r="28" fill="none" stroke="#fff" strokeWidth="5" strokeDasharray="10 6" />}
        {b.pawns.map((q, i) => i !== me && <g key={i} transform={\`translate(\${spot(q.at).x} \${spot(q.at).y})\`}><Pin pawn={i} ring={hue(q.owner)} /></g>)}
        {b.showing !== null && me !== 'x' && <g transform={\`translate(\${spot(b.showing).x} \${spot(b.showing).y})\`}><Pin pawn="x" ring="#fff" /></g>}
        <g transform={\`translate(\${at.x} \${at.y}) scale(\${far ? 1.5 : 1})\`}><Pin pawn={me} ring={ring} /></g>
      </svg>
      <button type="button" onClick={() => { setFar(!far); setShift({ x: 0, y: 0 }) }} className="absolute right-1.5 bottom-1.5 rounded-lg px-2 py-1 text-xs font-bold" style={{ background: '#0c1216dd', color: '#fff' }}>{far ? 'Closer' : 'Whole city'}</button>
    </div>
  )
}
`;export{e as default};