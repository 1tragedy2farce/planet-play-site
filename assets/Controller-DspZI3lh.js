var e=`import { useEffect, useRef, useState } from 'react'
import { Pad } from '../../party/Pad'
import { Ask, LookUp, Pick, Skip, TimeBar, Write } from '../../party/Phone'
import { Ink } from '../../party/Sketch'
import type { Stroke } from '../../party/drawing'
import { findPlayer, type ControllerProps } from '../../views'
import { INK, MAX_TITLE, MOODS, PENS, type Action, type Private, type Public } from './engine'
import { Mood, SLAB } from './Square'

/** How often new lines go to the big screen. */
const LIVE = 800
type Act = (a: Action) => void

function Live({ b, busy, act, clock }: { b: Public; busy: boolean; act: Act; clock: ControllerProps<Public, Private, Action>['clock'] }) {
  const waiting = useRef<Stroke[]>([])
  const latest = useRef(act)
  latest.current = act
  useEffect(() => {
    const t = setInterval(() => { if (waiting.current.length) latest.current({ type: 'add', strokes: waiting.current.splice(0, 40) }) }, LIVE)
    return () => clearInterval(t)
  }, [])
  return <Pad pens={PENS} paper={SLAB} base={b.base} ink={INK} button="Chalk down" busy={busy} clock={clock} onStroke={(s) => waiting.current.push(s)} onSend={(drawing) => { waiting.current = []; act({ type: 'draw', drawing }) }} under={<Skip busy={busy} onClick={() => act({ type: 'pass' })}>Leave it</Skip>}><p className="text-center text-lg font-semibold">Make it better. Everybody is watching.</p></Pad>
}
/** Collects fast taps, so that not every one of them is a message. */
function Tapper({ act }: { act: Act }) {
  const [n, setN] = useState(0)
  const pending = useRef(0)
  const latest = useRef(act)
  latest.current = act
  useEffect(() => {
    const t = setInterval(() => { if (pending.current) { latest.current({ type: 'tap', times: Math.min(12, pending.current) }); pending.current = 0 } }, 500)
    return () => clearInterval(t)
  }, [])
  return <button type="button" data-move className="my-auto grid aspect-square w-full touch-manipulation select-none place-items-center rounded-full bg-(--main) font-display text-4xl font-bold text-(--main-ink) active:scale-95" onPointerDown={() => { pending.current++; setN(n + 1) }}>Tap!<span className="text-7xl">{n}</span></button>
}
export function Controller({ board: b, mine, me, players, myTurn, busy, act, clock }: ControllerProps<Public, Private, Action>) {
  const artist = b.sides.some((s) => s.by === me.id)
  const name = (id: string) => findPlayer(players, id).name
  if (b.phase === 'draw' && artist && myTurn) return <div className="flex flex-1 flex-col"><TimeBar clock={clock} /><Live key={b.step} b={b} busy={false} act={act} clock={clock} /></div>
  if (b.phase === 'draw' && !artist)
    return (
      <div className="flex flex-1 flex-col gap-3"><TimeBar clock={clock} /><Ask over="The mayor has a secret favourite">Cheer them on</Ask>
        {b.sides.map((s, side) => <section key={side} className="rounded-2xl bg-(--chip) p-3"><p className="mb-2 truncate text-center font-bold">{side ? 'Right' : 'Left'}: {name(s.by)}</p><div className="grid grid-cols-3 gap-2">{MOODS.map((m, mood) => <button key={m} type="button" data-choice aria-label={\`\${m} for \${name(s.by)}\`} className="grid touch-manipulation place-items-center rounded-xl bg-(--quiet) py-2 active:scale-90" onClick={() => act({ type: 'cheer', side, mood })}><Mood mood={m} className="h-12 w-12" /></button>)}</div></section>)}
      </div>
    )
  if (b.phase === 'vote' && myTurn)
    return <div className="flex flex-1 flex-col gap-4"><TimeBar clock={clock} /><Ask>Which one stays?</Ask><div className="grid grid-cols-2 gap-3">{b.sides.map((s, i) => <button key={i} data-move disabled={busy} className="rounded-2xl bg-(--quiet) p-2 font-bold" onClick={() => act({ type: 'vote', for: i })}><svg viewBox="0 0 1000 1000" className="w-full rounded-xl" style={{ background: SLAB }} aria-hidden="true"><Ink drawing={b.base} pens={PENS} /><Ink drawing={s.add} pens={PENS} /></svg><span className="block truncate pt-1">{name(s.by)}</span></button>)}</div></div>
  if (b.phase === 'tap') return artist ? <Tapper key={b.step} act={act} /> : <LookUp title="A tie!">Shout for your favourite.</LookUp>
  if (b.phase === 'title' && myTurn) return <div className="flex flex-1 flex-col gap-4"><TimeBar clock={clock} /><Ask over="Look at the big screen">What is this picture called?</Ask><Write key={b.step} label="Your title" max={MAX_TITLE} button="Write it down" busy={busy} clock={clock} onSend={(text) => act({ type: 'title', text })} under={<Skip busy={busy} onClick={() => act({ type: 'pass' })} />} /></div>
  if (b.phase === 'pick' && myTurn) return <div className="flex flex-1 flex-col gap-4"><TimeBar clock={clock} /><Ask>Which title suits it?</Ask><Pick busy={busy} options={b.titles.map((t, value) => ({ value, text: t.text, off: value === mine.own && 'yours' }))} onPick={(i) => act({ type: 'vote', for: i })} /></div>
  if (b.phase === 'wishes' && myTurn) return <div className="flex flex-1 flex-col"><TimeBar clock={clock} /><Pad key={b.step} pens={PENS} paper={SLAB} base={b.base} ink={INK} button="Finished" busy={busy} clock={clock} undo onSend={(drawing) => act({ type: 'draw', drawing })} under={<Skip busy={busy} onClick={() => act({ type: 'pass' })}>Skip</Skip>}><p className="text-center font-semibold leading-snug">Add <b className="text-gold">{b.wishes[0]}</b>, <b className="text-gold">{b.wishes[1]}</b> and <b className="text-gold">{b.wishes[2]}</b></p></Pad></div>
  if (b.phase === 'judge' && myTurn)
    return <div className="flex flex-1 flex-col gap-4"><TimeBar clock={clock} /><Ask over={\`With \${b.wishes.join(', ')}\`}>Which one is the best?</Ask><div className="grid grid-cols-2 gap-3">{b.finals.map((f, i) => i !== mine.own && <button key={i} data-move disabled={busy} className="rounded-2xl bg-(--quiet) p-2 font-bold" onClick={() => act({ type: 'vote', for: i })}><svg viewBox="0 0 1000 1000" className="w-full rounded-xl" style={{ background: SLAB }} aria-hidden="true"><Ink drawing={b.base} pens={PENS} /><Ink drawing={f.add} pens={PENS} /></svg>{i + 1}</button>)}</div></div>
  if (b.phase === 'result') {
    const at = b.sides.findIndex((s) => s.by === me.id)
    if (b.next?.includes(me.id)) return <LookUp title="You are next!">Take a stick of chalk. You carry on with the picture that stays.</LookUp>
    return at >= 0 ? <LookUp title={b.winner === at ? 'Yours stays!' : 'Washed away'}>+{(b.sides[at]!.gained + b.sides[at]!.bonus).toLocaleString('en-US')}</LookUp> : <LookUp title={\`\${name(b.sides[b.winner!]!.by)} wins\`}>{b.next ? \`Next up: \${name(b.next[0])} and \${name(b.next[1])}.\` : 'That was the last one. The picture is finished.'}</LookUp>
  }
  if (b.phase === 'unveil') return <LookUp title="A new landmark">{b.mural === 1 ? 'Next, a clean piece of pavement.' : 'The mayor is on the way.'}</LookUp>
  if (b.phase === 'reveal') { const f = b.finals.find((x) => x.by === me.id); return <LookUp title={f ? \`+\${f.paid.toLocaleString('en-US')}\` : 'Look up'}>The mayor is moved to tears.</LookUp> }
  if (b.phase === 'vote' && artist) return <LookUp title="Step back">The town is deciding.</LookUp>
  return <LookUp title="Well done">Waiting for the others.</LookUp>
}
`;export{e as default};