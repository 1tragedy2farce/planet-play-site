var e=`import { useState } from 'react'
import { plural } from '../../../shared/game'
import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { mass, placeName, SIDE, stars, type Action, type Public, type Side } from './engine'
import { CLAY, INK, KAYA, Stone } from './pieces'

/** The board on your phone. Big boards are shown whole first: tap the part you want to see closely. */
export function Controller(p: ControllerProps<Public, object, Action>) {
  const { board: b, me, players, myTurn, busy, act, legal } = p
  const side = b.sides.indexOf(me.id) as Side
  const other = findPlayer(players, b.sides[1 - side]).name
  const [zone, setZone] = useState<number | null>(null)
  const [more, setMore] = useState(false)
  const n = b.config.size
  const big = n > 9
  return (
    <div className="flex flex-1 flex-col gap-2.5">
      <div className="flex items-center justify-between gap-2 font-bold" role="status">
        <span className="flex items-center gap-2"><svg viewBox="-52 -52 106 110" className="h-8 w-8"><Stone side={side} /></svg>{b.phase === 'mark' ? 'Which stones are captured?' : myTurn ? (b.passes ? \`\${other} passed. You?\` : 'Your move') : \`You are \${SIDE[side]}\`}</span>
        {big && zone !== null && <button className="btn btn-soft shrink-0 px-3 py-1.5 text-sm" onClick={() => setZone(null)}>Whole board</button>}
      </div>
      <Field key={\`\${b.moves}-\${b.phase}-\${b.dead.length}-\${zone}\`} {...p} side={side} zone={big ? zone : null} setZone={setZone} other={other}>
        {!myTurn ? <Waiting>{b.phase === 'mark' ? \`You agree. \${other} is still looking.\` : \`\${other} is thinking.\`}</Waiting>
          : more && b.phase === 'play' ? <div className="grid grid-cols-2 gap-2"><button data-move className="btn btn-soft py-3" disabled={busy} onClick={() => act({ type: 'pass' })}>Pass</button><button data-move className="btn btn-soft py-3" disabled={busy} onClick={() => act({ type: 'resign' })}>Resign</button><button className="btn btn-main col-span-2 py-2.5" onClick={() => setMore(false)}>Back to the board</button></div> : null}
      </Field>
      {myTurn && b.phase === 'play' && !more && <button data-choice className="mx-auto px-2 py-1 text-sm font-bold underline" onClick={() => setMore(true)}>Pass or resign</button>}
      {myTurn && b.phase === 'mark' && legal.some((a) => a.type === 'resume') && <button data-move className="mx-auto px-2 py-1 text-sm font-bold underline" disabled={busy} onClick={() => act({ type: 'resume' })}>We disagree, play on</button>}
    </div>
  )
}

function Field({ board: b, legal, side, zone, setZone, myTurn, busy, act, other, children }: ControllerProps<Public, object, Action> & { side: Side; zone: number | null; setZone: (z: number) => void; other: string; children: React.ReactNode }) {
  const n = b.config.size
  const [pick, setPick] = useState<number | null>(null)
  const far = n > 9 && zone === null
  const w = far ? n : 9
  const step = (n - 9) / 2
  const x0 = far || zone === null ? 0 : (zone % 3) * step, y0 = far || zone === null ? 0 : Math.floor(zone / 3) * step
  const open = new Set(legal.flatMap((a) => (a.type === 'place' ? [a.at] : [])))
  const marks = legal.filter((a) => a.type === 'mark')
  const near = pick !== null && b.phase === 'mark' ? mass(b.cells, n, pick).stones : []
  const send = near.length ? marks.find((a) => a.type === 'mark' && near.includes(a.at)) : undefined
  const line = (i: number, lo: number) => \`\${i === 0 ? 50 : 0} \${lo === n - 1 ? 50 : 100}\`
  const cells = Array.from({ length: w * w }, (_, i) => (y0 + Math.floor(i / w)) * n + x0 + (i % w))
  return (
    <>
      <div className="relative mx-auto w-full max-w-[25rem]">
        <div className="grid aspect-square w-full p-0.5 shadow-xl" style={{ gridTemplateColumns: \`repeat(\${w}, 1fr)\`, background: KAYA }}>
          {cells.map((q) => {
            const c = b.cells[q]!
            const [x, y] = [q % n, Math.floor(q / n)]
            const can = !far && myTurn && !busy && (b.phase === 'mark' ? c > 0 : open.has(q))
            const [a0, a1] = line(x, x).split(' '), [c0, c1] = line(y, y).split(' ')
            const body = <svg viewBox="0 0 100 100" className="block h-full w-full overflow-visible">
              <path d={\`M\${a0} 50 H\${a1} M50 \${c0} V\${c1}\`} stroke={INK} strokeWidth={far ? 5 : 3} />
              {stars(n).includes(q) && <circle cx="50" cy="50" r="9" fill={INK} />}
              {c > 0 && <g transform="translate(50 50) scale(.94)" opacity={b.dead.includes(q) ? 0.45 : 1}><Stone side={(c - 1) as Side} n={q} /></g>}
              {pick === q && !c && <g transform="translate(50 50) scale(.94)" opacity=".7"><Stone side={side} /></g>}
              {(b.last?.at === q || near.includes(q)) && <circle cx="50" cy="50" r="17" fill="none" stroke={CLAY} strokeWidth="10" />}
              {b.dead.includes(q) && <path d="M28 28 L72 72 M72 28 L28 72" stroke={CLAY} strokeWidth="13" strokeLinecap="round" />}
            </svg>
            return far ? <span key={q} className="aspect-square">{body}</span>
              : <button key={q} type="button" className="aspect-square" {...(can ? { 'data-choice': '' } : {})} disabled={!can} aria-pressed={pick === q} aria-label={\`\${placeName(q, n)}\${c ? \`, \${SIDE[c - 1]!.toLowerCase()}\` : ''}\`} onClick={() => setPick(q)}>{body}</button>
          })}
        </div>
        {far && <div className="absolute inset-0 grid grid-cols-3 gap-px">{Array.from({ length: 9 }, (_, z) => <button key={z} type="button" {...(myTurn ? { 'data-choice': '' } : {})} aria-label={\`Look closely at part \${z + 1}\`} className="border border-dashed" style={{ borderColor: '#23201b55' }} onClick={() => setZone(z)} />)}</div>}
      </div>
      <div className="mt-auto grid min-h-16 content-center gap-2">
        {children ?? (b.phase === 'mark' ? <>
          {send ? <button data-move className="btn btn-main w-full py-3 !whitespace-normal" disabled={busy} onClick={() => act(send)}>{near.every((q) => b.dead.includes(q)) ? 'Not captured after all' : \`Mark \${plural(near.length, 'stone')} as captured\`}</button> : <p className="text-center text-sm">{far ? 'Tap a part of the board to see it closely.' : 'Tap stones that cannot be saved.'}{b.agreed.length > 0 && \` \${other} agrees.\`}</p>}
          <button data-move className="btn btn-soft w-full py-2.5 !whitespace-normal" disabled={busy} onClick={() => act({ type: 'agree' })}>{b.score ? \`Agree: Black \${b.score[0]}, White \${b.score[1]}\` : 'Agree'}</button>
        </> : far ? <Waiting>Tap a part of the board to see it closely.</Waiting>
          : <button data-move className="btn btn-main w-full py-3.5 text-lg" disabled={pick === null || busy} onClick={() => pick !== null && act({ type: 'place', at: pick })}>{pick === null ? 'Tap a crossing' : \`Play \${placeName(pick, n)}\`}</button>)}
      </div>
    </>
  )
}
`;export{e as default};