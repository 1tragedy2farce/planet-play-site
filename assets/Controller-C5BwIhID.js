var e=`import { useEffect, useRef, useState } from 'react'
import { Avatar } from '../../../ui/avatars'
import { Ask, Foot, LookUp, Pick, TimeBar } from '../../party/Phone'
import { useLastCall } from '../../party/clock'
import { findPlayer, type ControllerProps } from '../../views'
import { HOLD, TAP_TIME, type Action, type Private, type Public } from './engine'
import { bulbs } from './Studio'

/** Counts taps from the first one until the time is up. */
function Taps({ done }: { done: (n: number) => void }) {
  const [n, setN] = useState(0)
  const [over, setOver] = useState(false)
  const count = useRef(0)
  const end = useRef(done)
  end.current = done
  useEffect(() => { if (!n || over) return; const t = setTimeout(() => { setOver(true); end.current(count.current) }, TAP_TIME); return () => clearTimeout(t) }, [n > 0])
  return <button type="button" data-move disabled={over} className="min-h-52 w-full flex-1 touch-none select-none rounded-3xl font-display text-7xl active:scale-[.98]" style={{ background: 'var(--color-gold)', color: '#231803', boxShadow: '0 .5rem 0 #93691a' }} onPointerDown={() => { if (!over) setN(++count.current) }}>{n || 'Tap!'}</button>
}
function Hold({ done }: { done: (ms: number) => void }) {
  const [from, setFrom] = useState<number | null>(null)
  return <button type="button" data-move className="min-h-52 w-full flex-1 rounded-3xl px-4 font-display text-4xl font-semibold active:scale-[.98]" style={{ background: from === null ? 'var(--color-gold)' : '#c0392b', color: from === null ? '#231803' : '#fff' }} onClick={() => (from === null ? setFrom(performance.now()) : done(Math.min(99_000, Math.round(performance.now() - from))))}>{from === null ? 'Strike a pose' : 'And relax!'}</button>
}
function Flashes({ n, busy, done }: { n: number; busy: boolean; done: (v: number) => void }) {
  const [shown, setShown] = useState(true)
  const [value, setValue] = useState(15)
  useEffect(() => { const t = setTimeout(() => setShown(false), 3000); return () => clearTimeout(t) }, [])
  if (shown) return <svg viewBox="0 0 108 108" className="w-full rounded-2xl" style={{ background: '#131d25' }} role="img" aria-label="Flashbulbs">{bulbs(n).map(([x, y], i) => <g key={i} transform={\`translate(\${x} \${y})\`}><circle r="5.5" fill="#ffe7ae" opacity=".35" /><path d="M0 -6L1.500 -1.500 6 0 1.500 1.500 0 6 -1.500 1.500 -6 0 -1.500 -1.500Z" fill="#fff" /></g>)}</svg>
  return (
    <div className="my-auto grid gap-4"><p className="text-center font-display text-7xl font-semibold text-gold" aria-live="polite">{value}</p>
      <div className="grid grid-cols-4 gap-2">{[-5, -1, 1, 5].map((d) => <button key={d} type="button" data-choice className="btn btn-soft !px-0" onClick={() => setValue((v) => Math.max(0, Math.min(60, v + d)))}>{d > 0 ? '+' : '−'}{Math.abs(d)}</button>)}</div>
      <button data-move className="btn btn-main w-full py-4 text-xl" disabled={busy} onClick={() => done(value)}>That many</button></div>
  )
}
function Casting({ board: b, me, players, busy, act, clock }: Pick_) {
  const [who, setWho] = useState<Record<number, string>>({})
  const [sure, setSure] = useState<number | null>(null)
  const twice = b.parts.length > b.order.length
  const full = b.parts.every((_, i) => who[i])
  const give = (part: number, id: string) => setWho((w) => {
    const next = { ...w }
    const had = next[part]
    // Somebody who already has a part swaps with whoever was here.
    const other = twice ? undefined : Object.keys(next).find((k) => next[Number(k)] === id && Number(k) !== part)
    if (other !== undefined) { if (had) next[Number(other)] = had; else delete next[Number(other)] }
    next[part] = id
    // The last part casts itself.
    const open = b.parts.flatMap((_, i) => (next[i] ? [] : [i]))
    const free = b.order.filter((o) => !Object.values(next).includes(o))
    if (open.length === 1 && free.length === 1) next[open[0]!] = free[0]!
    return next
  })
  const send = () => { const free = b.order.filter((o) => !Object.values(who).includes(o)); act({ type: 'cast', who: b.parts.map((_, i) => who[i] ?? free.shift() ?? b.order[0]!), sure }) }
  useLastCall(clock, () => { if (Object.keys(who).length) send() })
  return (
    <div className="flex flex-1 flex-col gap-3"><TimeBar clock={clock} /><Ask small over={b.picture}>Who plays what?</Ask>
      {b.parts.map((part, i) => (
        <div key={part} className="rounded-2xl p-2.5" style={{ background: 'var(--panel)', boxShadow: sure === i ? 'inset 0 0 0 3px var(--color-gold)' : undefined }}>
          <div className="mb-1.5 flex items-center gap-2"><b className="min-w-0 flex-1 text-lg leading-tight [overflow-wrap:anywhere]">{part}</b><button type="button" data-choice aria-pressed={sure === i} className="h-9 shrink-0 rounded-full px-3 text-sm font-bold" style={{ background: sure === i ? 'var(--color-gold)' : 'var(--chip)', color: sure === i ? '#231803' : '#fff' }} onClick={() => setSure(sure === i ? null : i)}>99%{sure === i ? ' sure' : ''}</button></div>
          <div className="grid grid-cols-6 gap-1" role="radiogroup" aria-label={part}>{b.order.map((id) => { const p = findPlayer(players, id); const on = who[i] === id; const used = !on && Object.values(who).includes(id); return <button key={id} type="button" data-choice role="radio" aria-checked={on} aria-label={\`\${id === me.id ? 'You' : p.name} as \${part}\`} className="rounded-xl p-0.5" style={{ background: on ? 'var(--color-gold)' : undefined, opacity: used ? 0.35 : 1 }} onClick={() => give(i, id)}><Avatar avatar={p.avatar} colour={p.colour} className="w-full" /><span className="block truncate text-xs font-semibold" style={{ color: on ? '#231803' : undefined }}>{id === me.id ? 'You' : p.name}</span></button> })}</div>
        </div>
      ))}
      <Foot><button data-move className="btn btn-main w-full py-4 text-xl" disabled={busy || !full} onClick={send}>{full ? 'Send the cast list' : 'Every part needs somebody'}</button></Foot>
    </div>
  )
}
type Pick_ = ControllerProps<Public, Private, Action>
export function Controller(props: Pick_) {
  const { board: b, mine, me, players, myTurn, busy, act, clock } = props
  const test = (value: number) => act({ type: 'test', value })
  if (b.phase === 'choose' && myTurn) return <div className="flex flex-1 flex-col gap-3"><TimeBar clock={clock} /><Ask over="Vote for a picture">What are we shooting?</Ask><Pick busy={busy} options={b.choices.map((c, value) => ({ value, text: c.title }))} onPick={(choice) => act({ type: 'choose', choice })} /></div>
  if (b.phase === 'cast' && myTurn) return <Casting key={b.round} {...props} />
  if (b.phase === 'test' && myTurn && b.test) {
    const k = b.test.kind
    return (
      <div className="flex flex-1 flex-col gap-3"><TimeBar clock={clock} />
        <Ask over={\`Screen test for the \${b.parts[b.at]}\`}>{k === 'taps' ? 'Tap as fast as you can!' : k === 'stop' ? \`Hold it for exactly \${HOLD / 1000} seconds\` : k === 'count' ? 'How many flashbulbs?' : b.test.terms.join(' + ')}</Ask>
        {k === 'taps' ? <Taps key={b.step} done={test} /> : k === 'stop' ? <Hold key={b.step} done={test} /> : k === 'count' ? <Flashes key={b.step} n={b.test.n ?? 15} busy={busy} done={test} /> : <Pick busy={busy} options={b.test.options.map((value) => ({ value, text: \`\${value}\` }))} onPick={test} />}
      </div>
    )
  }
  if (b.phase === 'given') return <LookUp title={b.winner === me.id ? \`You are the \${b.parts[b.at]}!\` : b.gained[me.id] ? \`+\${b.gained[me.id]}\` : 'Next!'}>{b.winner === me.id ? (b.gained[me.id] ? \`And +\${b.gained[me.id]} for you.\` : 'Congratulations, or sorry.') : b.winner ? \`\${findPlayer(players, b.winner).name} got the part.\` : 'Nobody got the part.'}</LookUp>
  if (b.phase === 'role' && mine.cast) { const id = mine.cast[b.at]; return <LookUp title={b.parts[b.at]}>You said {id === me.id ? 'yourself' : id ? findPlayer(players, id).name : 'nobody'}{mine.sure === b.at ? ', and you were 99% sure' : ''}.</LookUp> }
  if (b.phase === 'test') return <LookUp title="Screen test">{mine.tried === null ? 'Cheer for somebody.' : 'That will do. Waiting for the others.'}</LookUp>
  if (b.phase === 'credits') return <LookUp title={b.credits[me.id] ?? 'The end'}>That is what you have become.</LookUp>
  return <LookUp title="Thank you, next">Waiting for the others.</LookUp>
}
`;export{e as default};