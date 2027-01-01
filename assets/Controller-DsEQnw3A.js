var e=`import { useEffect, useRef, useState, type ReactNode } from 'react'
import { plural } from '../../../shared/game'
import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { SKY, type Action, type Do, type Private, type Public } from './engine'
import { COLOURS, DECKS, describe, IMPROVEMENT, OBJECTIVES, PLOTS, type Improvement, type Key } from './garden'
import { Cane, Channel, Chip, ends, Field, frame, Gardener, Goal, hexagon, Panda, Pond, R, RICE, Sign, Sky, spot } from './pieces'

type Props = ControllerProps<Public, Private, Action>
type Mode = Do | 'channel' | 'improve' | 'cards' | null
const NAMES: Record<Do, string> = { plots: 'Plots', irrigation: 'Channel', gardener: 'Gardener', panda: 'Panda', objective: 'Objective' }
export function Controller(p: Props) { const b = p.board; return <Turn key={\`\${b.turns}-\${b.phase}-\${b.last?.n ?? 0}-\${b.left}\`} {...p} /> }
/** Two actions a turn from five signs. Everything free sits in the small row below them. */
function Turn({ board: b, mine, me, players, legal, myTurn, busy, act }: Props) {
  const [mode, setMode] = useState<Mode>(null)
  const [at, setAt] = useState<string | null>(null)
  const [item, setItem] = useState<number | Improvement | null>(null)
  const box = useRef<HTMLDivElement>(null)
  const over = b.phase === 'done', can = myTurn && !busy, stock = b.stock[me.id]
  const has = (t: string) => legal.some((a) => a.type === t)
  const has2 = (m: Do) => legal.some((a) => a.type === m)
  const go = (m: Mode) => { setMode(mode === m ? null : m); setAt(null); setItem(null) }
  const kinds = [...new Set(legal.flatMap((a) => (a.type === 'improve' ? [a.kind] : [])))]
  const kind = mode === 'improve' ? (typeof item === 'string' ? item : kinds.length === 1 ? kinds[0]! : null) : null
  const plot = b.phase === 'pick' ? (typeof item === 'number' ? item : mine.drawn.length === 1 ? mine.drawn[0]! : null) : null
  const spots: Key[] = !can ? [] : b.phase === 'pick' ? (plot === null ? [] : legal.flatMap((a) => (a.type === 'lay' && a.plot === plot ? [a.at] : []))) : b.phase === 'rain' || b.phase === 'storm' ? legal.flatMap((a) => (a.type === 'rain' || a.type === 'storm' ? [a.at] : [])) : mode === 'gardener' || mode === 'panda' ? legal.flatMap((a) => (a.type === mode ? [(a as { to: Key }).to] : [])) : kind ? legal.flatMap((a) => (a.type === 'improve' && a.kind === kind ? [a.at] : [])) : []
  const edges = can && mode === 'channel' ? legal.flatMap((a) => (a.type === 'channel' ? [a.edge] : [])) : []
  const keys = Object.keys(b.garden), f = frame(keys, b.phase === 'pick' ? 1 : 0.25), tall = Math.max(b.phase === 'act' ? 196 : 230, window.innerHeight * (b.phase === 'act' ? 0.39 : 0.44)), px = Math.max(Math.min(300 / f.w, tall / f.h), 0.36)
  const map = b.phase !== 'done' && myTurn && mode !== 'cards' && !['weather', 'choose', 'chip', 'top'].includes(b.phase)
  useEffect(() => { const e = box.current; if (e) e.scrollTo((e.scrollWidth - e.clientWidth) / 2, (e.scrollHeight - e.clientHeight) / 2) }, [map])
  const move = (label: ReactNode, a: Action | null | undefined, kindOf = 'btn-main') => <button data-move className={\`btn \${kindOf} w-full min-w-0 !px-2 py-3 !whitespace-normal leading-tight\`} disabled={!can || !a} onClick={() => a && act(a)}>{label}</button>
  const cards = <div className="grid min-h-0 flex-1 content-start gap-1.5 overflow-y-auto" style={{ maxHeight: myTurn ? 'max(196px, 39dvh)' : 'max(290px, 54dvh)' }}>{mine.hand.map((c) => { const o = OBJECTIVES[c]!, ready = mine.ready.includes(c), body = <><svg viewBox="-50 -50 100 100" className="h-13 w-13 shrink-0 rounded-lg" style={{ background: RICE }}><Goal o={o} /></svg><span className="min-w-0 flex-1 text-left text-sm font-semibold leading-tight">{describe(o)}{ready && <b className="block text-(--color-gold)">Complete!</b>}</span><b className="text-xl text-(--color-gold)">{o.points}</b></>; return can && ready && b.phase === 'act' ? <button key={c} type="button" data-choice aria-pressed={item === c} onClick={() => setItem(item === c ? null : c)} className={\`flex items-center gap-2 rounded-xl border-2 p-1.5 pr-3 \${item === c ? 'border-(--color-gold) bg-(--quiet)' : 'border-(--color-gold) bg-(--chip)'}\`}>{body}</button> : <div key={c} className="flex items-center gap-2 rounded-xl bg-(--row) p-1.5 pr-3">{body}</div> })}{!mine.hand.length && <p className="py-6 text-center text-(--soft)">No objectives in hand.</p>}</div>
  const hex = (p: number, on: boolean, pick: () => void) => <button key={p} type="button" data-choice aria-pressed={on} aria-label={\`\${PLOTS[p]!.colour} plot\${PLOTS[p]!.built ? \` with \${IMPROVEMENT[PLOTS[p]!.built!].name}\` : ''}\`} onClick={pick} className={\`rounded-xl border-2 p-0.5 \${on ? 'border-(--color-gold) bg-(--quiet)' : 'border-(--edge) bg-(--chip)'}\`}><svg viewBox="-62 -64 124 128" className="mx-auto h-17"><Field plot={{ ...PLOTS[p]!, chip: false, height: 0, wet: true }} /></svg></button>
  let line = '', foot: ReactNode = null, extra: ReactNode = null
  const goal = at !== null ? legal.find((a) => (a.type === 'lay' ? a.plot === plot && a.at === at : a.type === 'rain' || a.type === 'storm' ? a.at === at : a.type === 'gardener' || a.type === 'panda' ? a.type === mode && a.to === at : a.type === 'channel' ? a.edge === at : a.type === 'improve' ? a.kind === kind && a.at === at : false)) : null
  if (over || !myTurn) { line = over ? 'The garden is finished' : 'Your objectives'; foot = <Waiting>{over ? 'Look at the TV.' : \`\${findPlayer(players, b.turn).name} is gardening.\`}</Waiting> }
  else if (b.phase === 'weather') { line = 'First, the weather'; foot = move('Roll the Weather die', { type: 'roll' }) }
  else if (b.phase === 'choose') { line = 'You choose the weather'; extra = <div className="grid gap-1.5">{legal.flatMap((a) => (a.type === 'weather' ? [<button key={a.sky} type="button" data-choice aria-pressed={at === a.sky} onClick={() => setAt(a.sky)} className={\`flex items-center gap-2 rounded-xl border-2 p-1 pr-2 text-left \${at === a.sky ? 'border-(--color-gold) bg-(--quiet)' : 'border-(--edge) bg-(--chip)'}\`}><svg viewBox="-48 -44 96 88" className="h-10 w-11 shrink-0 rounded-lg" style={{ background: RICE }}><Sky w={a.sky} /></svg><span className="leading-tight"><b className="block">{SKY[a.sky].name}</b><span className="text-xs">{SKY[a.sky].does}</span></span></button>] : []))}</div>; foot = move(at ? \`Take \${SKY[at as 'sun'].name}\` : 'Tap one', at ? { type: 'weather', sky: at as 'sun' } : null) }
  else if (b.phase === 'chip') { line = 'Clouds: take an Improvement'; extra = <div className="grid gap-2">{legal.flatMap((a) => (a.type === 'chip' ? [<button key={a.kind} type="button" data-choice aria-pressed={item === a.kind} onClick={() => setItem(a.kind)} className={\`flex items-center gap-3 rounded-xl border-2 p-2 text-left \${item === a.kind ? 'border-(--color-gold) bg-(--quiet)' : 'border-(--edge) bg-(--chip)'}\`}><svg viewBox="-19 -19 38 38" className="h-13 w-13 shrink-0"><Chip kind={a.kind} /></svg><span className="leading-tight"><b className="block">{IMPROVEMENT[a.kind].name}</b><span className="text-sm">{IMPROVEMENT[a.kind].does}</span></span></button>] : []))}</div>; foot = move(typeof item === 'string' ? \`Take the \${IMPROVEMENT[item].name}\` : 'Tap one', typeof item === 'string' ? { type: 'chip', kind: item } : null) }
  else if (b.phase === 'rain') { line = 'Rain: where does one bamboo grow?'; foot = <div className="grid grid-cols-[auto_1fr] gap-2">{move('Nowhere', { type: 'skip' }, 'btn-line')}{move(goal ? 'Grow here' : 'Tap a bright plot', goal)}</div> }
  else if (b.phase === 'storm') { line = 'Storm: where does the panda run to?'; foot = move(goal ? 'Run here' : 'Tap a bright plot', goal) }
  else if (b.phase === 'pick') { line = plot === null ? 'Which plot will you lay?' : 'Where does it go?'; extra = <div className="grid grid-cols-3 gap-1.5">{mine.drawn.map((p) => hex(p, plot === p, () => { setItem(p); setAt(null) }))}</div>; foot = move(goal ? 'Lay it here' : plot === null ? 'Tap a plot' : 'Tap a bright place', goal) }
  else if (b.phase === 'top') { line = 'Which one goes on top of the pile?'; extra = <div className="grid grid-cols-2 gap-2">{mine.drawn.map((p) => hex(p, item === p, () => setItem(p)))}</div>; foot = move(typeof item === 'number' ? 'Put it on top' : 'Tap a plot', typeof item === 'number' ? { type: 'top', plot: item } : null) }
  else {
    line = mode === 'cards' ? 'Your objectives' : mode === 'channel' ? 'Tap a bright edge' : mode === 'improve' ? (kind ? IMPROVEMENT[kind].does : 'Which Improvement?') : mode === 'gardener' ? 'He walks in a straight line' : mode === 'panda' ? 'It walks in a straight line and eats' : mode === 'objective' ? 'Which kind?' : b.left ? \`\${plural(b.left, 'action')} left\${b.sky === 'wind' ? ', the same ones if you like' : ''}\` : 'Anything else before you end your turn?'
    foot = mode === 'cards' ? move(typeof item === 'number' ? \`Complete it for \${OBJECTIVES[item]!.points} points\` : mine.ready.length ? 'Tap a complete one' : 'None is complete yet', typeof item === 'number' ? { type: 'claim', card: item } : null)
      : mode === 'plots' ? move('Draw three plots', { type: 'plots' }) : mode === 'irrigation' ? move('Take a channel', { type: 'irrigation' })
        : mode === 'objective' ? <div className="grid grid-cols-3 gap-1.5">{DECKS.map((d) => <span key={d.kind} className="grid">{move(d.name, legal.find((a) => a.type === 'objective' && a.deck === d.kind))}</span>)}</div>
          : mode ? move(goal ? (mode === 'channel' ? 'Lay the channel here' : mode === 'improve' ? \`Add the \${IMPROVEMENT[kind!].name}\` : mode === 'panda' ? 'Send the panda here' : 'Send him here') : 'Tap a bright place', goal)
            : has('end') ? move('End my turn', { type: 'end' }) : <button className="btn btn-main w-full py-3" disabled>Tap a sign above</button>
  }
  const small = (m: Mode, on: boolean, label: ReactNode) => <button type="button" data-choice aria-pressed={mode === m} disabled={!on} onClick={() => go(m)} className={\`btn \${mode === m ? 'btn-soft' : 'btn-line'} flex min-w-0 items-center justify-center gap-1 !px-1 py-1.5 text-xs\`}>{label}</button>
  return (
    <div className="flex flex-1 flex-col gap-2">
      {stock && <div className="flex items-center justify-between rounded-xl bg-(--chip) px-3 py-0.5 text-sm font-bold"><span className="text-(--color-gold)">{plural(b.points[me.id]!, 'point')}</span><span>{b.done[me.id]!.length} of {b.goal}</span><span className="flex items-center">{COLOURS.map((c) => <span key={c} className="flex items-center"><svg viewBox="-10 -33 38 38" className="h-7 w-6"><Cane c={c} n={1} h={30} /></svg>{stock.eaten[c]}</span>)}</span></div>}
      <p className="text-center font-bold leading-tight" role="status">{line}</p>
      {map ? <div ref={box} className="-mx-2.5 overflow-auto rounded-xl border-2 border-(--edge) bg-(--row)" style={{ maxHeight: tall + 4 }}>
        <div className="relative mx-auto" style={{ width: f.w * px, height: f.h * px }}>
          <svg viewBox={\`\${f.x} \${f.y} \${f.w} \${f.h}\`} className="absolute inset-0 h-full w-full">
            <Pond />{keys.map((c) => <g key={c} transform={\`translate(\${spot(c).x} \${spot(c).y})\`}><Field plot={b.garden[c]!} dry={b.dry.includes(c)} /></g>)}{b.channels.map((e) => <Channel key={e} e={e} />)}
            {spots.map((c) => <path key={c} d={hexagon(R - 5)} transform={\`translate(\${spot(c).x} \${spot(c).y})\`} fill={at === c ? '#F3C66790' : b.garden[c] ? 'none' : '#F3C66733'} stroke={at === c ? '#fff' : '#FFD46B'} strokeWidth={at === c ? 12 : 8} strokeLinejoin="round" strokeDasharray={b.garden[c] || at === c ? undefined : '12 9'} />)}
            {edges.map((e) => { const p = ends(e); return at === e ? <Channel key={e} e={e} glow /> : <path key={e} d={\`M\${p.x1} \${p.y1} L\${p.x2} \${p.y2}\`} stroke="#FFD46B" strokeWidth="13" strokeLinecap="round" /> })}
            <g transform={\`translate(\${spot(b.gardener).x + 26} \${spot(b.gardener).y + 42})\`}><Gardener /></g><g transform={\`translate(\${spot(b.panda).x - 27} \${spot(b.panda).y + 42})\`}><Panda /></g>
          </svg>
          {[...spots.map((k) => ({ k, ...spot(k), r: R * 0.86 })), ...edges.map((k) => ({ k, x: ends(k).mx, y: ends(k).my, r: 34 }))].map(({ k, x, y, r }) => <button key={k} type="button" data-choice aria-pressed={at === k} aria-label={\`Place \${k}\`} onClick={() => setAt(at === k ? null : k)} className="absolute rounded-full" style={{ left: (x - f.x - r) * px, top: (y - f.y - r) * px, width: 2 * r * px, height: 2 * r * px }} />)}
        </div>
      </div> : mode === 'cards' || !myTurn || over ? cards : b.phase === 'weather' ? <svg viewBox="-60 -60 120 120" className="mx-auto h-44 w-44 rounded-3xl" style={{ background: RICE }}><Sky w={null} /></svg> : null}
      <div className="mt-auto grid gap-2">
        {extra}
        {mode === 'improve' && kinds.length > 1 && <div className="flex justify-center gap-2">{kinds.map((c) => <button key={c} type="button" data-choice aria-pressed={kind === c} aria-label={IMPROVEMENT[c].name} onClick={() => { setItem(c); setAt(null) }} className={\`rounded-full border-2 p-0.5 \${kind === c ? 'border-(--color-gold)' : 'border-transparent'}\`}><svg viewBox="-18 -18 36 36" className="h-10 w-10"><Chip kind={c} /></svg></button>)}</div>}
        {myTurn && b.phase === 'act' && <>
          <div className="grid grid-cols-5 gap-1">{(Object.keys(NAMES) as Do[]).map((d) => { const open = can && has2(d), on = mode === d; return <button key={d} type="button" data-choice aria-pressed={on} disabled={!open} onClick={() => go(d)} className={\`grid min-w-0 justify-items-center rounded-lg border-2 px-0 py-0.5 text-[11px] font-bold leading-tight \${on ? 'border-(--color-gold) bg-(--quiet)' : 'border-(--edge) bg-(--chip)'} \${open ? '' : 'opacity-40'}\`}><svg viewBox="-42 -42 84 84" className="h-9 w-9"><Sign d={d} /></svg>{NAMES[d]}</button> })}</div>
          <div className="grid grid-cols-3 gap-1">{small('channel', has('channel'), \`Lay (\${stock?.water ?? 0})\`)}{small('improve', has('improve'), \`Improve (\${stock?.chips.length ?? 0})\`)}{small('cards', true, mine.ready.length ? <span className="text-(--color-gold)">Cards: {mine.ready.length} done</span> : \`Cards (\${mine.hand.length})\`)}</div>
        </>}
        {foot}
      </div>
    </div>
  )
}
`;export{e as default};