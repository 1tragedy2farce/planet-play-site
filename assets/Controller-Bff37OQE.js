var e=`import { useState } from 'react'
import { plural } from '../../../shared/game'
import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { CALA, opposite, pitsOf, sow, type Action, type Public, type Side } from './engine'
import { BONE, DEEP, Gem, lie, OCHRE, WOOD } from './pieces'

/** Your six pits at the bottom, your cala on the right. Tap a pit to see where its last stone lands. */
export function Controller(p: ControllerProps<Public, object, Action>) { return <Turn key={p.board.moves} {...p} /> }
function Turn({ board: b, me, players, myTurn, busy, act }: ControllerProps<Public, object, Action>) {
  const side = b.sides.indexOf(me.id) as Side
  const other = findPlayer(players, b.sides[1 - side]).name
  const [pick, setPick] = useState<number | null>(null)
  const path = pick === null ? [] : sow(b.pits, side, pick)
  const end = path.at(-1)
  const after = (q: number) => path.filter((x) => x === q).length
  const takes = end !== undefined && pitsOf(side).includes(end) && after(end) === 1 && (b.pits[end] === 0 || end === pick) ? b.pits[opposite(end)]! + after(opposite(end)) : 0
  const pit = (q: number) => {
    const n = b.pits[q]!
    const can = myTurn && q % 7 < 6 && pitsOf(side).includes(q) && n > 0
    const cala = q % 7 === 6
    const inner = <><svg viewBox={cala ? '-50 -130 100 260' : '-50 -50 100 100'} className="absolute inset-0 h-full w-full">
      {cala ? <rect x="-46" y="-126" width="92" height="252" rx="46" fill={DEEP} stroke="#c98a4d" strokeWidth="4" /> : <circle r="46" fill={DEEP} stroke={pick === q ? BONE : end === q ? OCHRE : '#c98a4d'} strokeWidth={pick === q || end === q ? 8 : 4} />}
      {Array.from({ length: n }, (_, k) => { const at = lie(k, n, cala ? 30 : 29, cala ? 84 : 29, q); return <g key={k} transform={\`translate(\${at.x} \${at.y}) scale(.68)\`}><Gem n={k * 5 + q * 3} /></g> })}
    </svg><b className={\`absolute left-1/2 grid h-[1.4rem] min-w-[1.4rem] -translate-x-1/2 place-items-center rounded-full px-1 text-sm \${cala ? 'bottom-1' : pitsOf(side).includes(q) ? '-bottom-5' : '-top-5'}\`} style={{ background: '#160c07e8', color: BONE }}>{n}</b>{after(q) > 0 && <b className="absolute -top-1 right-0 rounded-full px-1 text-[.7rem] leading-4" style={{ background: OCHRE, color: '#160c07' }}>+{after(q)}</b>}</>
    if (cala) return <div key={q} className="relative row-span-2 grid h-full place-items-center" aria-label={\`\${q === CALA[side] ? 'Your' : 'The other'} cala, \${n}\`}>{inner}</div>
    return pitsOf(side).includes(q) ? <button key={q} type="button" {...(can ? { 'data-choice': '' } : {})} disabled={!can || busy} aria-pressed={pick === q} aria-label={\`Pit \${q % 7 + 1}, \${plural(n, 'stone')}\`} onClick={() => setPick(q)} className="relative grid aspect-square place-items-center">{inner}</button>
      : <div key={q} className="relative grid aspect-square place-items-center">{inner}</div>
  }
  const l = b.last
  const mine = l && (l.from > 6 ? 1 : 0) === side
  const news = !l ? 'All pits start equal.' : l.took ? \`\${mine ? 'You' : other} captured \${plural(l.took.n - 1, 'stone')}.\` : l.again ? (mine ? 'Your last stone landed in your cala. Go again!' : \`\${other} goes again.\`) : \`\${mine ? 'You' : other} sowed \${plural(l.n, 'stone')}.\`
  return (
    <div className="flex flex-1 flex-col gap-3">
      <p className="min-h-12 text-center font-bold leading-snug" role="status">{news}</p>
      <div className="my-auto grid gap-1">
        <p className="text-center text-sm text-(--soft)">{other}</p>
        <div className="-mx-2 grid grid-cols-[.78fr_repeat(6,1fr)_.78fr] items-center gap-x-0.5 gap-y-2 rounded-[1.8rem] px-1.5 py-7 shadow-xl" style={{ background: WOOD, outline: \`3px solid \${DEEP}\` }}>
          {pit(CALA[1 - side]!)}{pitsOf(side).map((q) => pit(opposite(q)))}{pit(CALA[side])}{pitsOf(side).map(pit)}
        </div>
        <p className="text-center text-sm text-(--soft)">Your side. You sow to the right.</p>
      </div>
      <div className="mt-auto grid min-h-[5.5rem] content-end gap-1.5">
        {myTurn ? <><p className="text-center text-sm font-bold">{end === undefined ? '' : end === CALA[side] ? 'Ends in your cala, so you go again' : takes ? \`Captures \${plural(takes, 'stone')}\` : ''}</p>
          <button data-move className="btn btn-main w-full py-3.5 text-lg" disabled={pick === null || busy} onClick={() => pick !== null && act({ type: 'sow', pit: pick })}>{pick === null ? 'Tap one of your pits' : \`Sow \${plural(b.pits[pick]!, 'stone')}\`}</button></>
          : <Waiting>{other} is choosing a pit.</Waiting>}
      </div>
    </div>
  )
}
`;export{e as default};