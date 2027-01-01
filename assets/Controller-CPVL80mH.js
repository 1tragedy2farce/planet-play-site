var e=`import { useState } from 'react'
import { plural } from '../../../shared/game'
import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { CURIOS, shape, type Action, type Public } from './engine'
import { BRASS, Card, INK, PAPER } from './pieces'

/** The same drawer as on the TV, with the same letters and numbers. Tap a card, then turn it up. */
export function Controller(p: ControllerProps<Public, object, Action>) { return <Turn key={\`\${p.board.turns}-\${p.board.up.length}\`} {...p} /> }
function Turn({ board: b, me, players, myTurn, busy, act }: ControllerProps<Public, object, Action>) {
  const [w, h] = shape(b.config.pairs)
  const [pick, setPick] = useState<number | null>(null)
  const label = (i: number) => \`\${'ABCDEFGHI'[i % w]}\${Math.floor(i / w) + 1}\`
  const first = b.up[0]
  return (
    <div className="flex flex-1 flex-col gap-2">
      <p className="text-center text-lg font-bold leading-snug" role="status">{b.phase === 'show' ? (b.last!.match ? 'A match!' : 'No match. Remember them!') : myTurn ? (first === undefined ? 'Turn up a card' : \`\${CURIOS[b.faces[first]!]!}. Where is the other one?\`) : \`You have \${plural(b.got[me.id]!, 'pair')}\`}</p>
      <div className="-mx-3 my-auto grid gap-[2px]" style={{ gridTemplateColumns: \`.9rem repeat(\${w}, 1fr) .2rem\`, gridTemplateRows: \`1.1rem repeat(\${h}, 1fr)\` }}>
        <span />{Array.from({ length: w }, (_, i) => <span key={i} className="text-center text-xs font-bold leading-none text-(--soft)">{'ABCDEFGHI'[i]}</span>)}<span />
        {Array.from({ length: h }, (_, r) => [
          <span key={\`r\${r}\`} className="grid place-items-center text-xs font-bold text-(--soft)">{r + 1}</span>,
          ...Array.from({ length: w }, (_, c) => {
            const i = r * w + c
            const gone = b.owner[i] !== null
            if (gone) return <span key={i} className="rounded" style={{ boxShadow: \`inset 0 0 0 1px \${BRASS}44\` }} />
            const can = myTurn && !busy && b.faces[i] === null
            return <button key={i} type="button" {...(can ? { 'data-choice': '' } : {})} disabled={!can} aria-pressed={pick === i} aria-label={\`Card \${label(i)}\${b.faces[i] !== null ? \`, \${CURIOS[b.faces[i]!]}\` : ''}\`} onClick={() => setPick(i)} className="block rounded-md" style={{ boxShadow: pick === i ? \`0 0 0 3px \${PAPER}\` : undefined }}><svg viewBox="-49 -51 98 102" className="block w-full"><Card n={b.faces[i]!} /></svg></button>
          }),
          <span key={\`e\${r}\`} />,
        ])}
      </div>
      <div className="mt-auto grid min-h-16 content-end">{myTurn ? <button data-move className="btn btn-main w-full py-3.5 text-lg" style={{ color: INK }} disabled={pick === null || busy} onClick={() => pick !== null && act({ type: 'turn', card: pick })}>{pick === null ? 'Tap a card' : \`Turn up \${label(pick)}\`}</button> : <Waiting>{b.phase === 'show' ? 'Look at the two cards.' : b.phase === 'done' ? 'Every pair is found.' : \`\${findPlayer(players, b.turn).name} is choosing.\`}</Waiting>}</div>
    </div>
  )
}
`;export{e as default};