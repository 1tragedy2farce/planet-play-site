var e=`import { plural } from '../../../shared/game'
import { colourOf } from '../../../shared/protocol'
import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { COLUMNS, HEIGHT, pairOf, type Action, type Public } from './engine'
import { Die, NAVY, ORANGE, SAND } from './pieces'

const TINTS = ['#FBE9C8', '#F9B26B']
/** Your routes, the dice, and the two questions of the game: which pair, and once more? */
export function Controller({ board: b, legal, me, players, myTurn, busy, act }: ControllerProps<Public, object, Action>) {
  const mine = b.squares[me.id] ?? {}
  const own = b.turn === me.id
  const now = findPlayer(players, b.turn).name
  const { hex } = colourOf(me.colour)
  const picks = legal.filter((a): a is Extract<Action, { type: 'pick' }> => a.type === 'pick')
  const cols = Object.keys(b.markers).map(Number)
  const steps = cols.reduce((t, c) => t + b.markers[c]! - (b.squares[b.turn]?.[c] ?? 0), 0)
  const left = (c: number) => HEIGHT[c]! - (b.markers[c] ?? mine[c] ?? 0)
  const what = (a: (typeof picks)[number]) => a.cols.length === 2 && a.cols[0] === a.cols[1] ? \`\${a.cols[0]} twice\` : a.cols.join(' and ')
  const note = (a: (typeof picks)[number]) => { const twice = a.cols.length === 2 && a.cols[0] === a.cols[1]; return [...new Set(a.cols)].map((c) => { const n = left(c) - (twice ? 2 : 1); return n ? \`\${c}: \${n} left\` : \`\${c}: at the top\` }).join(', ') }
  return (
    <div className="flex flex-1 flex-col gap-3">
      <div className="well grid h-32 grid-cols-11 items-end gap-0.5 p-2" aria-label="Your routes">
        {COLUMNS.map((c) => { const won = b.won[c]; const base = mine[c] ?? 0, up = own ? b.markers[c] : undefined; return (
          <div key={c} className="grid h-full content-end gap-0.5 text-center">
            <div className="relative w-full self-end overflow-hidden rounded-t-md" style={{ height: \`\${HEIGHT[c]! * 6.4}px\`, background: won ? colourOf(findPlayer(players, won).colour).hex : '#ffffff24', opacity: won && won !== me.id ? 0.4 : 1 }}>
              {!won && <><div className="absolute inset-x-0 bottom-0" style={{ height: \`\${((up ?? base) / HEIGHT[c]!) * 100}%\`, background: ORANGE }} /><div className="absolute inset-x-0 bottom-0" style={{ height: \`\${(base / HEIGHT[c]!) * 100}%\`, background: hex }} /></>}
            </div><b className="text-xs leading-none">{c}</b>
          </div>) })}
      </div>
      <p className="text-center text-sm text-(--soft)">{own && cols.length ? 'Orange is this turn, not safe yet.' : 'Your camps on the eleven routes.'}</p>
      {b.dice.length > 0 && !picks.length && <div className="flex justify-center gap-2">{b.dice.map((d, i) => <svg key={i} viewBox="-50 -50 102 106" className="h-12 w-12"><Die face={d} /></svg>)}</div>}
      <div className="mt-auto grid content-end gap-2">
        {!myTurn ? <Waiting>{b.phase === 'blown' ? (own ? 'You have blown it. Your camps stay where they were.' : \`\${now} has blown it.\`) : \`\${now} is climbing.\`}</Waiting>
          : picks.length ? picks.map((a) => { const [x, y] = pairOf(b.dice, a.split); const one = a.cols.length === 1; return (
            <button key={\`\${a.split}\${a.cols}\`} data-move className="btn btn-main grid w-full grid-cols-[auto_1fr] items-center gap-3 px-3 py-1.5 text-left leading-tight !whitespace-normal" disabled={busy} onClick={() => act(a)}>
              <span className="flex gap-0.5">{[0, a.split, ...[1, 2, 3].filter((i) => i !== a.split)].map((i, k) => <svg key={k} viewBox="-50 -50 102 106" className={\`h-8 w-8 \${k === 2 ? 'ml-1.5' : ''}\`} style={{ opacity: one && a.cols[0] !== (k < 2 ? x : y) ? 0.35 : 1 }}><Die face={b.dice[i]!} tint={TINTS[k >> 1]} /></svg>)}</span>
              <span><span className="block text-lg">{what(a)}</span><span className="block text-xs font-semibold">{note(a)}</span></span>
            </button>) })
            : b.phase === 'start' ? <button data-move className="btn btn-main w-full py-4 text-xl" disabled={busy} onClick={() => act({ type: 'roll' })}>Roll the dice</button>
              : <><p className="text-center font-bold">{plural(steps, 'step')} up on {cols.join(', ')}</p><button data-move className="btn btn-main w-full py-3.5 text-lg" disabled={busy} onClick={() => act({ type: 'roll' })}>Roll again</button><button data-move className="btn w-full py-3.5 text-lg" style={{ background: SAND, color: NAVY }} disabled={busy} onClick={() => act({ type: 'stop' })}>Stop and make camp</button></>}
      </div>
    </div>
  )
}
`;export{e as default};