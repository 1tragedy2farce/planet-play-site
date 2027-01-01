var e=`import { useState } from 'react'
import { plural } from '../../../shared/game'
import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { wording } from './Board'
import type { Action, Private, Public, Who } from './engine'
import { FACES, QUESTIONS } from './people'
import { Down, Photo, SUN } from './pieces'

/** Your secret Mystery card, your own 24 faces, and the questions. */
export function Controller(p: ControllerProps<Public, Private, Action>) { return <Turn key={\`\${p.board.game}-\${p.board.phase}-\${p.board.turn}\`} {...p} /> }
function Turn({ board: b, mine: hand, me, players, myTurn, busy, act }: ControllerProps<Public, Private, Action>) {
  const [mode, setMode] = useState<'faces' | 'ask' | 'guess'>('faces')
  const [q, setQ] = useState<string | null>(null)
  const [who, setWho] = useState<Who>(b.config.people === 1 ? 'one' : 'either')
  const [guess, setGuess] = useState<number[]>([])
  const two = b.config.people === 2
  const you = findPlayer(players, b.seats.find((id) => id !== me.id)!)
  const can = myTurn && !busy
  const over = b.phase === 'reveal' || b.phase === 'done'
  const flipping = can && b.phase === 'flip'
  const tap = (i: number) => (mode === 'guess' ? setGuess((g) => (g.includes(i) ? g.filter((x) => x !== i) : [...g, i].slice(-b.config.people))) : act({ type: 'flip', face: i }))
  const yes = b.asked?.yes
  const say = over ? (b.guess?.right === (b.guess?.by === me.id) ? 'You got it!' : 'Found out!')
    : b.phase === 'answer' ? (myTurn ? \`Answer \${you.name}’s question\` : \`Ask \${you.name} out loud\`)
      : b.phase === 'flip' ? (myTurn ? \`\${yes ? 'Yes!' : 'No!'} \${b.config.flip === 'auto' && b.asked?.q ? 'Flipped for you' : 'Flip who does not fit'}\` : \`You said \${yes ? 'yes' : 'no'}\`)
        : mode === 'guess' ? (two ? 'Who are both of them?' : 'Who is it?') : \`\${plural(FACES.length - hand.down.length, 'face')} left for \${you.name}\`
  if (myTurn && b.phase === 'ask' && mode === 'ask') return (
    <div className="flex flex-1 flex-col gap-2">
      <p className="text-center text-lg font-bold leading-tight">Ask {you.name} about</p>
      {two && <div className="grid grid-cols-2 gap-2">{(['either', 'both'] as const).map((w) => <button key={w} type="button" data-choice aria-pressed={who === w} className={\`btn \${who === w ? 'btn-soft' : 'btn-line'} py-1.5\`} onClick={() => setWho(w)}>{w === 'either' ? 'Either of them' : 'Both of them'}</button>)}</div>}
      <div className="grid flex-1 grid-cols-3 gap-1.5">{Object.entries(QUESTIONS).map(([k, x]) => <button key={k} type="button" data-choice aria-pressed={q === k} onClick={() => setQ(k)} className="min-h-10 rounded-xl px-1 text-[.86rem] font-bold leading-tight" style={{ background: q === k ? SUN : 'var(--row)', color: q === k ? '#0e2c33' : 'var(--soft)' }}>{x.label}</button>)}</div>
      <button data-move className="btn btn-main w-full py-3 !whitespace-normal leading-tight" disabled={!q || busy} onClick={() => q && act({ type: 'ask', q, who })}>{q ? wording(q, who) : 'Pick a question'}</button>
      <button type="button" data-choice className="btn btn-ghost w-full py-1.5" onClick={() => setMode('faces')}>Back</button>
    </div>
  )
  return (
    <div className="flex flex-1 flex-col gap-2">
      <div className="flex items-center gap-3">
        {hand.mystery.map((i) => <svg key={i} viewBox="-68 -84 136 172" className="h-20 shrink-0" role="img" aria-label={\`Your Mystery card: \${FACES[i]!.name}\`}><Photo i={i} /></svg>)}
        <div className="min-w-0"><p className="text-xs font-bold text-(--color-gold)">{two ? 'Your secret Mystery cards' : 'Your secret Mystery card'}</p><p className="font-bold leading-tight" role="status">{say}</p></div>
      </div>
      {b.phase === 'answer' && myTurn ? <div className="my-auto text-center"><p className="mx-auto max-w-[16rem] text-lg leading-snug text-(--soft)">Listen to the question, look at your Mystery card, and tell the truth.</p></div> : (
        <div className="grid grid-cols-6 gap-1">{FACES.map((f, i) => {
          const down = hand.down.includes(i)
          const on = mode === 'guess' ? can && !down : flipping
          return <button key={i} type="button" {...(on ? { 'data-choice': '' } : {})} disabled={!on} aria-pressed={mode === 'guess' ? guess.includes(i) : down} aria-label={\`\${f.name}\${down ? ', flipped down' : ''}\`} onClick={() => tap(i)} className="rounded-[4px]" style={guess.includes(i) ? { boxShadow: \`0 0 0 4px \${SUN}\` } : undefined}><svg viewBox="-66 -82 132 168" className="block w-full"><g key={String(down)} className="pop">{down ? <Down /> : <Photo i={i} size={31} />}</g></svg></button>
        })}</div>)}
      <div className="mt-auto grid min-h-24 content-end gap-2">
        {over ? <Waiting>Look at the TV.</Waiting> : !myTurn ? <Waiting>{b.phase === 'answer' ? \`\${you.name} answers on their phone.\` : b.phase === 'flip' ? \`\${you.name} is flipping faces.\` : \`\${you.name} is thinking.\`}</Waiting>
          : b.phase === 'answer' ? <div className="grid grid-cols-2 gap-2"><button data-move className="btn btn-main py-5 text-2xl" disabled={busy} onClick={() => act({ type: 'answer', yes: true })}>Yes</button><button data-move className="btn btn-soft py-5 text-2xl" disabled={busy} onClick={() => act({ type: 'answer', yes: false })}>No</button></div>
            : b.phase === 'flip' ? <><p className="text-center text-sm text-(--soft)">Tap a face to flip it down or back up.</p><button data-move className="btn btn-main w-full py-3.5 text-lg" disabled={busy} onClick={() => act({ type: 'end' })}>End turn</button></>
              : mode === 'guess' ? <><button data-move className="btn btn-main w-full py-3 !whitespace-normal leading-tight" disabled={guess.length < b.config.people || busy} onClick={() => act({ type: 'guess', faces: [...guess].sort((x, y) => x - y) })}>{guess.length < b.config.people ? (two ? 'Tap two faces' : 'Tap a face') : \`Guess \${guess.map((g) => FACES[g]!.name).join(' and ')}. Wrong means you lose!\`}</button><button type="button" data-choice className="btn btn-ghost w-full py-1.5" onClick={() => { setMode('faces'); setGuess([]) }}>Back</button></>
                : <><button type="button" data-choice className="btn btn-main w-full py-3 text-lg" onClick={() => setMode('ask')}>Ask a question</button><div className="grid grid-cols-2 gap-2"><button data-move className="btn btn-soft py-2.5" disabled={busy} onClick={() => act({ type: 'aloud' })}>Ask out loud</button><button type="button" data-choice className="btn btn-line py-2.5" onClick={() => setMode('guess')}>Make a guess</button></div></>}
      </div>
    </div>
  )
}
`;export{e as default};