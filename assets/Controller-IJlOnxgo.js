var e=`import { useEffect, useMemo, useState, type MouseEvent } from 'react'
import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { Plan } from './Board'
import type { Action, Private, Public } from './engine'
import { cardName, distances, H, ROOMS, roomOf, SUSPECTS, suspectOf, W, WEAPONS, xy, type CardId, type RoomId, type Spot, type SuspectId, type WeaponId } from './mansion'
import { Arm, Cameo, CardFace } from './pieces'

type Props = ControllerProps<Public, Private, Action>
const C = 38.4
const lit = { background: '#d6ab58', color: '#231606' }
const dim = { background: '#ffffff14' }

/** What a player knows about each card without having to write it down. */
function known(b: Public, mine: Private, name: (id: string) => string) {
  const out = new Map<CardId, string>()
  for (const c of mine.hand) out.set(c, 'yours')
  for (const c of b.table) out.set(c, 'face up')
  for (const s of mine.seen) out.set(s.card, name(s.from))
  return out
}
const Tick = ({ note }: { note: string | undefined }) => note ? <span className="absolute right-1 top-0.5 text-xs font-extrabold" aria-label={\`ruled out, \${note}\`}>✕</span> : null

/** Pictures to choose a suspect and a weapon from. Cards you can already rule out carry a cross. */
function Pickers({ suspect, weapon, room, set, notes, rooms }: { suspect: SuspectId | null; weapon: WeaponId | null; room: RoomId | null; set: (p: { suspect?: SuspectId; weapon?: WeaponId; room?: RoomId }) => void; notes: Map<CardId, string>; rooms?: boolean }) {
  return (
    <div className={\`grid \${rooms ? 'gap-1.5' : 'gap-2.5'}\`}>
      <div className="grid grid-cols-3 gap-1.5">{SUSPECTS.map((s) => <button key={s.id} type="button" data-choice aria-pressed={suspect === s.id} aria-label={s.name} onClick={() => set({ suspect: s.id })} className="relative grid justify-items-center rounded-xl px-1 py-1 text-xs font-bold" style={suspect === s.id ? lit : dim}><svg viewBox="-54 -54 108 112" className={rooms ? 'h-7 w-7' : 'h-8 w-8'}><Cameo id={s.id} r={50} /></svg>{s.short}<Tick note={notes.get(s.id)} /></button>)}</div>
      <div className="grid grid-cols-3 gap-1.5">{WEAPONS.map((w) => <button key={w.id} type="button" data-choice aria-pressed={weapon === w.id} onClick={() => set({ weapon: w.id })} className="relative grid justify-items-center rounded-xl px-1 py-1 text-xs font-bold" style={weapon === w.id ? { ...lit, background: '#8a2333', color: '#fff', boxShadow: '0 0 0 3px #d6ab58' } : { background: '#8a233388' }}><svg viewBox="-50 -50 100 100" className={rooms ? 'h-7 w-7' : 'h-8 w-8'}><Arm id={w.id} /></svg>{w.name}<Tick note={notes.get(w.id)} /></button>)}</div>
      {rooms && <div className="grid grid-cols-3 gap-1.5">{ROOMS.map((r) => <button key={r.id} type="button" data-choice aria-pressed={room === r.id} onClick={() => set({ room: r.id })} className="relative truncate rounded-xl px-1 py-1.5 text-xs font-bold" style={room === r.id ? lit : dim}>{r.name}<Tick note={notes.get(r.id)} /></button>)}</div>}
    </div>
  )
}

const MARKS = ['', '✕', '?', '✓']
/** The detective notes. Your own cards and any you have been shown are marked for you; tap a line for your own marks. */
function Notebook({ notes, store }: { notes: Map<CardId, string>; store: string }) {
  const [marks, setMarks] = useState<Record<string, number>>(() => { try { return JSON.parse(sessionStorage.getItem(store) ?? '{}') as Record<string, number> } catch { return {} } })
  const tap = (id: string) => { const next = { ...marks, [id]: ((marks[id] ?? 0) + 1) % MARKS.length }; setMarks(next); try { sessionStorage.setItem(store, JSON.stringify(next)) } catch { /* Private browsing: the marks last until the page closes. */ } }
  return (
    <div className="grid grid-cols-2 gap-2 rounded-xl p-2" style={{ background: '#efe2c2', color: '#1d1410' }}>
      {[[['Suspects', SUSPECTS], ['Weapons', WEAPONS]], [['Rooms', ROOMS]]].map((col, k) => <div key={k} className="grid content-start gap-0.5">{(col as [string, readonly { id: CardId; name: string }[]][]).map(([title, list]) => <section key={title}><h3 className="border-b border-black/30 text-sm font-extrabold" style={{ color: '#8a2333' }}>{title}</h3>{list.map((c) => { const n = notes.get(c.id); return <button key={c.id} type="button" {...(n ? {} : { 'data-choice': '' })} disabled={!!n} onClick={() => tap(c.id)} className="flex min-h-[1.65rem] w-full items-center gap-1 border-b border-black/10 text-left text-[0.8rem] font-semibold leading-tight"><span className="min-w-0 flex-1 truncate" style={n || marks[c.id] === 1 ? { textDecoration: 'line-through', opacity: 0.6 } : undefined}>{c.name}</span><span className="max-w-[4rem] shrink-0 truncate text-[0.7rem] font-extrabold" style={{ color: '#8a2333' }}>{n ?? MARKS[marks[c.id] ?? 0]}</span></button> })}</section>)}</div>)}
    </div>
  )
}

export function Controller({ board: b, mine, legal, me, players, myTurn, busy, act }: Props) {
  const [tab, setTab] = useState<'now' | 'cards' | 'notes'>('now')
  const [go, setGo] = useState<Spot | null>(null)
  const [pick, setPick] = useState<{ suspect: SuspectId | null; weapon: WeaponId | null; room: RoomId | null }>({ suspect: null, weapon: null, room: null })
  useEffect(() => { setGo(null); if (myTurn) setTab('now') }, [b.phase, b.turn, myTurn])
  const token = b.tokens[me.id]!
  const spot = b.spots[token]
  const name = (id: string) => (id === me.id ? 'You' : findPlayer(players, id).name)
  const notes = known(b, mine, (id) => b.names[id] ?? '')
  const cells = legal.flatMap((a) => (a.type === 'move' ? [a.cell] : []))
  const rooms = legal.flatMap((a) => (a.type === 'enter' ? [a.room] : []))
  const has = (t: string) => legal.some((a) => a.type === t)
  const out = b.out.includes(me.id)
  const q = b.asked.at(-1)
  /** For every room out of reach this turn: the reachable square that brings you closest. */
  const routes = useMemo(() => cells.length === 0 ? [] : (() => { const from = cells.map((cell) => ({ cell, d: distances({ cell }) })); return ROOMS.filter((r) => !rooms.includes(r.id) && !('room' in spot && spot.room === r.id)).map((r) => { const best = from.reduce((x, y) => ((y.d[r.id] ?? 999) < (x.d[r.id] ?? 999) ? y : x)); return { room: r.id, cell: best.cell, left: best.d[r.id] ?? 999 } }).sort((x, y) => x.left - y.left) })(), [cells.join(), rooms.join()])
  const btn = (a: Action, label: string, kind = 'btn-main') => <button data-move className={\`btn \${kind} w-full py-2.5 text-lg leading-tight !whitespace-normal\`} disabled={busy} onClick={() => act(a)}>{label}</button>
  // A tap on the plan picks the nearest place you can really get to, so small squares are easy to hit.
  const tap = (e: MouseEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const [x, y] = [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H]
    const inside = ROOMS.find((o) => rooms.includes(o.id) && x >= o.x && x < o.x + o.w && y >= o.y && y < o.y + o.h)
    if (inside) return setGo({ room: inside.id })
    const near = cells.map((cell) => { const p = xy(cell); return { cell, d: Math.hypot(p.x + 0.5 - x, p.y + 0.5 - y) } }).sort((p, n) => p.d - n.d)[0]
    if (near) setGo({ cell: near.cell })
  }
  const passage = 'room' in spot ? roomOf(spot.room).passage : null
  const tabs = [['now', 'Now'], ['cards', \`My cards \${mine.hand.length}\`], ['notes', 'Notebook']] as const
  const theirs = b.phase === 'disprove' && b.asking !== me.id
  return (
    <div className="flex flex-1 flex-col gap-2">
      {!(myTurn && tab === 'now' && b.phase === 'accusing') && <div className="flex items-center gap-2"><svg viewBox="-54 -54 108 112" className="h-9 w-9 shrink-0"><Cameo id={token} r={50} /></svg><p className="min-w-0 flex-1 leading-tight"><b className="block truncate">{suspectOf(token).name}</b><span className="text-sm text-haze">{out ? 'Out of the hunt' : 'room' in spot ? \`In the \${roomOf(spot.room).name}\` : 'In the hallway'}</span></p></div>}
      <div className="flex gap-1.5">{tabs.map(([t, l]) => <button key={t} type="button" data-choice aria-pressed={tab === t} onClick={() => setTab(t)} className="flex-1 whitespace-nowrap rounded-lg py-1.5 text-sm font-bold" style={tab === t ? lit : dim}>{l}</button>)}</div>
      {tab === 'notes' ? <Notebook notes={notes} store={\`ravenmoor:\${me.id}:\${mine.hand.join()}\`} /> : tab === 'cards' ? <div className="grid grid-cols-3 gap-2">{mine.hand.map((c) => <svg key={c} viewBox="-67 -92 138 190" role="img" aria-label={cardName(c)}><CardFace id={c} /></svg>)}</div>
        : myTurn && b.phase === 'move' ? <>
          <button type="button" className="mx-auto block w-full max-w-[max(15.200rem,42dvh)]" aria-label="Plan of the house"><svg viewBox={\`-10 -10 \${W * C + 20} \${H * C + 20}\`} onClick={tap} className="block w-full"><Plan b={b} small goal={{ cells, rooms }} picked={go} /></svg></button>
          <p className="text-center text-sm font-semibold">You rolled {b.roll}. {rooms.length ? 'Enter a room, or tap the plan.' : 'Tap the plan, or head for a room.'}</p>
          <div className="no-bar -mx-4 flex gap-1.5 overflow-x-auto px-4">{routes.map((r) => <button key={r.room} type="button" data-choice aria-pressed={!!go && 'cell' in go && go.cell === r.cell} onClick={() => setGo({ cell: r.cell })} className="shrink-0 rounded-xl px-3 py-1.5 text-left text-sm font-bold leading-tight" style={!!go && 'cell' in go && go.cell === r.cell ? lit : dim}>{roomOf(r.room).name}<span className="block text-xs font-semibold opacity-80">{r.left} to go</span></button>)}</div></>
        : myTurn && b.phase === 'suggest' ? <><p className="text-center font-semibold">In the {roomOf((spot as { room: RoomId }).room).name}, who and with what?</p><Pickers {...pick} notes={notes} set={(p) => setPick({ ...pick, ...p })} /></>
        : myTurn && b.phase === 'accusing' ? <><p className="text-center text-sm font-semibold">Name all three. Wrong, and you cannot win.</p><Pickers {...pick} notes={notes} rooms set={(p) => setPick({ ...pick, ...p })} /></>
        : (
          <div className="my-auto grid gap-2 text-center">
            {mine.caseFile ? <><p className="font-display font-semibold text-2xl text-gold">The Case File</p><div className="mx-auto grid w-full max-w-xs grid-cols-3 gap-2">{[mine.caseFile.suspect, mine.caseFile.weapon, mine.caseFile.room].map((c) => <svg key={c} viewBox="-67 -92 138 190"><CardFace id={c} /></svg>)}</div>{out && b.phase !== 'done' && <p className="text-sm text-haze">Keep it to yourself. You still show cards when asked.</p>}</>
              : q && b.phase !== 'start' || q && !myTurn ? <><p className="font-display font-semibold text-xl text-gold">{q.by === me.id ? 'Your Suggestion' : \`\${name(q.by)} suggests\`}</p><div className="mx-auto grid w-full max-w-xs grid-cols-3 gap-2">{[q.suspect, q.weapon, q.room].map((c) => <svg key={c} viewBox="-67 -92 138 190"><CardFace id={c} /></svg>)}</div><p role="status" className="font-semibold leading-snug">{(() => { const last = mine.seen.at(-1); return q.shownBy ? (q.by === me.id && last ? \`\${name(q.shownBy)} showed you: \${cardName(last.card)}\` : \`\${name(q.shownBy)} showed \${q.by === me.id ? 'you' : name(q.by)} a card.\`) : b.phase === 'disprove' ? '' : 'Nobody could prove it false.' })()}</p></>
              : <p className="text-lg leading-snug text-(--soft)">{myTurn ? ('room' in spot ? 'Leave the room to make a new Suggestion.' : 'Get to a room to make a Suggestion.') : 'Somebody in this house did it.'}</p>}
          </div>
        )}
      <div className="sticky bottom-0 z-10 mt-auto grid gap-2 pb-1 pt-1">
        {myTurn && tab !== 'now' ? <button type="button" data-choice className="btn btn-main py-2.5" onClick={() => setTab('now')}>Back to your turn</button>
          : !myTurn ? <Waiting>{b.phase === 'done' ? 'The case is closed.' : theirs ? \`\${name(b.asking!)} has to show a card.\` : \`\${name(b.turn)} is investigating.\`}</Waiting>
          : b.phase === 'start' ? <>{has('roll') ? btn({ type: 'roll' }, 'Roll the die') : btn({ type: 'stay' }, 'Every way out is blocked. Wait')}{has('passage') && btn({ type: 'passage' }, \`Secret Passage to the \${roomOf(passage!).name}\`, 'btn-soft')}{has('suggest-here') && btn({ type: 'suggest-here' }, 'Stay and make a Suggestion', 'btn-soft')}<button data-move className="btn btn-ghost py-1.5 text-sm" disabled={busy} onClick={() => act({ type: 'accusing' })}>Make an Accusation</button></>
          : b.phase === 'move' ? <div className={\`grid gap-1.5 \${rooms.length + (go ? 1 : 0) > 1 ? 'grid-cols-2' : ''}\`}>{rooms.map((r) => <button key={r} data-move className="btn btn-main px-2 py-2 leading-tight !whitespace-normal" disabled={busy} onClick={() => act({ type: 'enter', room: r })}>Enter the {roomOf(r).name}</button>)}{cells.length > 0 && (go || !rooms.length) && <button data-move className={\`btn \${rooms.length ? 'btn-soft' : 'btn-main'} px-2 py-2.5 leading-tight !whitespace-normal\`} disabled={busy || !go || !('cell' in go)} onClick={() => go && 'cell' in go && act({ type: 'move', cell: go.cell })}>{go && 'cell' in go ? 'Move to the marked square' : 'Choose where to go'}</button>}</div>
          : b.phase === 'suggest' ? <button data-move className="btn btn-main py-2.5 text-base leading-tight !whitespace-normal" disabled={busy || !pick.suspect || !pick.weapon} onClick={() => pick.suspect && pick.weapon && act({ type: 'suggest', suspect: pick.suspect, weapon: pick.weapon })}>{pick.suspect && pick.weapon ? \`Suggest \${suspectOf(pick.suspect).name} with the \${cardName(pick.weapon)}\` : 'Choose a suspect and a weapon'}</button>
          : b.phase === 'accusing' ? <div className="grid grid-cols-[auto_1fr] gap-2"><button data-move className="btn btn-line px-5 py-2.5" disabled={busy} onClick={() => act({ type: 'back' })}>Back</button><button data-move className="btn btn-danger py-2.5" disabled={busy || !pick.suspect || !pick.weapon || !pick.room} onClick={() => pick.suspect && pick.weapon && pick.room && act({ type: 'accuse', suspect: pick.suspect, weapon: pick.weapon, room: pick.room })}>Accuse</button></div>
          : b.phase === 'disprove' ? <><p className="text-center font-semibold">Choose a card to show {name(b.turn)}. Nobody else sees it.</p>{legal.map((a) => a.type === 'show' && <button key={a.card} data-move className="btn btn-main py-2.5" disabled={busy} onClick={() => act(a)}>Show {cardName(a.card)}</button>)}</>
          : <>{btn({ type: 'end' }, 'End turn')}<button data-move className="btn btn-ghost py-1.5 text-sm" disabled={busy} onClick={() => act({ type: 'accusing' })}>Make an Accusation</button></>}
      </div>
    </div>
  )
}
`;export{e as default};