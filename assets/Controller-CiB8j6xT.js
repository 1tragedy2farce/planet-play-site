var e=`import { useEffect, useState } from 'react'
import { useLastCall } from '../../party/clock'
import { Ask, Foot, LookUp, TimeBar } from '../../party/Phone'
import { findPlayer, type ControllerProps } from '../../views'
import { PICKS, type Action, type Call, type Private, type Public } from './engine'

const CALL: [Call, string, string, string][] = [['much-higher', 'Much higher', 'By more than 15. Worth 1,000', '#c4452f'], ['higher', 'Higher', 'Worth 500', '#ad5a30'], ['lower', 'Lower', 'Worth 500', '#33749f'], ['much-lower', 'Much lower', 'By more than 15. Worth 1,000', '#2c6fae']]
export function Controller({ board: b, mine, me, players, myTurn, busy, act, clock }: ControllerProps<Public, Private, Action>) {
  const [value, setValue] = useState(50)
  const [picks, setPicks] = useState<number[]>([])
  useEffect(() => { setValue(50); setPicks([]) }, [b.turn])
  const swinging = b.phase === 'guess' && myTurn
  useLastCall(swinging ? clock : null, () => act({ type: 'guess', value }))
  const name = findPlayer(players, b.batter).name
  const nudge = (n: number) => <button type="button" data-choice className="btn btn-soft !px-0" aria-label={\`\${n > 0 ? 'Up' : 'Down'} \${Math.abs(n)}\`} onClick={() => setValue((v) => Math.max(0, Math.min(100, v + n)))}>{n > 0 ? '+' : '−'}{Math.abs(n)}</button>
  if (swinging)
    return (
      <div className="flex flex-1 flex-col gap-4"><TimeBar clock={clock} /><Ask over="You are at bat">{b.ask}</Ask>
        <p className="text-center font-display font-semibold text-7xl text-gold" aria-live="polite">{value}%</p>
        <input type="range" min={0} max={100} value={value} onChange={(e) => setValue(Number(e.target.value))} aria-label="Your guess in percent" className="h-12 w-full" style={{ accentColor: '#ffd45e' }} />
        <div className="grid grid-cols-4 gap-2">{nudge(-10)}{nudge(-1)}{nudge(1)}{nudge(10)}</div>
        <button data-move className="btn btn-main mt-auto w-full py-4 text-xl" disabled={busy} onClick={() => act({ type: 'guess', value })}>Swing</button>
      </div>
    )
  if (b.phase === 'call' && myTurn)
    return (
      <div className="flex flex-1 flex-col gap-3"><TimeBar clock={clock} /><Ask small over={\`\${name} says \${b.guess}%\`}>{b.ask}</Ask>
        <div className="grid flex-1 auto-rows-fr gap-2.5">{CALL.map(([call, label, note, bg]) => <button key={call} data-move disabled={busy} onClick={() => act({ type: 'call', call })} className="min-h-16 rounded-2xl px-3 py-2 active:scale-[.98]" style={{ background: bg, boxShadow: 'inset 0 0 0 3px #ffffff30' }}><span className="block font-display font-semibold text-2xl">{label}</span><span>{note}</span></button>)}</div>
      </div>
    )
  if (b.phase === 'final' && myTurn && b.final)
    return (
      <div className="flex flex-1 flex-col gap-3"><TimeBar clock={clock} /><Ask small over="Pick the top three, in any order">{b.final.ask}</Ask>
        <div className="grid gap-2">{b.final.names.map((n, i) => { const on = picks.includes(i); return <button key={n} data-choice aria-pressed={on} disabled={!on && picks.length === PICKS} onClick={() => setPicks((p) => (on ? p.filter((x) => x !== i) : [...p, i]))} className="rounded-xl px-4 py-2.5 text-left text-lg font-bold disabled:opacity-50" style={{ background: on ? 'var(--color-gold)' : 'var(--chip)', color: on ? '#231803' : '#fff' }}>{on ? '✓ ' : ''}{n}</button> })}</div>
        <Foot><button data-move className="btn btn-main w-full py-4 text-xl" disabled={busy || picks.length !== PICKS} onClick={() => act({ type: 'final', picks })}>{picks.length === PICKS ? 'Lock in' : \`Pick \${PICKS - picks.length} more\`}</button></Foot>
      </div>
    )
  if (b.phase === 'reveal' && b.answer !== null) { const g = b.gained[me.id] ?? 0; return <LookUp title={g ? \`+\${g.toLocaleString('en-US')}\` : 'No points'}>The real number is <b className="text-gold">{b.answer}%</b>.</LookUp> }
  if (b.phase === 'final-reveal') return <LookUp title="Look up">{mine.picks && b.final ? <>You picked {mine.picks.map((i) => b.final!.names[i]).join(', ')}.</> : 'The top three are coming.'}</LookUp>
  if (b.phase === 'guess') return <LookUp title={\`\${name} is at bat\`}>Shout your advice. Then you get to doubt the answer.</LookUp>
  return <LookUp title={b.batter === me.id ? \`You said \${b.guess}%\` : 'Locked in'}>{b.batter === me.id ? 'The others are deciding if they believe you.' : 'Waiting for the others.'}</LookUp>
}
`;export{e as default};