var e=`import { useState } from 'react'
import { Pad } from '../../party/Pad'
import { LookUp, Skip, TimeBar, Write } from '../../party/Phone'
import { useLastCall } from '../../party/clock'
import type { ControllerProps } from '../../views'
import { MAX_CLUE, PENS, shown, type Action, type Ask as Prompt, type Private, type Public } from './engine'

function Guess({ ask, busy, clock, send }: { ask: Prompt; busy: boolean; clock: ControllerProps<Public, Private, Action>['clock']; send: (value: number, sure: boolean) => void }) {
  const [low, high] = ask.ten ? [1, 10] : [0, 100]
  const [value, setValue] = useState(ask.ten ? 5 : 50)
  const [touched, setTouched] = useState(false)
  const [sure, setSure] = useState(false)
  const set = (v: number) => { setTouched(true); setValue(Math.max(low, Math.min(high, v))) }
  useLastCall(clock, () => { if (touched) send(value, sure) })
  return (
    <div className="flex flex-1 flex-col gap-3"><TimeBar clock={clock} />
      <p className="text-center text-lg font-semibold leading-snug">{ask.text.charAt(0).toUpperCase() + ask.text.slice(1).split('{}')[0]}<b className="text-gold">{ask.ten ? '? out of 10' : '?%'}</b>{ask.text.split('{}')[1]}</p>
      <p className="my-auto text-center font-display text-7xl font-semibold text-gold" aria-live="polite">{value}{ask.ten ? '' : '%'}</p>
      <input type="range" min={low} max={high} step={ask.ten ? 1 : 5} value={value} onChange={(e) => set(Number(e.target.value))} aria-label="Your guess" className="h-12 w-full" style={{ accentColor: '#ffd166' }} />
      <div className="-mt-3 flex justify-between gap-4 text-sm text-(--soft)"><span>{ask.low}</span><span className="text-right">{ask.high}</span></div>
      <div className="grid grid-cols-2 gap-2">{[-1, 1].map((n) => <button key={n} type="button" data-choice className="btn btn-soft" onClick={() => set(value + n * (ask.ten ? 1 : 5))}>{n > 0 ? 'Hotter' : 'Milder'}</button>)}</div>
      <button type="button" data-choice role="switch" aria-checked={sure} className="rounded-2xl px-4 py-2.5 text-left leading-tight" style={{ background: sure ? '#e5482d' : 'var(--chip)' }} onClick={() => setSure(!sure)}><b>{sure ? 'Extra hot!' : 'Add hot sauce?'}</b><span className="block text-sm">Close: 500 more. Far off: 500 less.</span></button>
      <button data-move className="btn btn-main w-full py-4 text-xl" disabled={busy} onClick={() => send(value, sure)}>That hot</button>
    </div>
  )
}
export function Controller({ board: b, mine, me, myTurn, busy, act, clock }: ControllerProps<Public, Private, Action>) {
  const pass = <Skip busy={busy} onClick={() => act({ type: 'pass' })}>Skip</Skip>
  if (b.phase === 'make' && myTurn && mine.ask) {
    const a = mine.ask
    const [before, after] = a.text.split('{}')
    const what = <p className="text-center text-lg font-semibold leading-snug">{a.kind === 'write' ? 'Write' : 'Draw'} {before}<b className="text-gold">{shown(a.value, a.ten)}</b>{after}</p>
    if (a.kind === 'write') return <div className="flex flex-1 flex-col gap-4"><TimeBar clock={clock} />{what}<Write key={b.step} label="Your clue, without numbers" max={MAX_CLUE} button="Serve it" busy={busy} clock={clock} onSend={(text) => act({ type: 'write', text })} under={pass} /><p className="text-center text-(--soft)">{a.ten ? '1' : '0%'} is {a.low}, {a.ten ? '10' : '100%'} is {a.high}.</p></div>
    return <div className="flex flex-1 flex-col"><TimeBar clock={clock} /><Pad key={b.step} pens={PENS} paper="#fff7e8" button="Serve it" busy={busy} clock={clock} undo onSend={(drawing) => act({ type: 'draw', drawing })} under={pass}>{what}</Pad></div>
  }
  if (b.phase === 'guess' && myTurn && b.dish) return <Guess key={b.step} ask={b.dish.ask} busy={busy} clock={clock} send={(value, sure) => act({ type: 'guess', value, sure })} />
  if (b.phase === 'reveal') { const n = b.gained[me.id] ?? 0; return <LookUp title={n < 0 ? \`−\${Math.abs(n).toLocaleString('en-US')}\` : \`+\${n.toLocaleString('en-US')}\`}>{b.dish?.by === me.id ? 'For a clue they could taste.' : mine.guess ? <>You said {shown(mine.guess.value, b.dish!.ask.ten)}. It was <b className="text-gold">{shown(b.answer!, b.dish!.ask.ten)}</b>.</> : 'You did not guess.'}</LookUp> }
  if (b.phase === 'break') return <LookUp title={\`Round \${b.round}\`}>{b.kind === 'write' ? 'This time you write.' : 'Get your pens ready.'}</LookUp>
  if (b.dish?.by === me.id) return <LookUp title="Your dish">Do not pull a face. The others are tasting it.</LookUp>
  return <LookUp title={b.phase === 'guess' ? \`You said \${mine.guess ? shown(mine.guess.value, b.dish!.ask.ten) : 'nothing'}\` : 'Served!'}>Waiting for the others.</LookUp>
}
`;export{e as default};