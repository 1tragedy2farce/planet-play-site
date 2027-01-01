var e=`import { useState } from 'react'
import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { HOME, LAST, partnerOf, safe, spaceOf, target, type Action, type Public, type State } from './engine'
import { CREAM, Die, Elephant, Shield } from './pieces'

/** Your elephants and how far they have to go. Choose a die, then who uses it. */
export function Controller(p: ControllerProps<Public, object, Action>) {
  const { board: b, me, players, myTurn, busy, act } = p
  const mine = b.at[me.id] ?? []
  const where = (s: number) => (s < 0 ? 'In the corner' : s === HOME ? 'Home' : s > LAST ? \`\${HOME - s} on red\` : \`\${HOME - s} to go\`)
  const now = findPlayer(players, b.turn).name
  const mate = partnerOf({ config: b.config, side: b.side, at: b.at }, me.id)
  return (
    <div className="flex flex-1 flex-col gap-3">
      <div className="grid gap-1.5" style={{ gridTemplateColumns: \`repeat(\${mine.length}, 1fr)\` }}>{mine.map((s, i) => <div key={i} className="well grid justify-items-center gap-0.5 px-0.5 py-1.5 text-center"><svg viewBox="-52 -44 106 92" className="h-11 w-full">{s < 0 ? <Elephant colour={me.colour} /> : <g transform="scale(.8)"><Shield colour={me.colour} /></g>}</svg><b className="text-sm">{i + 1}</b><span className="text-xs leading-tight">{where(s)}{s >= 0 && s <= LAST && safe(spaceOf(b.side[me.id]!, s)) ? ', safe' : ''}</span></div>)}</div>
      {mate && <p className="text-center text-sm">Your partner is {findPlayer(players, mate).name}.</p>}
      {b.dice && (b.phase === 'move' || b.phase === 'stuck') && <div className="flex items-center justify-center gap-3">{b.dice.map((d, i) => { const rest = [...b.left]; if (i && rest.includes(b.dice![0])) rest.splice(rest.indexOf(b.dice![0]), 1); return <svg key={i} viewBox="-50 -50 102 108" className="h-14 w-14"><Die face={d} spent={!rest.includes(d)} /></svg> })}</div>}
      <div className="mt-auto grid content-end gap-2">
        {!myTurn ? <Waiting>{b.phase === 'stuck' ? (b.turn === me.id ? 'You cannot use that.' : \`\${now} cannot use that.\`) : \`\${now} is \${b.phase === 'roll' ? 'about to throw' : 'moving'}.\`}</Waiting>
          : b.phase === 'roll' ? <><p className="text-center text-sm">{mine.some((s) => s < 0) ? 'A five brings in a piece from the corner.' : 'Bring everybody home.'}</p><button data-move className="btn btn-main w-full py-4 text-xl" disabled={busy} onClick={() => act({ type: 'roll' })}>Throw the dice</button></>
            : <Use key={\`\${b.turns}-\${b.left}-\${mine}\`} {...p} />}
      </div>
    </div>
  )
}

function Use({ board: b, legal, me, players, busy, act }: ControllerProps<Public, object, Action>) {
  const all = legal.filter((a): a is Extract<Action, { type: 'move' }> => a.type === 'move')
  const uses = [...new Map(all.map((a) => [a.use.join(), a.use])).values()]
  const [use, setUse] = useState(uses[0]!.join())
  const mine = b.at[me.id]!
  const s = { config: b.config, side: b.side, at: b.at } as State
  // Pieces standing together, or waiting in the corner together, are the same choice.
  const shown = all.filter((a) => a.use.join() === use).filter((a, i, l) => l.findIndex((o) => mine[o.piece] === mine[a.piece]) === i)
  const what = (a: (typeof all)[number]) => {
    const n = a.use.reduce((x, y) => x + y, 0), from = mine[a.piece]!, to = target(s, me.id, a.piece, n)!
    const hit = to > LAST ? undefined : b.order.find((o) => o !== me.id && partnerOf(s, me.id) !== o && b.at[o]!.some((x) => x >= 0 && x <= LAST && spaceOf(b.side[o]!, x) === spaceOf(b.side[me.id]!, to)))
    const pair = to <= LAST && mine.some((x, i) => i !== a.piece && x === to)
    return \`\${from < 0 ? 'Bring in a piece' : to === HOME ? \`Piece \${a.piece + 1} home to the centre\` : \`Piece \${a.piece + 1}: move \${n}\`}\${hit ? \`, send \${findPlayer(players, hit).name} back\` : pair ? ', make a blockade' : to <= LAST && from >= 0 && safe(spaceOf(b.side[me.id]!, to)) ? ', to safety' : from <= LAST && to > LAST && to < HOME ? ', onto the red path' : ''}\`
  }
  return (
    <>
      {uses.length > 1 && <div className="grid gap-1.5" style={{ gridTemplateColumns: \`repeat(\${uses.length}, 1fr)\` }} role="group" aria-label="Which dice">{uses.map((u) => <button key={u.join()} type="button" data-choice aria-pressed={use === u.join()} onClick={() => setUse(u.join())} className="rounded-xl border-2 px-1 py-2 text-sm font-bold" style={use === u.join() ? { background: CREAM, color: '#4a1838', borderColor: CREAM } : { borderColor: '#d3a07d' }}>{u.length > 1 ? \`Both, \${u[0]! + u[1]!}\` : \`Use the \${u[0]}\`}</button>)}</div>}
      {shown.map((a) => <button key={a.piece} data-move className="btn btn-main w-full px-4 py-2.5 leading-tight !whitespace-normal" disabled={busy} onClick={() => act(a)}>{what(a)}</button>)}
    </>
  )
}
`;export{e as default};