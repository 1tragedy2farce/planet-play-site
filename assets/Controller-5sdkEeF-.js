var e=`import { useState } from 'react'
import { plural } from '../../../shared/game'
import { Spots, Waiting } from '../../kit/ui'
import { colourOf } from '../../../shared/protocol'
import { findPlayer, type ControllerProps } from '../../views'
import { signScore, SPOTS, type Action, type Private, type Public, type Spot } from './engine'
import { BUILDINGS, NAME, PRESENT, RESOURCES, total, value, WORTH, type Pay } from './goods'
import { Axe, BONE, Building, buildingText, Card, cardText, Figure, Goods, isCard, Place, PLACE_NAME, SOOT } from './pieces'

type Props = ControllerProps<Public, Private, Action>
export function Controller(p: Props) { const b = p.board; return <Turn key={\`\${b.round}-\${b.phase}-\${b.waiting}-\${b.last?.count ?? 0}\`} {...p} /> }
const same = (a: Pay, b: Pay) => a.every((n, i) => n === b[i])
/** The valley as a grid of places. Tap one, then say how many go there or how you pay. */
function Turn({ board: b, mine, legal, me, players, myTurn, busy, act }: Props) {
  const own = SPOTS.filter((s) => b.figures[s]?.some((f) => f.id === me.id)), acting = myTurn && b.phase === 'act'
  const [picked, setAt] = useState<Spot | null>(null)
  const [tools, setTools] = useState<number[]>([])
  const [once, setOnce] = useState<number[]>([])
  const [paid, setPay] = useState<Pay | null>(null)
  const [cards, setCards] = useState(false)
  const at = picked ?? (acting && own.length === 1 ? own[0]! : null)
  const t = b.tribes[me.id]!, over = !!b.end, { hex } = colourOf(me.colour), i = at ? Number(at.slice(1)) : 0
  const places = legal.filter((a): a is Extract<Action, { type: 'place' }> => a.type === 'place'), counts = places.filter((a) => a.at === at)
  const pays = b.phase === 'any' ? legal.flatMap((a) => (a.type === 'any' ? [a.pay] : [])) : b.phase === 'feed' ? legal.flatMap((a) => (a.type === 'feed' ? [a.pay] : [])) : at && acting ? legal.flatMap((a) => ((a.type === 'card' && at === \`c\${a.at}\`) || (a.type === 'build' && at === \`b\${a.at}\`) ? [a.pay] : [])) : []
  const build = at?.[0] === 'b', cheap = [...pays].sort((x, y) => (value(x) - value(y)) * (build || b.phase === 'any' ? -1 : 1))[0] ?? null
  const pay = paid ?? cheap, fits = !!pay && pays.some((p) => same(p, pay)), stock: readonly number[] = b.phase === 'any' ? [2, 2, 2, 2] : t.goods
  const text = (p: Pay) => p.flatMap((n, k) => (n ? [\`\${n} \${NAME[RESOURCES[k]!]}\`] : [])).join(', ') || 'nothing'
  const step = (k: number, d: number) => { if (pay) setPay(pay.map((n, j) => (j === k ? Math.max(0, Math.min(stock[k]!, n + d)) : n)) as Pay) }
  const free = (s: Spot) => (acting ? own.includes(s) : places.some((a) => a.at === s)), short = Math.max(0, t.figures - t.food)
  const top = b.tops[i] ?? null, showing = at && isCard(at) ? b.row[i] ?? null : null
  const detail = !at ? '' : showing !== null ? \`Costs \${i + 1}. Now \${cardText(showing)}\` : build && top !== null ? buildingText(top) : at === 'hut' ? 'Two figures make one more for your tribe' : at === 'tool' ? 'One figure makes a tool' : at === 'field' ? 'One more food every round' : at === 'food' ? 'Dice sum divided by 2 is food' : \`Dice sum divided by \${WORTH[at as 'wood']} is \${NAME[at as 'wood']}\`
  const line = over ? 'All points are counted' : !myTurn ? \`\${findPlayer(players, b.waiting).name} is on\` : b.phase === 'place' ? (at ? detail : \`Send out figures: \${t.left} left\`) : b.phase === 'roll' ? \`You rolled \${total(b.roll!.dice)} for \${b.roll!.of === 'food' ? 'food' : NAME[b.roll!.of]}\` : b.phase === 'any' ? 'Take any 2 resources' : b.phase === 'gifts' ? 'Take one gift' : b.phase === 'feed' ? \`You are \${short} food short. Trade \${plural(short, 'resource')}?\` : at ? detail : 'Tap your figures to use them'
  const roll = b.phase === 'roll' && myTurn ? b.roll : null, extra = tools.reduce((n, k) => n + t.tools[k]!, 0) + once.reduce((n, k) => n + t.once[k]!, 0), got = roll ? Math.floor((total(roll.dice) + extra) / WORTH[roll.of]) : 0
  const flip = (l: number[], k: number) => (l.includes(k) ? l.filter((x) => x !== k) : [...l, k])
  const Stepper = () => <div className="grid grid-cols-4 gap-1.5">{RESOURCES.map((r, k) => <div key={r} className={\`grid grid-cols-2 gap-1 rounded-lg bg-(--row) p-1 \${stock[k] ? '' : 'opacity-40'}\`}><svg viewBox="-20 -17 40 34" className="h-6 w-full"><Goods of={r} /></svg><b className="self-center text-center text-lg leading-6">{pay?.[k] ?? 0}</b><button type="button" data-choice aria-label={\`Less \${NAME[r]}\`} disabled={!pay?.[k]} onClick={() => step(k, -1)} className="rounded bg-(--quiet) py-1 font-bold leading-5 disabled:opacity-30">−</button><button type="button" data-choice aria-label={\`More \${NAME[r]}\`} disabled={!pay || pay[k]! >= stock[k]!} onClick={() => step(k, 1)} className="rounded bg-(--quiet) py-1 font-bold leading-5 disabled:opacity-30">+</button></div>)}</div>
  const Cell = ({ s }: { s: Spot }) => {
    const crew = b.figures[s] ?? [], k = Number(s.slice(1)), card = isCard(s) ? b.row[k] ?? null : null, tile = s[0] === 'b' ? b.tops[k] ?? null : null, gone = (isCard(s) && card === null) || (s[0] === 'b' && tile === null), on = at === s
    const name = PLACE_NAME[s] ?? (isCard(s) ? \`Card for \${k + 1}\` : \`Building \${k + 1}\`)
    return <button type="button" {...(free(s) ? { 'data-choice': true } : {})} aria-label={\`\${name}\${crew.length ? \`, \${crew.map((f) => \`\${findPlayer(players, f.id).name} \${f.n}\`).join(', ')}\` : ''}\`} aria-pressed={on} disabled={busy || !free(s)} onClick={() => { setAt(on ? null : s); setPay(null) }} className={\`relative min-w-0 rounded-lg border-2 p-0.5 \${on ? 'border-(--color-gold) bg-(--quiet)' : free(s) ? 'border-(--edge) bg-[#C99E6B]' : 'border-transparent bg-[#C99E6B] opacity-45'}\`}>
      <svg viewBox={card !== null ? '-66 -100 132 200' : tile !== null ? '-68 -68 136 136' : '-66 -66 132 104'} className={\`w-full \${card !== null ? 'h-16' : 'h-11'}\`}>{card !== null ? <Card c={card} /> : tile !== null ? <Building b={tile} /> : gone ? null : <Place at={s} />}</svg>
      <span className="absolute inset-x-0 bottom-0 flex justify-center gap-0.5">{crew.map((f) => <b key={f.id} className="rounded px-1 text-[11px] leading-4" style={{ background: colourOf(findPlayer(players, f.id).colour).hex, color: SOOT }}>{f.n}</b>)}</span>
    </button>
  }
  const grid = !roll && !(myTurn && (b.phase === 'any' || b.phase === 'feed' || b.phase === 'gifts')) && !cards
  return (
    <div className="flex flex-1 flex-col gap-1.5">
      <p className="flex min-h-9 items-center justify-center text-center text-[14px] font-bold leading-tight" role="status">{line}</p>
      {grid && <><div className="grid grid-cols-4 gap-1">{(['food', 'wood', 'clay', 'stone', 'gold', 'tool', 'hut', 'field', 'c0', 'c1', 'c2', 'c3', 'b0', 'b1', 'b2', 'b3'] as Spot[]).map((s) => <Cell key={s} s={s} />)}</div></>}
      {cards && <div className="grid max-h-[46dvh] grid-cols-4 gap-1 overflow-y-auto">{mine.cards.map((c) => <svg key={c} viewBox="-66 -100 132 200" className="w-full" role="img" aria-label={cardText(c)}><Card c={c} /></svg>)}</div>}
      {roll && <><div className="flex flex-wrap justify-center gap-1.5 py-1">{roll.dice.map((d, k) => <svg key={k} viewBox="-52 -52 104 104" className="w-11"><rect x="-48" y="-48" width="96" height="96" rx="20" fill={BONE} stroke={SOOT} strokeWidth="6" /><Spots face={d} fill={SOOT} /></svg>)}</div>
        {(t.tools.some((_, k) => !t.used[k]) || t.once.length > 0) && <><p className="text-center text-sm font-semibold text-(--color-haze)">Tap tools to add them</p><div className="flex justify-center gap-1.5">{t.tools.map((x, k) => <button key={k} type="button" data-choice aria-pressed={tools.includes(k)} aria-label={\`Tool of \${x}\`} disabled={t.used[k]} onClick={() => setTools(flip(tools, k))} className={\`w-14 rounded-lg border-2 bg-(--row) p-1 \${tools.includes(k) ? 'border-(--color-gold)' : 'border-transparent'}\`}><svg viewBox="-24 -28 48 50"><Axe n={x} used={t.used[k]} /></svg></button>)}{t.once.map((x, k) => <button key={\`o\${k}\`} type="button" data-choice aria-pressed={once.includes(k)} aria-label={\`Tool of \${x}, once\`} onClick={() => setOnce(flip(once, k))} className={\`w-14 rounded-lg border-2 bg-(--row) p-1 \${once.includes(k) ? 'border-(--color-gold)' : 'border-transparent'}\`}><svg viewBox="-24 -28 48 50"><Axe n={x} /></svg><span className="block text-center text-[10px] font-bold leading-3">once</span></button>)}</div></>}</>}
      <div className="mt-auto grid gap-1.5">
        {!over && <div className="flex items-center justify-between rounded-lg bg-(--row) px-1.5 py-1 text-[13px] font-bold" aria-label="What you have">
          <span className="flex items-center"><svg viewBox="-13 -19 26 40" className="h-5"><Figure hex={hex} /></svg>{t.figures}</span><span className="flex items-center"><svg viewBox="-21 -17 42 34" className="h-4"><Goods of="food" /></svg>{t.food}<i className="ml-0.5 not-italic text-(--color-haze)">+{t.field}</i></span>{RESOURCES.map((r, k) => <span key={r} className="flex items-center"><svg viewBox="-20 -17 40 34" className="h-4"><Goods of={r} /></svg>{t.goods[k]}</span>)}
          <button type="button" onClick={() => setCards(!cards)} className="rounded bg-(--quiet) px-1.5 py-0.5 text-xs">{cards ? 'Back' : \`\${plural(mine.cards.length, 'card')}\`}</button>
        </div>}
        {over ? <Waiting>Look at the TV.</Waiting>
          : cards ? <p className="text-center text-sm text-(--soft)">Your signs are worth {signScore(mine.cards)} now.</p>
            : !myTurn ? <Waiting>{b.phase === 'place' && t.left ? \`\${plural(t.left, 'figure')} still to send.\` : \`You have \${plural(t.score, 'point')}.\`}</Waiting>
              : roll ? <button data-move className="btn btn-main w-full py-3" disabled={busy} onClick={() => act({ type: 'take', tools: [...tools].sort((x, y) => x - y), once: [...once].sort((x, y) => x - y) })}>Take {got} {roll.of === 'food' ? 'food' : NAME[roll.of]}{extra ? \` (\${total(roll.dice)} + \${extra})\` : ''}</button>
                : b.phase === 'gifts' ? <div className="grid grid-cols-2 gap-2">{legal.flatMap((a) => (a.type === 'gift' ? [a] : [])).map((a) => { const g = PRESENT[a.die - 1]!; return <button key={a.die} data-move className="btn btn-main flex-col py-2" disabled={busy} onClick={() => act(a)}><svg viewBox="-24 -26 48 48" className="h-12">{g === 'tool' ? <Axe n="+1" /> : g === 'field' ? <g transform="scale(.45)"><Place at="field" /></g> : <Goods of={g} />}</svg>{g === 'tool' ? 'A tool' : g === 'field' ? 'Field' : NAME[g]}</button> })}</div>
                  : b.phase === 'any' ? <><Stepper /><button data-move className="btn btn-main w-full py-3" disabled={busy || !fits} onClick={() => pay && act({ type: 'any', pay })}>{fits ? \`Take \${text(pay)}\` : 'Choose exactly 2'}</button></>
                    : b.phase === 'feed' ? <><Stepper /><button data-move className="btn btn-main w-full py-3" disabled={busy || !fits} onClick={() => pay && act({ type: 'feed', pay })}>{fits ? \`Trade \${text(pay)}\` : \`Choose exactly \${short}\`}</button><button data-move className="btn btn-line w-full py-1.5 text-sm" disabled={busy} onClick={() => act({ type: 'starve' })}>Go hungry: lose 10 points</button></>
                      : b.phase === 'place' ? (at && counts.length ? <div className={\`grid gap-1 \${counts.length > 1 ? 'grid-cols-5' : ''}\`}>{counts.map((a) => <button key={a.n} data-move aria-label={\`Send \${a.n} there\`} className={\`btn btn-main !px-0 \${counts.length > 5 ? 'py-1.5' : 'py-3'}\`} disabled={busy} onClick={() => act(a)}>{counts.length > 1 ? a.n : \`Send \${a.n} there\`}</button>)}</div> : <button className="btn btn-main w-full py-3" disabled>Tap a place</button>)
                        : at && (isCard(at) || build) ? <>{pays.length > 0 && <Stepper />}<div className="grid grid-cols-[1fr_auto] gap-1.5"><button data-move className="btn btn-main !px-2 py-2.5 text-sm" disabled={busy || !fits} onClick={() => pay && act({ type: build ? 'build' : 'card', at: i, pay })}>{!pays.length ? 'You cannot pay for it' : !fits ? (build && top !== null && BUILDINGS[top]!.kind === 'mix' ? 'Not the right mix' : \`Not the right price\`) : build ? \`Build for \${value(pay)} points\` : \`Pay \${text(pay)}\`}</button><button data-move className="btn btn-line !px-3 py-2.5 text-sm" disabled={busy} onClick={() => act({ type: 'leave', at })}>Leave it</button></div></>
                          : at ? <button data-move className="btn btn-main w-full py-3" disabled={busy} onClick={() => act({ type: 'use', at })}>{at === 'tool' ? 'Make a tool' : at === 'hut' ? 'Grow the tribe' : at === 'field' ? 'Work the field' : \`Roll \${plural(b.figures[at]!.find((f) => f.id === me.id)!.n, 'die', 'dice')}\`}</button>
                            : <button className="btn btn-main w-full py-3" disabled>Tap one of your places</button>}
      </div>
    </div>
  )
}
`;export{e as default};