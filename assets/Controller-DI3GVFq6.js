var e=`import { useEffect, useState } from 'react'
import { plural } from '../../../shared/game'
import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { FIELDS, homeCells, NAMES } from './army'
import type { Action, Private, Public } from './engine'
import { CORAL, Ground, Kid } from './pieces'

/** Your own side is always at the bottom of your phone. Only you see your ranks. */
export function Controller({ board: b, mine, legal, me, players, myTurn, busy, act }: ControllerProps<Public, Private, Action>) {
  const [from, setFrom] = useState<number | null>(null)
  const [back, setBack] = useState<number | null>(null)
  const side = b.seats.indexOf(me.id) as 0 | 1
  const field = FIELDS[b.config.size]
  const n = field.n
  const foe = findPlayer(players, b.seats[1 - side])
  useEffect(() => { setFrom(null); setBack(null) }, [b.turns, b.phase])
  /** Turns the field round for Blue. The same sum turns it back. */
  const view = (c: number) => (side ? n * n - 1 - c : c)
  const placing = b.phase === 'place'
  const cells = placing ? homeCells(field, side).map(view).sort((x, y) => x - y).map(view) : Array.from({ length: n * n }, (_, i) => view(i))
  const top = placing ? n - field.rows : 0
  const spot = (c: number): [number, number] => { const v = view(c); return [(v % n) * 100 + 50, (Math.floor(v / n) - top) * 100 + 50] }
  const moves = legal.flatMap((a) => (a.type === 'move' ? [a] : []))
  const rescues = legal.flatMap((a) => (a.type === 'rescue' ? [a] : []))
  const ranks = [...new Set(rescues.map((a) => a.rank))].sort((x, y) => y - x)
  const targets = b.phase === 'rescue' ? (back === null ? [] : rescues.filter((a) => a.rank === back).map((a) => a.cell)) : from === null || placing ? [] : moves.filter((a) => a.from === from).map((a) => a.to)
  const live = (c: number) => (placing ? myTurn : targets.includes(c) || (b.phase === 'play' && moves.some((a) => a.from === c)))
  const tap = (c: number) => {
    if (placing) { if (from === null || from === c) setFrom(from === c ? null : c); else { act({ type: 'swap', a: from, b: c }); setFrom(null) } return }
    if (targets.includes(c)) { if (b.phase === 'rescue') act({ type: 'rescue', rank: back!, cell: c }); else act({ type: 'move', from: from!, to: c }) } else setFrom(from === c ? null : c)
  }
  const l = b.last
  const strike = l && (() => { const mineFirst = l.playerId === me.id; const own = mineFirst ? l.attacker : l.defender; const their = mineFirst ? l.defender : l.attacker; const iWon = l.outcome === (mineFirst ? 'attacker' : 'defender'); const them = their === null ? 'a secret piece' : \`their \${NAMES[their]}\`; const us = own === null ? 'your piece' : \`your \${NAMES[own]}\`; return l.outcome === 'both' ? \`Both fell: \${us} and \${them}.\` : iWon ? \`\${us[0]!.toUpperCase()}\${us.slice(1)} beat \${them}.\` : \`\${us[0]!.toUpperCase()}\${us.slice(1)} fell to \${them}.\` })()
  const chosen = from === null ? null : mine.ranks[from]
  const status = b.phase === 'done' ? strike ?? 'The war is over.' : placing ? (myTurn ? (chosen === null || chosen === undefined ? 'Tap two pieces to swap them.' : \`\${NAMES[chosen]} picked. Tap another to swap.\`) : 'Your army is in place.')
    : b.phase === 'rescue' && myTurn ? (back === null ? 'You reached the far row. Whom do you rescue?' : \`Tap where the \${NAMES[back]} returns.\`)
    : myTurn ? (chosen === null || chosen === undefined ? strike ?? 'Tap a piece to move.' : \`\${NAMES[chosen]}: tap where to go.\`) : strike ?? \`\${foe.name} is thinking.\`
  return (
    <div className="flex flex-1 flex-col gap-2.5">
      <p className="grid min-h-10 place-items-center text-center text-[0.95rem] font-bold leading-tight" role="status">{status}</p>
      <div className="relative mx-auto w-full max-w-[24rem] overflow-hidden rounded-xl" style={{ aspectRatio: placing ? \`\${n} / \${field.rows * 1.35}\` : '1' }}>
        <svg viewBox={placing ? \`0 0 \${n * 100} \${field.rows * 100}\` : \`0 0 \${n * 100} \${n * 100}\`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
          {placing ? <rect width={n * 100} height={field.rows * 100} fill="#e3eef9" /> : <Ground n={n} lakes={field.lakes} rows={field.rows} />}
          {b.moved && !placing && [b.moved.from, b.moved.to].map((c, i) => { const [x, y] = spot(c); return <rect key={i} x={x - 47} y={y - 47} width="94" height="94" rx="20" fill={CORAL} opacity={i ? 0.5 : 0.28} /> })}
          {from !== null && (() => { const [x, y] = spot(from); return <rect x={x - 48} y={y - 48} width="96" height="96" rx="20" fill="#ffd27a" stroke="#b06a10" strokeWidth="7" /> })()}
          {b.field.filter((p) => !placing || p.side === side).map((p) => { const [x, y] = spot(p.cell); const rank = p.rank ?? (p.side === side ? mine.ranks[p.cell] : undefined); return <g key={p.id} transform={\`translate(\${x} \${y}) scale(1.02 \${placing ? 0.8 : 1.02})\`}><Kid side={p.side} {...(rank === undefined ? {} : { rank })} /></g> })}
          {targets.map((c) => { const [x, y] = spot(c); return <circle key={c} cx={x} cy={y} r="44" fill="#ffd27a55" stroke="#b06a10" strokeWidth="8" /> })}
        </svg>
        <div className="absolute inset-0 grid" style={{ gridTemplateColumns: \`repeat(\${n}, 1fr)\`, gridTemplateRows: \`repeat(\${placing ? field.rows : n}, 1fr)\` }}>{cells.map((c) => { const on = live(c); const r = mine.ranks[c]; const move = !placing && targets.includes(c); return <button key={c} type="button" disabled={!on || busy} {...(on ? { [move ? 'data-move' : 'data-choice']: '' } : {})} aria-pressed={from === c} aria-label={\`\${r === undefined ? 'Square' : NAMES[r]} \${(c % n) + 1}, \${Math.floor(c / n) + 1}\`} onClick={() => tap(c)} /> })}</div>
      </div>
      {placing ? myTurn ? <div className="mt-auto grid gap-2"><p className="text-center text-sm text-(--soft)">The top row faces the enemy. The Flag and Bombs never move.</p><div className="grid grid-cols-2 gap-2"><button data-move className="btn btn-soft py-3" disabled={busy} onClick={() => act({ type: 'shuffle' })}>Shuffle</button><button data-move className="btn btn-main py-3" disabled={busy} onClick={() => act({ type: 'ready' })}>Ready</button></div></div> : <div className="my-auto"><Waiting>Waiting for {foe.name} to line up.</Waiting></div>
        : b.phase === 'rescue' && myTurn ? <div className="mt-auto grid gap-2"><div className="flex flex-wrap justify-center gap-1.5">{ranks.map((r) => <button key={r} type="button" data-choice aria-pressed={back === r} onClick={() => setBack(r)} className="rounded-lg px-2.5 py-1.5 text-sm font-bold" style={{ background: back === r ? '#ffd27a' : '#ffffff1f', color: back === r ? '#3a2305' : undefined }}>{NAMES[r]}</button>)}</div><button data-move className="btn btn-soft py-2.5" disabled={busy} onClick={() => act({ type: 'skip' })}>Rescue nobody</button></div>
        : b.phase === 'done' ? <div className="my-auto"><Waiting>{b.winner === null ? 'Neither side won.' : b.winner === side ? 'Victory is yours.' : 'Your side has lost.'}</Waiting></div>
        : <div className="mt-auto flex justify-between text-sm font-bold text-(--soft)"><span>You lost {plural(b.lostCount[side], 'piece')}</span><span>{foe.name} lost {b.lostCount[1 - side]}</span></div>}
    </div>
  )
}
`;export{e as default};