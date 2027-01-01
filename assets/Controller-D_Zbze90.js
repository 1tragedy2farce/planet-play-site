var e=`import { Avatar } from '../../../ui/avatars'
import { Ask, LookUp, TimeBar, Write } from '../../party/Phone'
import { findPlayer, type ControllerProps } from '../../views'
import { MAX_ANSWER, type Action, type Private, type Public } from './engine'
import { NAMES } from './tasks'

export function Controller({ board: b, mine, me, players, myTurn, busy, act, clock }: ControllerProps<Public, Private, Action>) {
  const info = NAMES[b.game]
  // The same colours for everybody: a red card would give the odd duck away across the room.
  const card = (
    <div className="rounded-3xl px-5 py-7 text-center" style={{ background: '#f3dfb0', color: '#2a1c12', boxShadow: 'inset 0 0 0 5px #0003' }}>
      {mine.odd ? <><p className="font-display text-3xl leading-tight">You are the odd duck!</p><p className="mt-3 text-lg font-semibold">The others are reading an instruction. Watch them and do what they do.</p></> : <p className="font-display text-2xl leading-tight">{mine.text}</p>}
    </div>
  )
  if (b.phase === 'brief' && myTurn) return <div className="flex flex-1 flex-col gap-4"><TimeBar clock={clock} /><div className="my-auto grid gap-3 text-center"><p className="text-(--soft)">Round {b.round} of {b.of}</p><h2 className="font-display text-4xl leading-tight">{info.title}</h2><p className="text-xl leading-snug">{info.how}</p></div><button data-move className="btn btn-main w-full py-4 text-xl" disabled={busy} onClick={() => act({ type: 'ready' })}>I am ready</button></div>
  if (b.phase === 'read') return <div className="flex flex-1 flex-col gap-4"><TimeBar clock={clock} /><p className="text-center text-(--soft)">Keep your phone to yourself</p><div className="my-auto">{card}</div><button data-move className="btn btn-main w-full py-4 text-xl" disabled={busy || !myTurn} onClick={() => act({ type: 'ready' })}>{myTurn ? 'Got it' : 'Waiting for the others'}</button></div>
  if (b.phase === 'count' || b.phase === 'act') return <div className="my-auto grid gap-5"><p className="text-center font-display text-4xl">{b.phase === 'act' ? 'Now!' : 'Wait for it…'}</p>{card}</div>
  if (b.phase === 'type' && myTurn) return <div className="flex flex-1 flex-col gap-4"><TimeBar clock={clock} /><Ask>{mine.text}</Ask><Write key={b.task} label="Your answer" max={MAX_ANSWER} button="Quack" busy={busy} clock={clock} onSend={(text) => act({ type: 'answer', text })} /></div>
  if (b.phase === 'vote' && myTurn)
    return (
      <div className="flex flex-1 flex-col gap-3"><TimeBar clock={clock} /><Ask small over="Talk first. Then choose.">Who is the odd duck?</Ask>
        <div className="grid gap-2.5">{b.order.filter((id) => id !== me.id).map((id) => { const p = findPlayer(players, id); return <button key={id} data-move className="btn btn-soft w-full !justify-start !rounded-2xl !whitespace-normal !px-4 py-2.5 !text-left text-lg" disabled={busy} onClick={() => act({ type: 'vote', player: id })}><span className="w-11 shrink-0"><Avatar avatar={p.avatar} colour={p.colour} className="w-full" /></span><span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{p.name}{b.answers[id] && <><br /><span className="font-medium text-(--soft)">{b.answers[id]}</span></>}</span></button> })}</div>
      </div>
    )
  if (b.reveal) { const n = b.reveal.gained[me.id]; const me2 = b.reveal.odd === me.id; return <LookUp title={n ? \`+\${n.toLocaleString('en-US')}\` : 'No points'}>{me2 ? (b.reveal.how === 'caught' ? 'They caught you.' : 'Nobody noticed a thing.') : b.reveal.how === 'caught' ? 'You caught the odd duck.' : \`It was \${findPlayer(players, b.reveal.odd).name}!\`}</LookUp> }
  if (b.phase === 'verdict') return <LookUp title="Not caught">There is another task coming.</LookUp>
  return <LookUp title={b.phase === 'vote' ? 'Voted' : 'Ready'}>{b.phase === 'vote' ? 'Keep on arguing.' : 'Waiting for the others.'}</LookUp>
}
`;export{e as default};