var e=`import { useEffect, useMemo, useState } from 'react'
import { plural } from '../../../shared/game'
import { clock, useSeconds, Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import type { Action, Private, Public } from './engine'
import { CREAM, DEEP, SEA, SUN, Tile } from './pieces'
import { arrange, colourOfTile, isJoker, nameOf, numberOf, problem, read, standsOn } from './tiles'

const Face = ({ t, on, fresh, bad }: { t: number; on?: boolean; fresh?: boolean; bad?: boolean }) => <svg viewBox="-41 -53 84 110" className="block h-full w-full" aria-hidden="true"><Tile t={t} on={!!on} fresh={!!fresh} bad={!!bad} /></svg>

/** Tap tiles to pick them up, from the rack or the table, then tap where they go. Nothing is sent until Play. */
export function Controller({ board: b, mine, me, players, myTurn, busy, act }: ControllerProps<Public, Private, Action>) {
  const [draft, setDraft] = useState<number[][]>(b.table)
  const [picked, setPicked] = useState<number[]>([])
  const [byColour, setByColour] = useState(true)
  const seconds = useSeconds(b.left, \`\${b.round}-\${b.turns}\`)
  const stamp = \`\${b.round}-\${b.turns}-\${b.phase}\`
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { setDraft(b.table); setPicked([]) }, [stamp])
  const was = useMemo(() => standsOn(b.table), [b.table])
  const laid = new Set(draft.flat())
  const own = new Set(mine.rack)
  const rack = mine.rack.filter((t) => !laid.has(t)).sort((x, y) => (byColour ? Number(isJoker(x)) - Number(isJoker(y)) || colourOfTile(x) - colourOfTile(y) || numberOf(x) - numberOf(y) : Number(isJoker(x)) - Number(isJoker(y)) || numberOf(x) - numberOf(y) || colourOfTile(x) - colourOfTile(y)))
  const played = mine.rack.filter((t) => laid.has(t))
  const key = (sets: number[][]) => sets.map((s) => [...s].sort((x, y) => x - y).join()).sort().join('|')
  const changed = key(draft) !== key(b.table)
  const why = changed ? problem(b.table, draft, mine.rack, b.opened[me.id]!) : null
  const pick = (t: number) => setPicked((p) => (p.includes(t) ? p.filter((x) => x !== t) : [...p, t]))
  /** Moves the picked tiles to one of the sets, to a new set (-1), or back to the rack (-2). */
  const drop = (to: number) => {
    const next = draft.map((s, i) => { const rest = s.filter((t) => !picked.includes(t)); return i === to ? arrange([...rest, ...picked], was) : rest.length === s.length ? s : arrange(rest, was) })
    if (to === -1) next.push(arrange(picked, was))
    setDraft(next.filter((s) => s.length))
    setPicked([])
  }
  const owns = picked.length > 0 && picked.every((t) => own.has(t))
  const first = !b.opened[me.id]
  const start = first ? draft.filter((s) => s.some((t) => own.has(t))).reduce((n, s) => n + (read(s)?.points ?? 0), 0) : 0

  if (b.phase !== 'play') {
    const points = b.rounds.at(-1)?.points[me.id] ?? 0
    return <div className="my-auto grid gap-3 text-center"><p className="font-display font-semibold text-5xl" style={{ color: SUN }}>{points > 0 ? \`+\${points}\` : points}</p><p className="text-lg">{points > 0 ? 'You won the round.' : 'for the tiles left on your rack'}</p><Waiting>Your total is {b.scores[me.id]}. {b.phase === 'scored' ? 'The next round is about to start.' : ''}</Waiting></div>
  }
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <div className="flex min-h-7 items-center justify-between gap-2 text-sm font-bold"><span style={{ color: myTurn ? SUN : CREAM }}>{myTurn ? (first ? \`First play: \${start} of 30 points\` : 'Your turn') : \`\${findPlayer(players, b.turn).name} is playing\`}</span>{b.config.clock > 0 && <span role="timer" className="text-base" style={{ color: seconds <= 15 ? '#ffb29d' : CREAM }}>{clock(seconds)}</span>}</div>
      <div className="shrink-0 overflow-y-auto rounded-xl p-1.5" style={{ background: SEA, height: \`max(7rem, calc(100dvh - \${17.5 + 2.75 * Math.min(3, Math.max(1, Math.ceil(rack.length / 8)))}rem))\` }} aria-label="The table">
        <div className="flex flex-wrap items-start gap-1.5">
          {draft.map((s, i) => {
            const bad = !read(s)
            return <div key={i} className="flex items-center rounded-md p-0.5" style={{ background: bad ? '#8f241a' : \`\${DEEP}a0\` }}>{s.map((t) => <button key={t} type="button" {...(myTurn ? { 'data-choice': '' } : {})} disabled={!myTurn} aria-label={nameOf(t)} aria-pressed={picked.includes(t)} onClick={() => pick(t)} className="h-9 w-7"><Face t={t} on={picked.includes(t)} fresh={own.has(t)} /></button>)}{picked.length > 0 && !picked.every((t) => s.includes(t)) && <button type="button" data-choice aria-label={\`Add to set \${i + 1}\`} onClick={() => drop(i)} className="ml-0.5 grid h-9 w-7 place-items-center rounded-md text-xl font-extrabold" style={{ background: SUN, color: '#3b2503' }}>+</button>}</div>
          })}
          {picked.length > 0 && <button type="button" data-choice onClick={() => drop(-1)} className="h-10 rounded-md px-3 text-sm font-extrabold" style={{ background: SUN, color: '#3b2503' }}>New set</button>}
          {!draft.length && !picked.length && <p className="w-full py-6 text-center text-sm font-bold" style={{ color: CREAM }}>{myTurn ? 'Tap tiles, then New set' : 'The table is empty'}</p>}
        </div>
      </div>
      <p className="min-h-9 text-center text-sm leading-tight text-(--soft)" role="status">{why ?? (changed ? 'That works. Play when you are ready.' : myTurn ? (picked.length ? 'Now tap + on a set, or New set.' : first ? 'Use your own tiles only for your first play.' : 'Tap tiles on your rack or the table to move them.') : b.last?.text ?? '')}</p>
      <div className="rounded-xl p-1.5" style={{ background: '#e9dcbd' }}>
        <div className="flex max-h-36 flex-wrap content-start gap-y-0.5 overflow-y-auto" aria-label="Your rack">{rack.map((t) => <button key={t} type="button" {...(myTurn ? { 'data-choice': '' } : {})} disabled={!myTurn} aria-label={nameOf(t)} aria-pressed={picked.includes(t)} onClick={() => pick(t)} className="h-11 w-1/8"><Face t={t} on={picked.includes(t)} /></button>)}{!rack.length && <p className="w-full py-2 text-center font-bold" style={{ color: DEEP }}>Every tile is on the table</p>}</div>
        <div className="mt-1 flex items-center justify-between text-xs font-extrabold" style={{ color: DEEP }}><span>{plural(rack.length, 'tile')}</span>{owns && picked.some((t) => laid.has(t)) ? <button type="button" data-choice className="rounded px-2 py-1" style={{ background: SUN }} onClick={() => drop(-2)}>Back to the rack</button> : <button type="button" data-choice className="rounded px-2 py-1" style={{ background: '#cdb88c' }} onClick={() => setByColour(!byColour)}>Sort by {byColour ? 'number' : 'colour'}</button>}</div>
      </div>
      {myTurn && <div className="mt-auto grid grid-cols-2 gap-2">
        {changed ? <button type="button" data-choice className="btn btn-soft py-3" onClick={() => { setDraft(b.table); setPicked([]) }}>Undo all</button> : <button data-move className="btn btn-soft py-3" disabled={busy} onClick={() => act({ type: b.pouch ? 'draw' : 'pass' })}>{b.pouch ? 'Draw a tile' : 'Pass'}</button>}
        <button data-move className="btn btn-main py-3" disabled={busy || !changed || !!why} onClick={() => act({ type: 'play', sets: draft })}>{played.length ? \`Play \${plural(played.length, 'tile')}\` : 'Play'}</button>
      </div>}
    </div>
  )
}
`;export{e as default};