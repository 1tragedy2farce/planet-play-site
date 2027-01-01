var e=`import { useState } from 'react'
import { Ask, Foot, LookUp, Pick, Skip, TimeBar, Write } from '../../party/Phone'
import { useLastCall } from '../../party/clock'
import type { ControllerProps } from '../../views'
import { MAX_SENTENCE, MAX_TILES, type Action, type Private, type Public, type Tile } from './engine'

const join = (tiles: { text: string; mark?: boolean }[]) => tiles.map((t, i) => (i && !t.mark ? ' ' : '') + t.text).join('')

/** Tap magnets to put them in the answer, tap them there to take them back. */
function Builder({ ask, tiles, busy, clock, onSend, onSkip }: { ask: string; tiles: Tile[]; busy: boolean; clock: ControllerProps['clock']; onSend: (t: number[]) => void; onSkip: () => void }) {
  const [picked, setPicked] = useState<number[]>([])
  const some = picked.some((i) => !tiles[i]!.mark)
  const send = () => { if (some && !busy) onSend(picked) }
  useLastCall(clock, send)
  // Each borrowed sentence is a group of its own, then the question, then the marks.
  const groups: { label: string | null; at: number[] }[] = []
  tiles.forEach((t, i) => {
    const label = t.mark ? 'Marks' : t.by === null ? 'From the question' : null
    const before = tiles[i - 1]
    if (!before || before.by !== t.by || !!before.mark !== !!t.mark) groups.push({ label, at: [] })
    groups.at(-1)!.at.push(i)
  })
  const magnet = 'rounded-md px-2.5 py-2 text-lg font-bold leading-tight active:scale-95 [overflow-wrap:anywhere]'
  return (
    <div className="flex flex-1 flex-col gap-3">
      <p className="px-4 py-3 text-center font-display text-xl leading-tight" style={{ background: '#fff3a8', color: '#24383d' }}>{ask}</p>
      <div className="grid gap-3">
        {groups.map((g, n) => <div key={n} className="rounded-2xl p-2.5" style={{ background: g.label ? '#ffffff14' : '#8fd0c04d' }}>{g.label && <p className="mb-1.5 text-sm text-(--soft)">{g.label}</p>}<div className="flex flex-wrap gap-2">{g.at.map((i) => { const gone = !tiles[i]!.mark && picked.includes(i); return <button key={i} type="button" data-move data-tile className={\`\${magnet} min-w-10\`} style={{ background: '#fffef8', color: '#20282c', boxShadow: '0 3px 0 #b9bdb6', opacity: gone ? 0.25 : 1 }} disabled={busy || gone || picked.length >= MAX_TILES} onClick={() => setPicked([...picked, i])}>{tiles[i]!.text}</button> })}</div></div>)}
      </div>
      <Skip busy={busy} onClick={onSkip} />
      <Foot>
        <div className="flex max-h-36 min-h-14 flex-wrap items-center gap-1.5 overflow-y-auto rounded-2xl p-2" style={{ background: '#8fd0c0' }} aria-label={\`Your answer: \${join(picked.map((i) => tiles[i]!))}\`}>
          {picked.length ? picked.map((i, n) => <button key={n} type="button" className="rounded-md px-2 py-1.5 text-base font-bold leading-tight [overflow-wrap:anywhere]" style={{ background: '#fffef8', color: '#20282c', boxShadow: '0 2px 0 #8a918c' }} aria-label={\`Take back \${tiles[i]!.text}\`} onClick={() => setPicked(picked.filter((_, m) => m !== n))}>{tiles[i]!.text}</button>) : <span className="px-2 font-bold" style={{ color: '#24383d' }}>Tap words to answer</span>}
        </div>
        <button type="button" data-send className="btn btn-main mt-2 w-full py-3.5 text-xl" disabled={busy || !some} onClick={send}>Stick it up</button>
      </Foot>
    </div>
  )
}
export function Controller({ board: b, mine, me, myTurn, busy, act, clock }: ControllerProps<Public, Private, Action>) {
  const over = mine.of > 1 ? \`\${mine.number} of \${mine.of}\` : undefined
  if (b.phase === 'ice' && myTurn && mine.ask) return <div className="flex flex-1 flex-col gap-4"><TimeBar clock={clock} /><Ask over={over}>{mine.ask}</Ask><Write key={mine.ask} label="A whole sentence, 5 words or more" max={MAX_SENTENCE} button="That is my answer" busy={busy} clock={clock} onSend={(text) => act({ type: 'answer', text })} under={<Skip busy={busy} onClick={() => act({ type: 'skip' })} />} /></div>
  if (b.phase === 'build' && myTurn && mine.ask) return <div className="flex flex-1 flex-col gap-2"><TimeBar clock={clock} />{over && <p className="text-center text-(--soft)">{over}</p>}<Builder key={mine.ask} ask={mine.ask} tiles={mine.tiles} busy={busy} clock={clock} onSend={(tiles) => act({ type: 'build', tiles })} onSkip={() => act({ type: 'skip' })} /></div>
  if (b.phase === 'vote' && myTurn) return <div className="flex flex-1 flex-col gap-4"><TimeBar clock={clock} /><Ask small over="Which is the better answer?">{b.question}</Ask><Pick busy={busy} onPick={(entry) => act({ type: 'vote', entry: Number(entry) })} options={b.entries.map((e, i) => ({ value: i, text: join(e.tiles ?? []) }))} /></div>
  if (b.phase === 'ballot' && myTurn) return <div className="flex flex-1 flex-col gap-4"><TimeBar clock={clock} /><Ask small over={\`\${mine.left} \${mine.left === 1 ? 'vote' : 'votes'} left\`}>{b.question}…</Ask><Pick busy={busy} onPick={(entry) => act({ type: 'vote', entry: Number(entry) })} options={b.entries.map((e, i) => ({ value: i, text: join(e.tiles ?? []), off: i === mine.own ? 'Yours' : mine.used.includes(i) && 'Voted' }))} /></div>
  if (b.phase === 'result' || b.phase === 'final') { const n = b.gained[me.id]; return <LookUp title={n ? \`+\${n.toLocaleString('en-US')}\` : 'Interesting'}>{n ? (b.entries.some((e) => e.by === me.id) ? 'for your answer and your words' : 'for the words they borrowed from you') : 'Look at the fridge.'}</LookUp> }
  if (b.phase === 'break') return <LookUp title={b.round === 3 ? 'One last question' : 'Round 2'}>{b.round === 3 ? 'First, a few more words.' : 'Double points. First, a few more words.'}</LookUp>
  return <LookUp title={b.phase === 'ice' || b.phase === 'build' ? 'Lovely' : 'Look at the fridge'}>{b.phase === 'ice' ? 'Somebody will need those words.' : b.phase === 'build' ? 'The others are still sticking.' : b.phase === 'vote' ? 'The votes are coming in.' : undefined}</LookUp>
}
`;export{e as default};