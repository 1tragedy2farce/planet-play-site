var e=`import { useState } from 'react'
import { plural } from '../../../shared/game'
import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { distance, mine, SIDE, type Action, type Public, type Side } from './engine'
import { Cube, Die, MAPLE, Man, TEAL } from './pieces'

/** Your own view of the board, home at the lower right. Tap a point, then use one of the dice. */
export function Controller(p: ControllerProps<Public, object, Action>) {
  const { board: b, me, players, myTurn, busy, act, legal } = p
  const side = b.sides.indexOf(me.id) as Side
  const other = findPlayer(players, b.sides[1 - side]).name
  const can = (type: Action['type']) => legal.some((a) => a.type === type)
  return (
    <div className="flex flex-1 flex-col gap-2.5">
      <div className="flex min-h-11 items-center justify-between gap-2 font-bold" role="status">
        <span className="flex items-center gap-2 leading-tight"><svg viewBox="-52 -52 106 110" className="h-8 w-8 shrink-0"><Man side={side} /></svg>{b.phase === 'offer' ? (myTurn ? \`\${other} wants to double\` : 'You offered to double') : b.phase === 'scored' ? 'The game is over' : myTurn ? (b.phase === 'roll' ? 'Ready to throw' : b.stuck ? 'No move possible' : b.left.length ? 'Move your checkers' : 'All dice used') : \`You are \${SIDE[side]}\`}</span>
        <span className="flex shrink-0 gap-1">{b.phase === 'move' && b.turn === side ? b.left.map((d, i) => <svg key={i} viewBox="-50 -50 102 106" className={b.left.length > 2 ? 'h-7 w-7' : 'h-10 w-10'}><Die face={d} side={side} /></svg>) : b.config.cube && b.phase !== 'scored' && <svg viewBox="-46 -46 96 100" className="h-10 w-10"><Cube value={b.cube} /></svg>}</span>
      </div>
      <Points key={\`\${b.game}-\${b.turns}-\${b.hops.length}-\${b.phase}\`} {...p} side={side}>
        {!myTurn ? <Waiting>{b.phase === 'offer' ? \`\${other} has to take it or give up the game.\` : b.phase === 'scored' ? 'The next game starts in a moment.' : \`\${other} is \${b.phase === 'roll' ? 'about to throw' : 'moving'}.\`}</Waiting>
          : b.phase === 'offer' ? <div className="grid gap-2"><p className="text-center text-sm">This game would count {b.cube * 2}. If you drop, {other} wins {plural(b.cube, 'point')}.</p><div className="grid grid-cols-2 gap-2"><button data-move className="btn btn-main py-3" disabled={busy} onClick={() => act({ type: 'take' })}>Take</button><button data-move className="btn btn-soft py-3" disabled={busy} onClick={() => act({ type: 'drop' })}>Drop</button></div></div>
            : b.phase === 'scored' ? <button data-move className="btn btn-main w-full py-3.5 text-lg" disabled={busy} onClick={() => act({ type: 'next' })}>Next game</button>
              : b.phase === 'roll' ? <div className={can('double') ? 'grid grid-cols-[2fr_1fr] gap-2' : 'grid'}><button data-move className="btn btn-main py-3.5 text-lg" disabled={busy} onClick={() => act({ type: 'roll' })}>Throw the dice</button>{can('double') && <button data-move className="btn btn-soft py-3" disabled={busy} onClick={() => act({ type: 'double' })}>Double</button>}</div>
                : null}
      </Points>
    </div>
  )
}

function Points({ board: b, legal, side, busy, act, children }: ControllerProps<Public, object, Action> & { side: Side; children: React.ReactNode }) {
  const hops = legal.filter((a): a is Extract<Action, { type: 'move' }> => a.type === 'move')
  const [pick, setPick] = useState<number | null>(b.bar[side] ? -1 : null)
  const foe = (1 - side) as Side
  const index = (d: number) => (side ? 24 - d : d - 1)
  const chosen = hops.filter((h) => h.from === pick)
  const goal = (h: { from: number; die: number }) => (h.from < 0 ? 25 : distance(side, h.from)) - h.die
  const point = (d: number, up: boolean) => {
    const i = index(d)
    const own = mine(b, side, i), enemy = mine(b, foe, i)
    const n = own || enemy
    const can = hops.some((h) => h.from === i)
    const hit = chosen.some((h) => goal(h) === d)
    return (
      <button key={d} type="button" {...(can ? { 'data-choice': '' } : {})} disabled={!can || busy} aria-pressed={pick === i} aria-label={\`Point \${d}\${own ? \`, \${plural(own, 'checker')}\` : enemy ? \`, \${enemy} of the other side\` : ''}\`} onClick={() => setPick(i)}
        className="relative h-[6.6rem] min-w-0" style={{ background: pick === i ? '#e0ae4f' : hit ? '#f6ebd355' : undefined }}>
        <svg viewBox="0 0 100 460" preserveAspectRatio="none" className="absolute inset-0 h-full w-full"><path d={up ? 'M6 0 L50 400 L94 0Z' : 'M6 460 L50 60 L94 460Z'} fill={d % 2 ? MAPLE : TEAL} opacity=".9" /></svg>
        <span className={\`absolute inset-x-0 flex \${up ? 'top-0 flex-col' : 'bottom-0 flex-col-reverse'} items-center\`}>
          {Array.from({ length: Math.min(n, 5) }, (_, k) => <svg key={k} viewBox="-50 -50 100 100" className="aspect-square w-[92%]" style={k ? { marginBlock: '-0.1rem' } : undefined}><Man side={own ? side : foe} /></svg>)}
        </span>
        {n > 5 && <span className={\`absolute inset-x-0 text-center text-xs font-extrabold \${up ? 'top-1' : 'bottom-1'}\`}><b className="rounded-full bg-[#0f2b33] px-1 text-[#f6ebd3]">{n}</b></span>}
        {can && pick !== i && <span className="absolute inset-0 border-2" style={{ borderColor: '#ffe2a0' }} />}
      </button>
    )
  }
  const row = (ds: number[], up: boolean) => <div className="grid grid-cols-[repeat(6,1fr)_1.7rem_repeat(6,1fr)]">{ds.slice(0, 6).map((d) => point(d, up))}
    <span className="grid content-center justify-items-center gap-0.5" style={{ background: '#3b1f12' }}>{up
      ? b.bar[foe] > 0 && <><svg viewBox="-50 -50 100 100" className="w-[92%]"><Man side={foe} /></svg><b className="text-xs">{b.bar[foe]}</b></>
      : b.bar[side] > 0 && <button type="button" {...(hops.length ? { 'data-choice': '' } : {})} disabled={!hops.length || busy} aria-label="Your checkers on the bar" aria-pressed={pick === -1} onClick={() => setPick(-1)} className="grid justify-items-center"><svg viewBox="-50 -50 100 100" className="w-[92%]"><Man side={side} /></svg><b className="text-xs">{b.bar[side]}</b></button>}</span>
    {ds.slice(6).map((d) => point(d, up))}</div>
  const nums = (ds: number[]) => <div className="grid grid-cols-[repeat(6,1fr)_1.7rem_repeat(6,1fr)] text-center text-[.7rem] font-bold leading-4 text-(--soft)">{ds.map((d, i) => <span key={d} style={i === 6 ? { gridColumn: 8 } : undefined}>{d}</span>)}</div>
  const [upper, lower] = [[13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24], [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1]]
  const undo = legal.some((a) => a.type === 'undo') && <button data-move className="btn btn-soft px-4 py-2.5" disabled={busy} onClick={() => act({ type: 'undo' })}>Undo</button>
  return (
    <>
      <div className="-mx-2">{nums(upper)}<div className="grid gap-2 rounded-md p-1" style={{ background: '#8e5732' }}>{row(upper, true)}{row(lower, false)}</div>{nums(lower)}</div>
      <div className="flex justify-between text-sm"><span>You: {b.off[side]} off</span><span>Other side: {b.off[foe]} off</span></div>
      <div className="mt-auto grid min-h-16 content-end gap-2">
        {children ?? (hops.length ? <>
          {chosen.map((h) => { const to = goal(h); const hit = to > 0 && mine(b, foe, index(to)) === 1; return <button key={h.die} data-move className="btn btn-main w-full py-2.5 !whitespace-normal" disabled={busy} onClick={() => act(h)}>{h.from < 0 ? \`Come in on \${to}\` : to < 1 ? \`Bear off with the \${h.die}\` : \`Move \${h.die} to point \${to}\`}{hit ? ' and hit' : ''}</button> })}
          <div className="flex items-center justify-center gap-3">{!chosen.length && <Waiting>Tap a point with your checkers.</Waiting>}{undo}</div>
        </> : <div className="flex gap-2">{undo}<button data-move className="btn btn-main flex-1 py-3 text-lg" disabled={busy} onClick={() => act({ type: 'end' })}>{b.stuck ? 'Pass' : 'End turn'}</button></div>)}
      </div>
    </>
  )
}
`;export{e as default};