var e=`import { useEffect, useState } from 'react'
import { Ask, Foot, LookUp, TimeBar } from '../../party/Phone'
import { findPlayer, type ControllerProps } from '../../views'
import { TEAMS, type Action, type Private, type Public } from './engine'

export function Controller({ board: b, me, players, myTurn, busy, act, clock }: ControllerProps<Public, Private, Action>) {
  const [aim, setAim] = useState<number | null>(null)
  useEffect(() => setAim(null), [b.step])
  const mine = b.endless || b.side[me.id] === b.turn
  const choose = (at: number) => { setAim(at); act({ type: 'aim', at }) }
  if (b.phase === 'ready' && myTurn)
    return <div className="flex flex-1 flex-col gap-4"><TimeBar clock={clock} /><Ask over={b.endless ? \`Shelf \${b.round}\` : \`You are one of the \${TEAMS[b.turn]}\`}>{b.ask}</Ask><p className="my-auto text-center text-xl leading-relaxed">{b.from} at the top,<br />{b.to.toLowerCase()} at the bottom.<br /><span className="text-(--soft)">{b.shelf[0]?.text} is already there.</span></p><button data-move className="btn btn-main w-full py-5 text-xl" disabled={busy} onClick={() => act({ type: 'ready' })}>Ready for jars</button></div>
  if (b.phase === 'drop' && mine && b.falling) {
    const gap = (at: number) => myTurn && <button key={\`g\${at}\`} type="button" data-choice aria-label={\`Place \${at + 1}\`} aria-pressed={aim === at} onClick={() => choose(at)} className="min-h-8 w-full rounded-lg border-2 border-dashed px-3 text-left font-bold [overflow-wrap:anywhere]" style={{ borderColor: aim === at ? 'var(--color-gold)' : '#ffffff55', background: aim === at ? 'var(--color-gold)' : undefined, color: aim === at ? '#22332f' : '#ffffff90' }}>{aim === at ? b.falling!.text : 'here'}</button>
    return (
      <div className="flex flex-1 flex-col gap-2"><TimeBar clock={clock} />
        <div className="sticky top-0 z-10 rounded-2xl px-4 py-2.5 text-center" style={{ background: '#fffaf0', color: '#22332f', boxShadow: '0 .3rem 0 #a8703f' }}><span className="text-sm">{myTurn ? 'Catch this' : \`Help \${findPlayer(players, b.by!).name} place this\`}</span><p className="font-display text-xl font-bold leading-tight [overflow-wrap:anywhere]">{b.falling.text}</p></div>
        <div className="text-center text-sm font-semibold text-(--soft)">{b.from}</div>
        <div className="grid gap-1">{gap(0)}{b.shelf.map((j, i) => <div key={j.k} className="grid gap-1"><div className="rounded-lg px-3 py-1.5 font-semibold leading-tight [overflow-wrap:anywhere]" style={{ background: 'var(--quiet)' }}>{j.text}</div>{gap(i + 1)}</div>)}</div>
        <div className="text-center text-sm font-semibold text-(--soft)">{b.to}</div>
        {myTurn && <Foot><div className="flex gap-2">{b.config.strays && <button type="button" data-choice aria-pressed={aim === -1} className="btn btn-soft shrink-0 !px-4 py-3.5" style={aim === -1 ? { background: 'var(--color-gold)', color: '#22332f' } : undefined} onClick={() => choose(-1)}>To the pig</button>}<button data-move className="btn btn-main min-w-0 flex-1 !px-3 py-3.5 text-xl" disabled={busy || aim === null} onClick={() => act({ type: 'drop', at: aim! })}>{aim === null ? 'Pick a place' : 'Drop it'}</button></div></Foot>}
      </div>
    )
  }
  if (b.phase === 'landed') return <LookUp title={b.last ? (b.last.good ? 'Just right!' : 'Smash!') : 'Clunk!'}>{b.left ? 'Here comes the next one.' : 'The shelf is full.'}</LookUp>
  if (b.phase === 'check') return <LookUp title={mine ? \`+\${b.gained.toLocaleString('en-US')}\` : \`The \${TEAMS[b.turn]} got \${b.gained.toLocaleString('en-US')}\`}>{b.perfect ? 'A perfect shelf!' : 'The right order is on the big screen.'}</LookUp>
  return <LookUp title={mine ? 'Ready' : \`The \${TEAMS[b.turn]} are at it\`}>{mine ? 'Waiting for the rest of your team.' : 'Keep a straight face if you know better.'}</LookUp>
}
`;export{e as default};