var e=`import { useState, type ReactNode } from 'react'
import { useSeconds, Waiting } from '../../kit/ui'
import { same } from '../../party/text'
import { findPlayer, type ControllerProps } from '../../views'
import { headquarters, HUB, SPACES, steps } from './wheel'
import { LETTERS } from './Board'
import type { Action, Private, Public } from './engine'
import { CATEGORIES } from './questions'
import { DARK, FLAVOUR, Icon, Lattice, Pie } from './pieces'

type Props = ControllerProps<Public, Private, Action>
export function Controller(p: Props) { const b = p.board; return <Turn key={\`\${b.last.n}-\${b.phase}-\${b.turn}\`} {...p} /> }
const Badge = ({ cat, className = 'h-9 w-9' }: { cat: number; className?: string }) => <span className={\`grid shrink-0 place-items-center rounded-full \${className}\`} style={{ background: FLAVOUR[cat] }}><svg viewBox="-22 -22 44 44" className="w-[72%]"><Icon cat={cat} /></svg></span>

function Turn({ board: b, mine, legal, me, players, myTurn, busy, act }: Props) {
  const name = (id: string) => findPlayer(players, id).name
  const q = b.asked, own = b.wedges[me.id] ?? [], full = own.length >= b.config.wedges
  const left = useSeconds(q?.left ?? 0, \`\${b.last.n}-\${b.phase}\`)
  // The way nearest to a wedge that is still missing, or to the hub, is chosen to begin with.
  const [pick, setPick] = useState(() => { const goals = (full ? [HUB] : [0, 1, 2, 3, 4, 5].filter((c) => !own.includes(c)).map(headquarters)).map(steps); const far = b.goes.map((g) => Math.min(...goals.map((m) => m[g.to]!)) * 2 - (SPACES[g.to]!.kind === 'again' ? 1 : 0)); return Math.max(0, far.indexOf(Math.min(...far))) })
  const [cat, setCat] = useState<number | null>(null)
  const [text, setText] = useState('')
  const line = (x: ReactNode) => <p className="flex min-h-9 items-center justify-center text-center text-[16px] font-bold leading-tight" role="status">{x}</p>
  const main = (x: ReactNode, a: Action | null, kind = 'btn-main') => <button data-move={a ? true : undefined} className={\`btn \${kind} w-full py-3 text-lg\`} disabled={busy || !a} onClick={() => a && act(a)}>{x}</button>
  const pie = (small?: boolean) => <div className="flex flex-col items-center"><svg viewBox="-66 -64 132 134" className={small ? 'w-28' : 'w-[62%] max-w-60'} role="img" aria-label={\`Your pie: \${own.length} of \${b.config.wedges} wedges\`}><Pie wedges={own} /></svg><p className="text-center text-sm text-(--soft)">{full ? 'Your pie is ready. Get to the hub!' : \`\${own.length} of \${b.config.wedges} wedges\`}</p></div>
  const sheet = (x: NonNullable<Public['asked']>, more?: ReactNode) => <div className="overflow-hidden rounded-2xl bg-[#FFF4DF] text-[#3A1420]"><p className="flex items-center gap-2 px-3 py-2 font-bold text-white" style={{ background: DARK[x.cat] }}><Badge cat={x.cat} className="h-7 w-7" /><span className="min-w-0 flex-1 truncate">{CATEGORIES[x.cat]}</span>{b.config.clock > 0 && x.typed === null && <span>{left}</span>}</p><div className="grid gap-2 px-3 py-3 text-center"><p className="text-lg font-bold leading-snug">{x.q}</p>{more}</div></div>

  if (b.phase === 'done') return <div className="flex flex-1 flex-col gap-3">{pie()}<Waiting>Look at the TV.</Waiting></div>
  if (q && b.phase === 'judge' && mine.answer) {
    const good = q.typed !== null && [mine.answer.a, ...mine.answer.also].some((a) => same(a.replace(/\\(.*?\\)/g, ''), q.typed!))
    return <div className="flex flex-1 flex-col gap-2">{line(q.typed === null ? \`Read this to \${name(b.turn)}\` : \`Is \${name(b.turn)} right?\`)}
      {sheet(q, <><div className="rounded-xl bg-[#3A1420]/10 px-2 py-2"><p className="text-xs font-semibold">Answer</p><p className="text-xl font-extrabold leading-tight">{mine.answer.a}</p>{mine.answer.also.length > 0 && <p className="text-sm">or {mine.answer.also.join(', ')}</p>}</div>{q.typed !== null && <p className="text-sm">{q.typed ? <>They wrote: <b className="text-base">{q.typed}</b>{good ? ' (looks right)' : ''}</> : 'They ran out of time.'}</p>}</>)}
      <div className="mt-auto grid grid-cols-2 gap-2">{main('Wrong', { type: 'judge', right: false }, 'btn-line')}{main('Right', { type: 'judge', right: true })}</div></div>
  }
  if (q && b.phase === 'answer' && myTurn) return <div className="flex flex-1 flex-col gap-2">{line(q.win ? 'This one is for the game!' : 'Your answer?')}{sheet(q)}<input data-write value={text} onChange={(e) => setText(e.target.value)} maxLength={60} autoComplete="off" aria-label="Your answer" placeholder="Type your answer" className="w-full rounded-xl bg-[#FFF4DF] px-3 py-3 text-lg font-bold text-[#3A1420]" /><div className="mt-auto">{main('That is my answer', text.trim() ? { type: 'answer', text: text.trim() } : null)}</div></div>
  if (q) return <div className="flex flex-1 flex-col gap-3">{line(b.turn === me.id ? (q.typed === null ? \`\${name(q.reader)} reads, you answer out loud\` : \`\${name(q.reader)} is judging\`) : \`A question for \${name(b.turn)}\`)}{sheet(q, q.typed ? <p className="text-xl font-extrabold">{q.typed}</p> : undefined)}{pie(true)}</div>
  if (b.phase === 'roll' && myTurn) return <div className="flex flex-1 flex-col gap-3">{line(b.chasers && !b.winners.includes(me.id) ? 'Somebody won in their first turn. Can you do the same?' : b.streak ? 'Right! You may roll again.' : 'Your turn to roll')}{pie()}<div className="mt-auto">{main('Roll the die', { type: 'roll' })}</div></div>
  if (b.phase === 'move' && myTurn) {
    const g = b.goes[pick] ?? b.goes[0]!
    return <div className="flex flex-1 flex-col gap-2">{line(\`You rolled \${b.die}. Where to?\`)}
      <ul className="grid max-h-[54dvh] gap-1.5 overflow-y-auto">{b.goes.map((x, i) => { const s = SPACES[x.to]!, hq = s.kind === 'headquarters'; return <li key={x.to}><button type="button" data-choice aria-pressed={i === pick} onClick={() => setPick(i)} className={\`flex w-full items-center gap-2 rounded-xl border-2 bg-(--row) px-2 py-1.5 text-left \${i === pick ? 'border-(--color-gold)' : 'border-transparent'}\`}><b className="w-6 text-center text-(--color-gold)">{LETTERS[i]}</b>{s.cat >= 0 ? <Badge cat={s.cat} className="h-8 w-8" /> : <span className="grid h-8 w-8 shrink-0 place-items-center">{s.kind === 'hub' ? <svg viewBox="-64 -64 128 128"><Lattice id={\`sp-l\${i}\`} /></svg> : <svg viewBox="-20 -20 40 40" fill="none" stroke="#FFD166" strokeWidth="5" strokeLinecap="round"><path d="M-12 8 A15 15 0 1 1 4 14 M-19 0 L-12 10 L-3 2" /></svg>}</span>}<span className="min-w-0 flex-1 text-sm font-bold leading-tight">{s.kind === 'hub' ? 'The hub' : s.kind === 'again' ? 'Roll Again' : CATEGORIES[s.cat]}{hq && <span className="block text-xs font-semibold text-(--color-gold)">{own.includes(s.cat) ? 'Headquarters, you have this wedge' : 'Headquarters, for a wedge!'}</span>}</span></button></li> })}</ul>
      <div className="mt-auto">{main(\`Go to \${LETTERS[pick]}\`, { type: 'go', to: g.to })}</div></div>
  }
  if (legal.some((x) => x.type === 'choose' || x.type === 'vote')) {
    const vote = b.phase === 'vote'
    return <div className="flex flex-1 flex-col gap-2">{line(vote ? \`Choose the last question for \${name(b.turn)}\` : 'You are in the hub. Choose a category')}<div className="grid grid-cols-2 gap-2">{CATEGORIES.map((c, i) => <button key={c} type="button" data-choice aria-pressed={cat === i} onClick={() => setCat(i)} className={\`flex min-w-0 flex-col items-center gap-1 rounded-xl border-2 bg-(--row) px-1 py-2.5 text-center text-sm font-bold leading-tight \${cat === i ? 'border-(--color-gold)' : 'border-transparent'}\`}><Badge cat={i} />{c}</button>)}</div><div className="mt-auto">{main(cat === null ? 'Tap a category' : CATEGORIES[cat], cat === null ? null : { type: vote ? 'vote' : 'choose', cat })}</div></div>
  }
  return <div className="flex flex-1 flex-col gap-3">{line(b.phase === 'vote' ? (b.turn === me.id ? 'The others choose your last question' : \`You chose \${CATEGORIES[mine.vote ?? 0]}\`) : \`\${name(b.turn)} is on\`)}{pie()}</div>
}
`;export{e as default};