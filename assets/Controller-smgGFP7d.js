var e=`import { useEffect, useMemo, useState, type PointerEvent } from 'react'
import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { COLOURS, type Action, type Public } from './engine'
import { BEDS, Garden, Piece } from './garden'
import { after, buds, covers, N, NAMES, PIECES, SIZE } from './pieces'

/** Pick a piece, turn or flip it, then tap or drag on the garden. It always snaps to the nearest place where it is allowed. */
export function Controller({ board: b, legal, players, myTurn, busy, act }: ControllerProps<Public, object, Action>) {
  const [pick, setPick] = useState<{ piece: number; way: number } | null>(null)
  const [aim, setAim] = useState<[number, number] | null>(null)
  const c = b.turn
  const placeable = useMemo(() => new Set(legal.map((a) => a.piece)), [legal])
  const turn = \`\${b.turn}-\${b.last?.n ?? 0}\`
  useEffect(() => { setPick(null); setAim(null) }, [turn])
  // Start with the biggest piece that fits, lying some way that fits.
  const biggest = [...placeable].sort((x, y) => SIZE[y]! - SIZE[x]! || y - x)[0]
  const now = pick ?? (biggest === undefined ? null : { piece: biggest, way: legal.find((a) => a.piece === biggest)!.way })
  const here = useMemo(() => (now ? legal.filter((a) => a.piece === now.piece && a.way === now.way) : []), [legal, now?.piece, now?.way]) // eslint-disable-line react-hooks/exhaustive-deps
  const growing = useMemo(() => (myTurn ? buds(b.grid, c) : []), [b.grid, c, myTurn])
  /** The allowed place closest to a point on the garden, measured in squares. */
  const snap = (at: [number, number]) => {
    let best: { a: Action; d: number } | null = null
    for (const a of here) {
      const cells = covers(a.piece, a.way, a.cell)!
      const dist = cells.map((k) => Math.hypot((k % N) + 0.5 - at[0], Math.floor(k / N) + 0.5 - at[1]))
      const d = Math.min(...dist) * 4 + dist.reduce((x, y) => x + y, 0) / dist.length
      if (!best || d < best.d) best = { a, d }
    }
    return best?.a ?? null
  }
  const ghost = aim && now ? snap(aim) : null
  const cells = ghost ? covers(ghost.piece, ghost.way, ghost.cell)! : []
  const point = (e: PointerEvent) => { if (!myTurn || (e.type === 'pointermove' && !e.buttons)) return; const r = e.currentTarget.getBoundingClientRect(); setAim([((e.clientX - r.left) / r.width) * N, ((e.clientY - r.top) / r.height) * N]) }
  const choose = (piece: number) => setPick({ piece, way: legal.find((a) => a.piece === piece)?.way ?? 0 })
  const turnIt = (how: 'turn' | 'flip') => now && setPick({ piece: now.piece, way: after(now.piece, now.way, how) })
  const shape = now ? PIECES[now.piece]![now.way]! : []
  const [gw, gh] = [Math.max(0, ...shape.map((s) => s[0])) + 1, Math.max(0, ...shape.map((s) => s[1])) + 1]
  const near = (k: number) => here.some((a) => covers(a.piece, a.way, a.cell)!.includes(k))
  return (
    <div className="flex flex-1 flex-col gap-2">
      <div className="flex min-h-6 items-center gap-2 text-sm font-bold">{myTurn ? <><svg viewBox="0 0 40 40" className="h-6 w-6 rounded"><Piece piece={0} c={c} /></svg><span>You plant {COLOURS[c]}. {b.grid.includes(c) ? 'Join at a corner.' : 'Start in a corner.'}</span></> : <span className="w-full text-center text-(--soft)">{b.done ? 'The garden is full.' : \`\${findPlayer(players, b.player).name} is planting \${COLOURS[c]}\`}</span>}</div>
      <div className="relative mx-auto aspect-square w-full max-w-[22rem] touch-none overflow-hidden rounded-lg" style={{ outline: '4px solid #a8794b' }} onPointerDown={point} onPointerMove={point}>
        <svg viewBox={\`0 0 \${N * 40} \${N * 40}\`} className="absolute inset-0 h-full w-full"><Garden grid={b.grid} />
          {growing.map((k) => <circle key={k} cx={(k % N) * 40 + 20} cy={Math.floor(k / N) * 40 + 20} r="9" fill={near(k) ? '#fff6df' : '#ffffff55'} />)}
          {cells.map((k) => <rect key={k} x={(k % N) * 40} y={Math.floor(k / N) * 40} width="40" height="40" fill={BEDS[c]![0]} stroke="#fff" strokeWidth="5" />)}</svg>
        {growing.filter(near).map((k) => <button key={k} type="button" data-choice aria-label={\`Row \${Math.floor(k / N) + 1}, column \${(k % N) + 1}\`} onClick={() => setAim([(k % N) + 0.5, Math.floor(k / N) + 0.5])} className="absolute" style={{ left: \`\${(k % N) * 5}%\`, top: \`\${Math.floor(k / N) * 5}%\`, width: '5%', height: '5%' }} />)}
      </div>
      {myTurn && now ? <>
        <div className="grid grid-cols-[3.75rem_1fr] items-center gap-2">
          <div className="grid h-15 place-items-center rounded-lg" style={{ background: '#ffffff1c' }}><svg viewBox={\`-4 -4 \${gw * 40 + 8} \${gh * 40 + 8}\`} style={{ width: gw * 11, height: gh * 11 }}><Piece piece={now.piece} way={now.way} c={c} /></svg></div>
          <div className="flex gap-1.5 overflow-x-auto pb-1" aria-label="Your pieces">{[...b.left[c]!].sort((x, y) => SIZE[y]! - SIZE[x]! || y - x).map((p) => { const s = PIECES[p]![0]!; const [w, h] = [Math.max(...s.map((q) => q[0])) + 1, Math.max(...s.map((q) => q[1])) + 1]; return <button key={p} type="button" data-choice disabled={!placeable.has(p)} aria-pressed={now.piece === p} aria-label={NAMES[p]} onClick={() => choose(p)} className="grid h-13 w-13 shrink-0 place-items-center rounded-lg disabled:opacity-30" style={{ background: now.piece === p ? '#ffffff52' : '#ffffff14' }}><svg viewBox={\`-4 -4 \${w * 40 + 8} \${h * 40 + 8}\`} style={{ width: w * 8.5, height: h * 8.5 }}><Piece piece={p} c={c} plants={false} /></svg></button> })}</div>
        </div>
        <div className="mt-auto grid grid-cols-[auto_auto_1fr] gap-2">
          <button type="button" data-choice className="btn btn-soft px-3.5 py-3" onClick={() => turnIt('turn')}>Turn</button><button type="button" data-choice className="btn btn-soft px-3.5 py-3" onClick={() => turnIt('flip')}>Flip</button>
          <button data-move className="btn btn-main px-2 py-3" disabled={busy || !ghost} onClick={() => ghost && act(ghost)}>{!here.length ? 'No room this way' : ghost ? 'Plant here' : 'Tap a spot'}</button>
        </div>
      </> : <div className="my-auto"><Waiting>{b.done ? '' : 'Look for corners you can reach next.'}</Waiting></div>}
    </div>
  )
}
`;export{e as default};