var e=`import { useEffect, useRef, useState } from 'react'
import { plural } from '../../../shared/game'
import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { boatAt, crew, MESSAGES, type Action, type Message, type Private, type Public } from './engine'
import { arrange, BoatBack, BoatFront, Creature, Find, HALF, HAVENS, HexRing, Pawn, Scene, spot } from './pieces'
import { CENTER, SPACES } from './sea'

type Props = ControllerProps<Public, Private, Action>
/** Something you can move: a person, a boat or a creature, and the space it is on. */
interface Unit { id: string; kind: 'person' | 'boat' | 'creature'; n: number; at: number }
/** One thing to do with it, at a space of the sea, or on a safe island. */
interface Choice { unit: string | null; at: number | null; haven?: number; label: string; action: Action }
const W = HALF.x * 2, H = HALF.y * 2
/** Half a phone's width of the sea at a time: the map can be dragged. */
const PX = 560
const pos = (n: number) => { const { x, y } = spot(n); return { left: \`\${((x + HALF.x) / W) * 100}%\`, top: \`\${((y + HALF.y) / H) * 100}%\` } }

export function Controller(p: Props) { return <Turn key={\`\${p.board.last.n}-\${p.board.phase}-\${p.board.turn}-\${p.board.attack?.asked.length ?? 0}\`} {...p} /> }
/** Where the map was before, so that it stays there from one move to the next. */
let seen: { left: number; top: number } | null = null
function Turn({ board: b, mine, me, players, legal, myTurn, busy, act }: Props) {
  const [card, setCard] = useState<Message | null>(null)
  const [unit, setUnit] = useState<string | null>(null)
  const [at, setAt] = useState<{ sea: number | null; haven?: number } | null>(null)
  const [value, setValue] = useState<number>(mine.ready[0] ?? 1)
  const map = useRef<HTMLDivElement>(null)
  useEffect(() => { const m = map.current; if (!m) return; if (seen && b.phase !== 'people') m.scrollTo(seen); else m.scrollTo((m.scrollWidth - m.clientWidth) / 2, (m.scrollHeight - m.clientHeight) / 2) }, [b.phase])
  const can = myTurn && !busy
  const name = (id: string) => findPlayer(players, id).name
  const spaceOf = (kind: Unit['kind'], n: number) => { if (kind === 'boat') return b.boats[n]!.at; if (kind === 'creature') return b.creatures[n]!.at; const p = b.people[n]!.place; return p.on === 'boat' ? b.boats[p.n]!.at : p.n }
  const make = (kind: Unit['kind'], n: number): Unit => ({ id: \`\${kind}\${n}\`, kind, n, at: spaceOf(kind, n) })
  const units = new Map<string, Unit>()
  const choices: Choice[] = []
  const add = (u: Unit | null, c: Omit<Choice, 'unit'>) => { if (u) units.set(u.id, u); choices.push({ ...c, unit: u?.id ?? null }) }
  if (myTurn) for (const a of legal) {
    if (a.type === 'place' && a.value === value) add(null, { at: a.at, label: \`Put a \${value} here\`, action: a })
    if (a.type === 'boat') add(null, { at: a.at, label: 'Put a boat here', action: a })
    if (a.type === 'sink') add(null, { at: a.at, label: \`Sink this \${b.next}\`, action: a })
    if (a.type === 'beast') { const u = make('creature', a.creature); add(u, { at: a.to, label: 'Move it here', action: a }) }
    if (card && a.type === 'play' && a.message === card) add(make(card === 'swim' ? 'person' : card === 'wind' ? 'boat' : 'creature', a.piece), { at: a.to, label: \`Play: \${MESSAGES[card].title}\`, action: a })
    if (!card && a.type === 'row') add(make('boat', a.boat), { at: a.to, label: 'Row here', action: a })
    if (!card && a.type === 'go') { const u = make('person', a.who); add(u, a.to.on === 'safe' ? { at: null, haven: a.to.n, label: 'Step ashore', action: a } : { at: a.to.on === 'boat' ? b.boats[a.to.n]!.at : a.to.n, label: a.to.on === 'boat' ? 'Into the boat' : a.to.on === 'land' ? 'Walk here' : b.people[a.who]!.place.on === 'sea' ? 'Swim here' : 'Into the sea', action: a }) }
  }
  const all = [...units.values()]
  const mover = unit ? units.get(unit) : undefined
  const here = mover ? all.filter((u) => u.at === mover.at) : []
  const open = choices.filter((c) => c.unit === (mover?.id ?? null))
  const picked = at ? open.filter((c) => (at.haven !== undefined ? c.haven === at.haven : c.at === at.sea)) : []
  const ashore = open.find((c) => c.haven !== undefined)
  const sources = [...new Set(all.map((u) => u.at))]
  const goals = [...new Set(open.flatMap((c) => (c.at === null || c.at === mover?.at ? [] : [c.at])))]
  const same = open.filter((c) => c.at !== null && c.at === mover?.at)
  const pick = (id: string | null) => { setUnit(id); setAt(null) }
  const cards = [...new Set(mine.messages)]
  const ready = (m: Message) => legal.some((a) => a.type === 'play' && a.message === m)
  const send = (a: Action) => { const m = map.current; if (m) seen = { left: m.scrollLeft, top: m.scrollTop }; act(a) }
  const tapAt = (n: number) => {
    if (goals.includes(n)) return setAt({ sea: n })
    const list = all.filter((u) => u.at === n)
    if (list.length) pick(list[(list.findIndex((u) => u.id === unit) + 1) % list.length]!.id)
  }
  const face = (u: Unit) => (u.kind === 'person' ? <g transform="translate(0 20)"><Pawn p={me} wet={b.people[u.n]!.place.on === 'sea'} /></g> : u.kind === 'boat' ? <g transform="scale(.72)"><BoatBack /><BoatFront /></g> : <g transform="translate(0 6) scale(.62)"><Creature kind={b.creatures[u.n]!.kind} /></g>)
  const inBoat = mover?.kind === 'boat' ? crew(b, mover.n).length : 0
  const line = b.phase === 'done' ? 'The volcano has the last word.'
    : !myTurn && b.phase === 'people' ? \`\${plural(mine.ready.length, 'person', 'people')} still to place\`
    : !myTurn && b.phase === 'boats' ? \`\${plural(2 - b.boatsPut[me.id]!, 'boat')} still to put out\`
    : !myTurn ? \`\${b.saved[me.id]} safe. \${plural(b.people.filter((p) => p.owner === me.id && ['land', 'sea', 'boat'].includes(p.place.on)).length, 'person', 'people')} still to save\`
      : { people: 'Put one of your people on empty land', boats: 'Put a boat next to the island', move: card ? MESSAGES[card].text : \`\${plural(b.points, 'move')} left. Drag the map, tap a bright space\`, sink: \`Sink one \${b.next} that touches water\`, roll: 'Which creature stirs?', beast: 'You may move one of these creatures', defend: \`A \${b.creatures[b.attack?.creature ?? -1]?.kind ?? 'creature'} is coming for you!\`, done: '' }[b.phase]
  const at2 = arrange(b)
  return (
    <div className="flex flex-1 flex-col gap-2">
      <p className="text-center font-bold leading-tight" role="status">{line}</p>
      <div className="relative -mx-3 min-h-[15.6rem] flex-1">
        <div ref={map} className="absolute inset-0 overflow-auto overscroll-contain rounded-xl border-2 border-(--edge) [scrollbar-width:none]" style={{ touchAction: 'pan-x pan-y' }}>
          <div className="relative" style={{ width: \`max(\${PX}px, 100%)\`, aspectRatio: \`\${W}/\${H}\` }}>
            <svg viewBox={\`\${-HALF.x} \${-HALF.y} \${W} \${H}\`} className="absolute inset-0 h-full w-full">
              <Scene b={b} players={players} sunk={<>
                {can && !mover && [...sources, ...goals].map((n) => <HexRing key={n} n={n} stroke="#fff" w={5} fill="#ffffff2e" />)}
                {can && mover && goals.map((n) => <HexRing key={n} n={n} stroke="#fff" w={5} fill="#ffffff40" />)}
                {mover && <HexRing n={mover.at} stroke="#FFE27A" w={8} />}
                {b.attack && <HexRing n={b.attack.to} stroke="#E4572E" w={9} glow />}
                {b.last.at !== null && !myTurn && <HexRing n={b.last.at} stroke="#FFE27A" />}
              </>}>
                {at?.sea != null && <HexRing n={at.sea} stroke="#E4572E" w={10} />}
                {mover?.kind === 'person' && at2.person[mover.n] && <circle cx={at2.person[mover.n]!.x} cy={at2.person[mover.n]!.y - 18} r="29" fill="none" stroke="#FFE27A" strokeWidth="5" />}
              </Scene>
            </svg>
            {can && SPACES.map((_, n) => (sources.includes(n) || goals.includes(n)) && <button key={n} type="button" data-choice aria-pressed={at?.sea === n || mover?.at === n} aria-label={\`\${goals.includes(n) ? 'Go to' : 'Choose'} row \${SPACES[n]!.r + 7}, space \${n === CENTER ? 'in the middle' : n + 1}\`} onClick={() => tapAt(n)} className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ ...pos(n), width: '7%', height: '8.2%' }} />)}
            {can && ashore && <button type="button" data-choice aria-label="Go to the safe island" onClick={() => setAt({ sea: null, haven: ashore.haven! })} className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-white" style={{ left: \`\${((HAVENS[ashore.haven!]!.x + HALF.x) / W) * 100}%\`, top: \`\${((HAVENS[ashore.haven!]!.y + HALF.y) / H) * 100}%\`, width: '15%', height: '15%' }} />}
          </div>
        </div>
      </div>
      <div className="grid min-h-[6.2rem] content-end gap-2">
        {!myTurn ? <>
          {b.last.under === 'message' && b.last.playerId === me.id && mine.messages.length > 0 && <p className="text-center font-bold text-(--color-gold)">You found: {MESSAGES[mine.messages[mine.messages.length - 1]!].title}</p>}
          {mine.messages.length > 0 && b.phase !== 'done' && <p className="text-center text-sm leading-tight">Your messages: {mine.messages.map((m) => MESSAGES[m].title).join(', ')}</p>}
          <Waiting>{b.phase === 'done' ? 'Look at the TV.' : b.phase === 'defend' ? \`\${name(b.attack!.asked[0]!)} is thinking.\` : \`\${name(b.turn)} \${b.phase === 'people' ? 'is placing somebody' : b.phase === 'boats' ? 'is putting out a boat' : 'is on the move'}.\`}</Waiting>
        </> : b.phase === 'people' ? <>
          <div className="flex flex-wrap justify-center gap-1">{[...new Set(mine.ready)].map((v) => { const n = mine.ready.filter((x) => x === v).length; return <button key={v} type="button" data-choice aria-pressed={value === v} aria-label={\`Worth \${plural(v, 'point')}, \${n} left\`} onClick={() => setValue(v)} className={\`btn \${value === v ? 'btn-soft' : 'btn-line'} !gap-0.5 !px-2.5 py-1.5 text-lg\`}>{v}{n > 1 && <span className="text-xs">×{n}</span>}</button> })}</div>
          <p className="text-center text-sm leading-tight">Points for this person. Remember who!</p>
        </> : b.phase === 'roll' ? <>
          {b.last.under && <div className="flex items-center justify-center gap-3"><svg viewBox="-50 -50 100 100" className="h-14 w-14"><Find under={b.last.under} /></svg><p className="font-bold leading-tight">{b.last.under === 'message' && mine.messages.length ? <>You found a message: {MESSAGES[mine.messages[mine.messages.length - 1]!].title}<span className="block text-sm font-normal">{MESSAGES[mine.messages[mine.messages.length - 1]!].text}</span></> : b.last.text}</p></div>}
          <button data-move className="btn btn-main w-full py-3.5 text-lg" disabled={busy} onClick={() => send({ type: 'roll' })}>Roll the die</button>
        </> : b.phase === 'defend' ? <div className="grid grid-cols-2 gap-2">
          <button data-move className="btn btn-main py-3 !whitespace-normal leading-tight" disabled={busy} onClick={() => send({ type: 'defend', use: true })}>{b.creatures[b.attack!.creature]!.kind === 'shark' ? MESSAGES['kill-shark'].title : MESSAGES.harpoon.title}</button>
          <button data-move className="btn btn-line py-3 !whitespace-normal leading-tight" disabled={busy} onClick={() => send({ type: 'defend', use: false })}>Let it happen</button>
        </div> : null}
        {myTurn && b.phase === 'move' && !mover && cards.length > 0 && <div className="flex flex-wrap justify-center gap-1.5">{cards.map((m) => <button key={m} type="button" data-choice aria-pressed={card === m} disabled={!ready(m) || busy} onClick={() => { setCard(card === m ? null : m); pick(null) }} className={\`btn \${card === m ? 'btn-soft' : 'btn-line'} !px-2.5 py-1 text-xs\`}>{MESSAGES[m].title}{mine.messages.filter((x) => x === m).length > 1 && \` ×\${mine.messages.filter((x) => x === m).length}\`}</button>)}</div>}
        {myTurn && mover && here.length > 1 && <div className="flex justify-center gap-1.5">{here.map((u) => <button key={u.id} type="button" data-choice aria-pressed={u.id === mover.id} aria-label={u.kind === 'person' ? \`Person \${here.filter((x) => x.kind === 'person').indexOf(u) + 1}\` : u.kind} onClick={() => pick(u.id)} className={\`btn \${u.id === mover.id ? 'btn-soft' : 'btn-line'} !p-0.5\`}><svg viewBox="-28 -28 56 56" className="h-9 w-11">{face(u)}</svg></button>)}</div>}
        {myTurn && ['people', 'boats', 'move', 'sink', 'beast'].includes(b.phase) && <div className="grid auto-cols-fr grid-flow-col gap-2">
          {b.phase === 'move' && !card && !mover && <button data-move className="btn btn-line py-3" disabled={busy} onClick={() => send({ type: 'done' })}>Stop moving</button>}
          {b.phase === 'beast' && <button data-move className="btn btn-line py-3" disabled={busy} onClick={() => send({ type: 'stay' })}>Leave them</button>}
          {(card || (mover && here.length < 2 && b.phase !== 'beast')) && <button type="button" data-choice className="btn btn-line py-3" onClick={() => { setCard(null); pick(null) }}>Back</button>}
          {ashore && !(at && picked.some((c) => c.haven !== undefined)) && <button data-move className="btn btn-main py-3" disabled={busy} onClick={() => send(ashore.action)}>Step ashore</button>}
          {!at && same.map((c) => <button key={c.label} data-move className="btn btn-soft py-3" disabled={busy} onClick={() => send(c.action)}>{c.label}</button>)}
          {picked.map((c) => <button key={c.label} data-move className="btn btn-main py-3 !whitespace-normal leading-tight" disabled={busy} onClick={() => send(c.action)}>{c.label}</button>)}
          {!at && !mover && !(b.phase === 'move' && !card) && b.phase !== 'beast' && <button className="btn btn-main py-3" disabled>{all.length ? 'Choose who' : 'Tap a bright space'}</button>}
        </div>}
        {myTurn && mover && !at && <p className="text-center text-sm leading-tight">{mover.kind === 'boat' ? (inBoat ? \`The boat, with \${plural(inBoat, 'person', 'people')}\` : 'An empty boat') : mover.kind === 'person' ? 'One of your people' : 'This creature'}. {goals.length ? 'Tap where to go.' : ''}</p>}
        {b.phase === 'boats' && at?.sea != null && boatAt(b, at.sea) !== null && <p className="text-center text-sm">There is a boat already.</p>}
      </div>
    </div>
  )
}
`;export{e as default};