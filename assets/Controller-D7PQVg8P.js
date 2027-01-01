var e=`import { plural } from '../../../shared/game'
import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { bucket, type Action, type Public } from './engine'
import { hang, SAYS, Sign, Tree } from './pieces'

/** Your own tree, big enough for small fingers. Tapping a cherry picks it straight away. */
export function Controller({ board: b, me, players, myTurn, busy, act }: ControllerProps<Public, object, Action>) {
  const tree = b.trees[me.id]!
  const picking = myTurn && b.phase === 'pick'
  const has = bucket(tree)
  const name = findPlayer(players, b.turn).name
  return (
    <div className="flex flex-1 flex-col gap-2">
      <p className="font-display font-semibold text-center text-2xl leading-tight" role="status">{b.winner === me.id ? 'Your bucket is full!' : picking ? \`Pick \${plural(b.left, 'cherry', 'cherries')}\` : has === 0 ? 'Your bucket is empty' : \`\${plural(has, 'cherry', 'cherries')} in your bucket\`}</p>
      <div className="relative mx-auto w-full max-w-[24rem]" style={{ aspectRatio: '300/372' }}>
        <svg viewBox="0 -4 300 372" className="absolute inset-0 h-full w-full">{picking && <circle cx="150" cy="112" r="148" fill="#FFE59A" opacity=".8" />}<Tree tree={tree} /></svg>
        {picking && tree.map((on, i) => { const { x, y } = hang(i, tree.length); return on && <button key={i} type="button" data-move disabled={busy} aria-label={\`Pick cherry \${i + 1}\`} onClick={() => act({ type: 'pick', cherry: i })} className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ left: \`\${(x / 300) * 100}%\`, top: \`\${((y + 4) / 372) * 100}%\`, width: '17%', aspectRatio: '1' }} /> })}
      </div>
      <div className="mt-auto grid min-h-[4.6rem] content-end gap-2">
        {!myTurn ? <Waiting>{b.phase === 'done' ? 'Look at the TV.' : \`Now it is \${name}’s go.\`}</Waiting>
          : b.phase === 'spin' ? <button data-move className="btn btn-main w-full py-4 text-2xl" disabled={busy} onClick={() => act({ type: 'spin' })}>Spin the arrow</button>
            : b.spin && <div className="flex items-center gap-3"><svg viewBox="-62 -62 124 124" className="h-16 w-16 shrink-0 rounded-full bg-(--color-gold)"><Sign spin={b.spin} /></svg>
              {picking ? <p className="text-lg font-bold leading-tight">{SAYS[b.spin]}! Tap {b.left === 1 ? 'a cherry' : 'the cherries'} in your tree.</p> : <button data-move className="btn btn-main flex-1 py-3.5 text-lg !whitespace-normal leading-tight" disabled={busy} onClick={() => act({ type: 'back' })}>{SAYS[b.spin]}! Put {b.left === has && has > 2 ? \`all \${has}\` : b.left} back</button>}</div>}
      </div>
    </div>
  )
}
`;export{e as default};