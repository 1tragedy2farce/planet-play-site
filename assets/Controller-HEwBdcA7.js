var e=`import { useState, type ReactNode } from 'react'
import { plural } from '../../../shared/game'
import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { faceName, type Action, type Private, type Public } from './engine'
import { cardOf, powerOf, type Card } from './powers'
import { Bolt, Die, Heart, Monster, Star } from './pieces'

type Props = ControllerProps<Public, Private, Action>
type Tool = 'herd' | 'stretchy' | 'twist' | 'dwell'
const TOOL: Record<Tool, string> = { herd: 'Flip One', stretchy: 'Rubber Arms, 2 Energy', twist: 'Plot Twist', dwell: 'Third Time Lucky' }
export function Controller(p: Props) { return <Turn key={\`\${p.board.n}-\${p.board.waiting}-\${p.board.task?.t}\`} {...p} /> }
const CardRow = ({ card, on, pick, price, note }: { card: Card; on?: boolean; pick?: () => void; price?: number; note?: string }) => {
  const c = cardOf(card)
  const body = <><span className="flex items-baseline justify-between gap-2"><b className="font-display font-semibold text-lg leading-none text-(--color-gold)">{c.name}</b><span className="shrink-0 text-xs text-(--color-haze)">{note ?? (c.keep ? 'Keep' : 'Discard')}{price !== undefined && <b className="ml-2 text-sm text-white">{price} Energy</b>}</span></span><span className="block text-left text-[13px] font-normal leading-tight">{c.text}</span></>
  return pick ? <button type="button" data-choice aria-pressed={on} onClick={pick} className={\`rounded-xl border-2 px-2.5 py-1.5 \${on ? 'border-(--color-gold) bg-(--quiet)' : 'border-(--edge) bg-(--chip)'}\`}>{body}</button> : <div className="rounded-xl bg-(--row) px-2.5 py-1.5 opacity-90">{body}</div>
}
function Turn({ board: b, mine, me, players, legal, myTurn, busy, act }: Props) {
  const [dice, setDice] = useState<number[]>([])
  const [tool, setTool] = useState<Tool | null>(null)
  const [face, setFace] = useState<number | null>(null)
  const [card, setCard] = useState<string | null>(null)
  const [n, setN] = useState(0)
  const name = (id: string) => findPlayer(players, id).name
  const t = b.task, off = busy || !myTurn, over = !!b.over, out = b.out.includes(me.id)
  const has = (type: Action['type']) => legal.some((a) => a.type === type)
  const move = (label: ReactNode, a: Action | null | undefined, kind = 'btn-main', key?: string) => <button key={key ?? String(label)} data-move className={\`btn \${kind} min-w-0 !px-2 py-3 !whitespace-normal leading-tight\`} disabled={off || !a} onClick={() => a && act(a)}>{label}</button>
  const single = tool !== null || t?.t === 'probe'
  const tap = (i: number) => { setFace(null); setDice(single ? [i] : dice.includes(i) ? dice.filter((x) => x !== i) : [...dice, i]) }
  const tools = (['herd', 'stretchy', 'twist', 'dwell'] as Tool[]).filter((x) => legal.some((a) => (x === 'dwell' ? a.type === 'dwell' : a.type === 'set' && a.by === x)))
  const open = (i: number) => (tool === 'dwell' ? b.dice[i] === 3 : tool ? legal.some((a) => a.type === 'set' && a.by === tool && a.die === i) : true)
  const faces = tool && tool !== 'dwell' && dice.length ? legal.flatMap((a) => (a.type === 'set' && a.by === tool && a.die === dice[0] ? [a.face] : [])) : []
  const inTokyo = b.city === me.id ? 'In Tokyo City' : b.bay === me.id ? 'In Tokyo Bay' : null
  const Dice = ({ live }: { live: boolean }) => <div className={\`grid gap-1.5 \${b.dice.length > 6 ? 'grid-cols-4' : 'grid-cols-3'}\`}>{b.dice.map((f, i) => { const on = dice.includes(i); const pic = <svg viewBox="-46 -46 92 96" className="mx-auto h-18"><Die face={f} s={42} lit={on} /></svg>; return live && open(i) ? <button key={i} type="button" data-choice aria-pressed={on} aria-label={\`Die \${i + 1}: \${faceName(f)}\`} onClick={() => tap(i)} className={\`rounded-2xl py-1 \${on ? 'bg-(--quiet)' : 'bg-(--row)'}\`}>{pic}</button> : <span key={i} className="py-1 opacity-60">{pic}</span> })}</div>
  const list = (cards: { key: string; card: Card; price?: number; note?: string; can: boolean }[]) => <div className="-mx-1 grid min-h-0 flex-1 content-start gap-1.5 overflow-y-auto px-1" style={{ maxHeight: 'max(250px, 48dvh)' }}>{cards.map((c) => <CardRow key={c.key} card={c.card} price={c.price} note={c.note} on={card === c.key} pick={myTurn && c.can ? () => setCard(card === c.key ? null : c.key) : undefined} />)}</div>
  const stats = <div className="flex items-center justify-between rounded-xl bg-(--chip) px-3 py-1 text-lg font-bold">{[[<Star key="s" r={16} />, b.stars[me.id]], [<Heart key="h" r={15} />, \`\${b.hearts[me.id]}/\${b.most[me.id]}\`], [<Bolt key="b" r={16} />, b.energy[me.id]]].map(([pic, v], i) => <span key={i} className="flex items-center gap-1"><svg viewBox="-19 -19 38 38" className="h-7 w-7">{pic}</svg>{v}</span>)}{inTokyo && <span className="text-xs leading-tight text-(--color-gold)">{inTokyo}</span>}</div>
  let line = '', body: ReactNode = null, foot: ReactNode = null
  const own = b.cards[me.id] ?? []
  const idle = own.length ? list(own.map((c) => ({ key: c, card: c, can: false, note: powerOf(c) === 'smoke' ? \`\${b.smoke[me.id]} left\` : powerOf(c) === 'battery' ? \`\${b.battery[me.id]} Energy\` : powerOf(c) === 'mimic' && b.copies[me.id] ? cardOf(b.copies[me.id]!).name : undefined }))) : <svg viewBox="-112 -120 224 226" className="mx-auto h-56"><Monster n={players.findIndex((p) => p.id === me.id)} /></svg>
  if (over || out || !myTurn || !t) {
    line = over ? (b.over!.winners.includes(me.id) ? 'You win!' : 'The end') : out ? 'You are out. Enjoy the show' : own.length ? 'Your cards' : 'You are in the picture'
    body = idle
    foot = <Waiting>{over ? 'Look at the TV.' : \`\${name(b.waiting)} is thinking.\`}</Waiting>
  } else if (t.t === 'roll') {
    if (!b.dice.length) {
      line = b.count ? 'Ready to roll?' : 'No dice left for you this turn'
      const swaps = legal.flatMap((a) => (a.type === 'mimic' ? [a.card] : []))
      body = swaps.length ? <><p className="text-center text-sm">Body Double: 1 Energy to copy another card</p>{list(swaps.map((c) => ({ key: c, card: c, can: true })))}</> : idle
      foot = card ? move(\`Copy \${cardOf(card).name}\`, { type: 'mimic', card }) : b.count ? move(\`Roll \${plural(b.count, 'die', 'dice')}\`, { type: 'roll', again: [] }) : move('Go on without dice', { type: 'stop' })
    } else {
      line = tool ? (dice.length ? (tool === 'dwell' ? 'Roll that 3 again?' : 'Which face?') : 'Tap a die') : b.rolls ? \`\${plural(b.rolls, 'roll')} left. Tap dice to roll again\` : 'That was the last roll'
      body = <><Dice live={tool !== null || b.rolls > 0} />
        {faces.length > 0 && <div className="grid grid-cols-6 gap-1">{faces.map((f) => <button key={f} type="button" data-choice aria-pressed={face === f} aria-label={\`Change it to \${faceName(f)}\`} onClick={() => setFace(f)} className={\`rounded-lg p-0.5 \${face === f ? 'bg-(--color-gold)' : 'bg-(--chip)'}\`}><svg viewBox="-46 -46 92 96" className="w-full"><Die face={f} s={42} /></svg></button>)}</div>}
        <div className="flex flex-wrap justify-center gap-1.5">{tools.map((x) => <button key={x} type="button" data-choice aria-pressed={tool === x} onClick={() => { setTool(tool === x ? null : x); setDice([]); setFace(null) }} className={\`btn \${tool === x ? 'btn-soft' : 'btn-line'} !px-2.5 py-1.5 text-xs\`}>{TOOL[x]}</button>)}
          {has('telepath') && <button data-move className="btn btn-line !px-2.5 py-1.5 text-xs" disabled={off} onClick={() => act({ type: 'telepath' })}>One more roll, 1 Energy</button>}{has('smoke') && <button data-move className="btn btn-line !px-2.5 py-1.5 text-xs" disabled={off} onClick={() => act({ type: 'smoke' })}>One more roll, 1 Smoke</button>}</div></>
      foot = tool ? move(tool === 'dwell' ? 'Roll it again' : face ? \`Change it to \${faceName(face)}\` : 'Change it', tool === 'dwell' ? (dice.length ? { type: 'dwell', die: dice[0]! } : null) : face ? { type: 'set', die: dice[0]!, face, by: tool } : null)
        : <div className="grid grid-cols-2 gap-2">{b.rolls > 0 && move(dice.length ? \`Roll \${plural(dice.length, 'die', 'dice')} again\` : 'Roll again', dice.length ? { type: 'roll', again: [...dice].sort((x, y) => x - y) } : null, 'btn-soft', 'again')}<span className={b.rolls > 0 ? 'contents' : 'col-span-2 grid'}>{move('Keep all', { type: 'stop' }, 'btn-main', 'stop')}</span></div>
    }
  } else if (t.t === 'probe') {
    line = \`Mind Reader: roll one of \${name(b.turn)}’s dice again?\`
    body = <Dice live />
    foot = <div className="grid grid-cols-2 gap-2">{move('Leave it', { type: 'pass' }, 'btn-line')}{move(dice.length ? 'Roll it again' : 'Tap a die', dice.length ? { type: 'probe', die: dice[0]! } : null)}</div>
  } else if (t.t === 'hearts') {
    line = \`\${plural(t.left, 'heart')} to use\`
    body = <div className="grid gap-2">{legal.flatMap((a) => (a.type === 'heart' ? [move(a.use === 'self' ? 'Gain 1 heart' : a.use === 'poison' ? 'Take off a Poison token' : a.use === 'shrink' ? 'Take off a Shrink token' : \`Heal \${name(a.who!)} for 2 Energy\`, a, a.use === 'self' ? 'btn-main' : 'btn-soft', \`\${a.use}\${a.who ?? ''}\`)] : []))}</div>
    foot = move('Leave the rest', { type: 'done' }, 'btn-line')
  } else if (t.t === 'hit') {
    line = \`\${t.by && t.by !== me.id ? \`\${name(t.by)} hits you\` : 'You are hit'}: \${plural(t.n, 'heart')}\`
    body = idle
    foot = <div className="grid gap-2">{has('yield') && move('Quick Exit: leave Tokyo unhurt', { type: 'yield' })}{has('wings') && move('Flying Rig: no damage, 2 Energy', { type: 'wings' }, 'btn-soft')}{move(\`Lose \${plural(t.n, 'heart')}\`, { type: 'take-it' }, 'btn-line')}</div>
  } else if (t.t === 'yield') {
    line = \`\${name(b.turn)} hurt you. Yield Tokyo?\`
    body = <><p className="text-center text-sm leading-snug text-(--soft)">If you stay, you gain 2 stars when your next turn starts there. Hearts do not heal you in Tokyo.</p>{idle}</>
    foot = <div className="grid grid-cols-2 gap-2">{move('Stay in Tokyo', { type: 'stay' }, 'btn-soft')}{move('Yield Tokyo', { type: 'yield' })}</div>
  } else if (t.t === 'buy' || t.t === 'offer') {
    const cards = t.t === 'offer' ? t.cards.filter((c) => b.shop.includes(c)) : b.shop
    const takes = legal.flatMap((a) => (a.type === 'take' ? [a] : []))
    const peek = t.t === 'buy' ? mine.peek : null
    line = t.t === 'offer' ? 'First in Line: buy it now?' : 'Buy Power cards?'
    body = list([...cards.map((c) => ({ key: c, card: c, price: b.prices[c], can: legal.some((a) => a.type === 'buy' && a.card === c) })), ...(peek ? [{ key: 'peek', card: peek, price: undefined, note: 'Sneak Preview', can: has('sneak') }] : []), ...takes.map((a) => ({ key: \`\${a.from}/\${a.card}\`, card: a.card, price: b.prices[a.card], note: \`from \${name(a.from)}\`, can: true }))])
    const taken = takes.find((a) => \`\${a.from}/\${a.card}\` === card)
    foot = <div className="grid grid-cols-2 gap-2">{has('sweep') && !card && <button data-move className="btn btn-line !px-2 py-2 text-sm !whitespace-normal leading-tight" disabled={off} onClick={() => act({ type: 'sweep' })}>Sweep all cards, 2 Energy</button>}{card ? <span className="col-span-2 grid">{move(card === 'peek' ? \`Buy \${cardOf(peek!).name}\` : \`Buy \${cardOf(taken?.card ?? card).name} for \${b.prices[taken?.card ?? card]}\`, card === 'peek' ? { type: 'sneak' } : taken ?? { type: 'buy', card })}</span> : <span className={has('sweep') ? 'contents' : 'col-span-2 grid'}>{move(t.t === 'offer' ? 'No, thanks' : 'Done shopping', t.t === 'offer' ? { type: 'pass' } : { type: 'done' })}</span>}</div>
  } else if (t.t === 'load') {
    const most = b.energy[me.id]!
    line = 'How much Energy goes on the Battery Pack?'
    body = <div className="flex items-center justify-center gap-4"><button type="button" data-choice className="btn btn-soft h-14 w-14 text-2xl" disabled={n <= 0} aria-label="One less" onClick={() => setN(n - 1)}>−</button><b className="w-16 text-center text-4xl">{n}</b><button type="button" data-choice className="btn btn-soft h-14 w-14 text-2xl" disabled={n >= most} aria-label="One more" onClick={() => setN(n + 1)}>+</button></div>
    foot = move(n ? \`Put \${n} on it, and the bank adds \${n}\` : 'Leave it empty', { type: 'load', n })
  } else if (t.t === 'mimic') {
    line = 'Body Double: copy which card?'
    body = list(legal.flatMap((a) => (a.type === 'mimic' ? [{ key: a.card, card: a.card, can: true, note: \`of \${name(b.order.find((o) => b.cards[o]!.includes(a.card)) ?? me.id)}\` }] : [])))
    foot = move(card ? \`Copy \${cardOf(card).name}\` : 'Tap a card', card ? { type: 'mimic', card } : null)
  } else {
    line = 'Costume Trunk: turn cards into Energy?'
    body = list(own.map((c) => ({ key: c, card: c, price: cardOf(c).cost, can: legal.some((a) => a.type === 'morph' && a.card === c) })))
    foot = <div className="grid grid-cols-2 gap-2">{move('End my turn', { type: 'done' }, card ? 'btn-line' : 'btn-main')}{move(card ? \`Trade in for \${cardOf(card).cost}\` : 'Trade in a card', card ? { type: 'morph', card } : null, card ? 'btn-main' : 'btn-soft')}</div>
  }
  return (
    <div className="flex flex-1 flex-col gap-2">
      {stats}
      <p className="text-center font-bold leading-tight" role="status">{line}</p>
      {body}
      <div className="mt-auto grid gap-2">{has('patch') && <button data-move className="btn btn-line py-1.5 text-sm" disabled={off} onClick={() => act({ type: 'patch' })}>Quick Bandage: 1 heart for 2 Energy</button>}{foot}</div>
    </div>
  )
}
`;export{e as default};