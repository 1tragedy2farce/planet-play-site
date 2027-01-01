var e=`import { useState, type ReactNode } from 'react'
import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { BILL, gainText, money, reached, spaceOf, way, WAY_OUT, type Action, type Formula, type Private, type Public } from './engine'
import { Badge, Coin, Heart, Star } from './pieces'
import { HOSPITAL, LENGTH, PATHS, UNEMPLOYMENT } from './town'

type Props = ControllerProps<Public, Private, Action>
const Svg = ({ children, className = 'w-7' }: { children: ReactNode; className?: string }) => <svg viewBox="-22 -22 44 44" className={\`\${className} shrink-0\`} aria-hidden>{children}</svg>
const ROWS = [['star', 'Fame', <Star key="s" />], ['heart', 'Happiness', <Heart key="h" />], ['cash', 'Money', <Coin key="c" />]] as const
export function Controller(p: Props) {
  const { board: b, mine, me, players, myTurn, busy, act } = p
  const l = b.life[me.id]!, place = b.place[me.id]!, name = (id: string) => findPlayer(players, id).name
  if (b.phase === 'formula' && myTurn) return <Write points={b.config.points} busy={busy} act={act} />
  const f = mine.formula
  const show = (k: 'star' | 'heart' | 'cash', n: number) => (k === 'cash' ? money(n) : \`\${n}\`)
  const goal = f && (
    <div className="rounded-2xl bg-(--row) p-2.5" aria-label="Your secret Success Formula">
      <p className="mb-1.5 text-center text-sm text-(--soft)">{b.config.formula === 'own' ? 'Your secret Success Formula' : 'Success Formula'}</p>
      <ul className="grid gap-2">{ROWS.map(([k, label, icon]) => <li key={k} className="flex items-center gap-2"><Svg>{icon}</Svg><span className="min-w-0 flex-1"><span className="flex justify-between text-[15px] font-bold leading-tight"><span>{label}</span><span className={l[k] >= f[k] ? 'text-(--color-gold)' : ''}>{show(k, l[k])} of {show(k, f[k])}</span></span><span className="mt-1 block h-2 overflow-hidden rounded-full bg-black/40"><span className="block h-full rounded-full bg-(--color-gold)" style={{ width: \`\${f[k] ? Math.min(100, (l[k] / f[k]) * 100) : 100}%\` }} /></span></span></li>)}</ul>
    </div>
  )
  const life = (
    <p className="text-center text-sm text-(--soft)">Salary {money(l.salary)}{l.degree !== null && \`. Degree in \${PATHS[l.degree]!.degree}\`}{l.done.length > 0 && \`. Experience: \${l.done.map((d) => PATHS[d]!.name).join(', ')}\`}{l.insurance > 0 && \`. Insurance: \${l.insurance}\`}</p>
  )
  const where = place.path !== null ? (place.at < 0 ? PATHS[place.path]!.name : \`\${PATHS[place.path]!.name}, space \${place.at + 1} of \${LENGTH}\`) : place.at === UNEMPLOYMENT ? 'You are in Unemployment' : place.at === HOSPITAL ? 'You are in the Hospital' : b.started.includes(me.id) ? spaceOf(place).text : ''
  const line = (text: ReactNode) => <p className="flex min-h-10 items-center justify-center text-center text-[17px] font-bold leading-tight" role="status">{text}</p>
  const frame = (top: ReactNode, buttons: ReactNode) => <div className="flex flex-1 flex-col gap-2.5">{top}<div className="mt-auto grid gap-2">{buttons}</div></div>
  const button = (kind: string, text: ReactNode, a: Action) => <button data-move className={\`btn \${kind} w-full py-3\`} disabled={busy} onClick={() => act(a)}>{text}</button>
  if (b.phase === 'perform' && myTurn) {
    const x = spaceOf(b.place[b.turn]!)
    return frame(<><p className="text-center text-sm text-(--soft)">{name(b.turn)} performs</p><p className="rounded-2xl bg-[#FBF1DC] p-4 text-center text-lg font-bold leading-snug text-(--ink)">{b.prompt}</p>{line(\`Did \${name(b.turn)} earn \${'gain' in x ? gainText(x.gain) : ''}?\`)}</>, <>{button('btn-main', 'Yes, bravo!', { type: 'vote', good: true })}{button('btn-line', 'No, not really', { type: 'vote', good: false })}</>)
  }
  if (b.phase === 'perform' && b.turn === me.id) return frame(<>{line('You are on stage!')}<p className="rounded-2xl bg-[#FBF1DC] p-5 text-center text-xl font-bold leading-snug text-(--ink)">{b.prompt}</p><Waiting>Perform it now. The others vote.</Waiting></>, null)
  if (!myTurn) return frame(<>{goal}{life}{f && reached(f, l) && line('You have reached your formula!')}<Waiting>{b.phase === 'formula' ? 'The others are still thinking' : b.phase === 'done' ? 'Look at the TV' : b.phase === 'perform' ? 'Thank you for voting' : \`\${name(b.turn)} is on\`}</Waiting></>, null)
  if (b.phase === 'enter') {
    const x = spaceOf(place) as { path: number }, p1 = PATHS[x.path]!, w = way(l, x.path, b.free)
    return frame(<><Svg className="mx-auto w-28"><Badge path={x.path} r={21} /></Svg><p className="text-center text-2xl font-bold">{p1.name}</p><p className="text-center text-(--soft)">{p1.about}. You have {money(l.cash)}.</p></>, <>{button('btn-main', w === 'fee' ? \`Go in for \${money(p1.fee)}\` : w === 'degree' ? 'Go in with your degree' : w === 'experience' ? 'Go in with your experience' : 'Go in for free', { type: 'enter' })}{button('btn-line', 'Stay outside', { type: 'stay' })}</>)
  }
  if (b.phase === 'spree') {
    const x = spaceOf(place) as { text: string; cost: number; gain: object }
    return frame(<>{line(x.text)}<p className="rounded-2xl bg-(--row) p-4 text-center text-2xl font-bold text-(--color-gold)">{gainText(x.gain)}</p>{goal}</>, <>{button('btn-main', \`Buy it for \${money(x.cost)}\`, { type: 'buy' })}{button('btn-line', 'Keep the money', { type: 'pass' })}</>)
  }
  if (b.phase === 'degree') return frame(line('You finished College! Pick a degree'), <div className="grid gap-2">{b.degrees.map((d) => <button key={d} type="button" data-move disabled={busy} onClick={() => act({ type: 'degree', path: d })} className="flex items-center gap-3 rounded-2xl bg-(--quiet) p-2 text-left"><Svg className="w-12"><Badge path={d} r={20} ring={false} /></Svg><span className="leading-tight"><b className="block">{PATHS[d]!.degree}</b><span className="text-sm text-(--soft)">Become {PATHS[d]!.job} without paying</span></span></button>)}</div>)
  const first = !b.started.includes(me.id), jobless = !first && place.path === null && place.at === UNEMPLOYMENT, ill = !first && place.path === null && place.at === HOSPITAL
  const hint = first ? \`You start as \${PATHS[(spaceOf(place) as { path: number }).path]!.job}\` : where
  return frame(<>{goal}{life}{line(hint)}{jobless && <p className="text-center text-sm text-(--soft)">You get out with 5, 7, 11 or a double.</p>}{ill && <p className="text-center text-sm text-(--soft)">{l.insurance ? 'Your Insurance pays the bill.' : \`The bill is \${money(Math.min(BILL, l.cash))}.\`}</p>}</>, <>{jobless && l.cash >= WAY_OUT && button('btn-soft', \`Pay \${money(WAY_OUT)} and leave\`, { type: 'pay' })}{button('btn-main', first || place.path !== null ? 'Roll one die' : 'Roll two dice', { type: 'roll' })}</>)
}
/** Sharing out the points between fame, happiness and money. */
function Write({ points, busy, act }: { points: number; busy: boolean; act: Props['act'] }) {
  const third = Math.floor(points / 3), most = points * 0.6, rest = points * 0.2
  const mixes: [string, Formula][] = [['A bit of each', { star: third, heart: third, cash: points - 2 * third }], ['Famous', { star: most, heart: rest, cash: rest }], ['Happy', { star: rest, heart: most, cash: rest }], ['Rich', { star: rest, heart: rest, cash: most }]]
  const [f, setF] = useState<Formula>(mixes[0]![1])
  const left = points - f.star - f.heart - f.cash
  const add = (k: keyof Formula, n: number) => setF({ ...f, [k]: Math.max(0, f[k] + Math.min(n, left)) })
  return (
    <div className="flex flex-1 flex-col gap-2.5">
      <p className="text-center text-[17px] font-bold leading-tight">What is success to you? Share out {points} points, in secret.</p>
      <div className="grid grid-cols-4 gap-1.5">{mixes.map(([label, m]) => <button key={label} type="button" data-choice onClick={() => setF(m)} aria-pressed={ROWS.every(([k]) => m[k] === f[k])} className="min-h-12 rounded-xl bg-(--quiet) px-1 text-sm font-bold leading-tight aria-pressed:ring-2 aria-pressed:ring-(--color-gold)">{label}</button>)}</div>
      {ROWS.map(([k, label, icon]) => (
        <div key={k} className="rounded-2xl bg-(--row) p-2"><p className="mb-1.5 flex items-center gap-2 font-bold"><Svg>{icon}</Svg>{label}<span className="ml-auto text-xl text-(--color-gold)">{k === 'cash' ? money(f.cash) : f[k]}</span></p>
          <div className="grid grid-cols-4 gap-1.5">{[-5, -1, 1, 5].map((n) => <button key={n} type="button" aria-label={\`\${label} \${n > 0 ? 'plus' : 'minus'} \${Math.abs(n)}\`} disabled={n > 0 ? left < 1 : f[k] < 1} onClick={() => add(k, n)} className="rounded-xl bg-(--quiet) py-2 font-bold disabled:opacity-35">{n > 0 ? \`+\${n}\` : \`−\${-n}\`}</button>)}</div></div>
      ))}
      <button data-move className="btn btn-main mt-auto w-full py-3" disabled={busy || left > 0} onClick={() => act({ type: 'formula', ...f })}>{left > 0 ? \`\${left} still to share out\` : 'This is my success'}</button>
    </div>
  )
}
`;export{e as default};