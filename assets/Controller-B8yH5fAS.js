var e=`import { useMemo, useState, type ReactNode } from 'react'
import { useSeconds, Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { LETTERS } from './Board'
import { away, CARDS, goal, type Action, type Card, type Private, type Public } from './engine'
import { ROUTES, SPOTS, WAYS } from './island'
import { CardFace, CREAM, Gem, NIGHT, SUN } from './pieces'

type Props = ControllerProps<Public, Private, Action>
type Go = Extract<Action, { type: 'go' }>
type Play = Extract<Action, { type: 'card' }>

export function Controller(p: Props) { const b = p.board; return <Turn key={\`\${b.turns}-\${b.phase}-\${b.inside}-\${b.chance?.n ?? ''}-\${b.roll?.value ?? ''}-\${p.mine.hand.join()}\`} {...p} /> }

const TRAILS = WAYS.flatMap((w, i) => w.filter((j) => i < j).map((j) => \`M\${SPOTS[i]!.x} \${SPOTS[i]!.y}L\${SPOTS[j]!.x} \${SPOTS[j]!.y}\`)).join('')
/** A small map: where you are, where you could go, and the jewel. */
function Map({ b, me, marks, chosen, line }: { b: Public; me: string; marks: { at: number; letter: string }[]; chosen: number; line?: readonly number[] }) {
  const at = SPOTS[b.at[me]!]!, gem = b.jewel.spot ?? b.at[b.jewel.by ?? me]!
  return (
    <svg viewBox="0 0 1400 1000" className="mx-auto max-h-[27dvh] min-h-0 w-full rounded-xl bg-[#1F7C84]" aria-hidden>
      <path d={TRAILS} stroke="#F3D9A0" strokeWidth="34" strokeLinecap="round" opacity=".85" />
      {line && <polyline points={line.map((i) => \`\${SPOTS[i]!.x},\${SPOTS[i]!.y}\`).join(' ')} fill="none" stroke="#FF5A26" strokeWidth="26" strokeLinecap="round" strokeLinejoin="round" />}
      <g transform={\`translate(\${SPOTS[gem]!.x} \${SPOTS[gem]!.y - 30})\`}><Gem r={44} /></g>
      {marks.map((m, i) => <g key={i} transform={\`translate(\${SPOTS[m.at]!.x} \${SPOTS[m.at]!.y})\`}><circle r="52" fill={i === chosen ? SUN : NIGHT} stroke={i === chosen ? NIGHT : SUN} strokeWidth="9" /><text y="23" textAnchor="middle" fontSize="64" fontWeight="800" fill={i === chosen ? NIGHT : SUN}>{m.letter}</text></g>)}
      <circle cx={at.x} cy={at.y} r="34" fill={CREAM} stroke="#D8331A" strokeWidth="18" />
    </svg>
  )
}

function Turn({ board: b, mine, legal, me, players, busy, act }: Props) {
  const name = (id: string) => (id === me.id ? 'you' : findPlayer(players, id).name)
  const gos = legal.filter((x): x is Go => x.type === 'go'), rolls = legal.flatMap((x) => (x.type === 'ball' ? [x.route] : [])), plays = legal.filter((x): x is Play => x.type === 'card')
  const target = goal(b, me.id)
  // The way that leads nearest to the jewel, or to the Dock, is chosen to begin with.
  const near = useMemo(() => { const far = gos.map((g) => away(g.to, target)); return Math.max(0, far.indexOf(Math.min(...far))) }, [gos.length, target]) // eslint-disable-line react-hooks/exhaustive-deps
  const [way, setWay] = useState(near), [route, setRoute] = useState(Math.max(0, rolls.findIndex((r) => !ROUTES[r]!.spots.includes(b.at[me.id]!)))), [card, setCard] = useState<number | null>(null)
  const c = b.chance, left = useSeconds(c?.left ?? 0, \`\${b.turns}-\${c?.n}\`)
  const has = (t: Action['type']) => legal.some((x) => x.type === t)
  const play = card === null ? null : plays.filter((p) => p.card === mine.hand[card])
  const here = SPOTS[b.at[me.id]!]!
  const line = (text: ReactNode) => <p className="flex min-h-9 items-center justify-center text-center text-[16px] font-bold leading-tight" role="status">{text}</p>
  const big = (text: string, a: Action) => <button data-move className="btn btn-main w-full py-3 text-lg" disabled={busy} onClick={() => act(a)}>{text}</button>
  const inWay = (r: number) => b.order.filter((id) => ROUTES[r]!.spots.includes(b.at[id]!)).map(name)
  const reading = card !== null ? CARDS[mine.hand[card]!] : null
  const passing = (g: Go) => { const spots = b.paths[gos.indexOf(g)]?.spots ?? [], out: string[] = []; const s = SPOTS[g.to]!
    if (s.kind === 'summit' && b.asleep) out.push('Take the jewel!'); else if (s.kind === 'dock') out.push('You win!')
    else if (b.jewel.spot !== null && spots.includes(b.jewel.spot)) out.push('Pick up the jewel!')
    if (b.jewel.by && b.jewel.by !== me.id && spots.includes(b.at[b.jewel.by]!)) out.push(\`Steal the jewel from \${name(b.jewel.by)}!\`)
    if (s.dark) out.push('Draw a card'); if (s.kind === 'cave') out.push('Roll for the next cave')
    return out.length ? out.join(' · ') : \`\${away(g.to, target)} spaces from \${b.jewel.by === me.id ? 'the Dock' : 'the jewel'}\` }

  let head: ReactNode, body: ReactNode = null, main: ReactNode = null
  if (b.phase === 'done') head = 'The boat has left. Look at the TV.'
  else if (c) {
    const mineToo = has('let')
    head = c.kind === 'ball' ? \`\${name(c.by) === 'you' ? 'You roll' : \`\${name(c.by)} rolls\`} a Fireball down \${ROUTES[c.route!]!.name}\` : c.kind === 'steal' ? (c.target === me.id ? \`\${name(c.by)} grabs your jewel!\` : \`\${name(c.by)} reaches for the jewel\`) : \`\${name(c.from) === 'you' ? 'You play' : \`\${name(c.from)} plays\`} \${CARDS[c.card!].name}\${c.target ? \` on \${name(c.target)}\` : ''}\`
    body = <>{c.card && <p className="text-center text-sm text-(--soft)">{c.cancels % 2 ? 'Cancelled, unless somebody cancels the Cancel.' : CARDS[c.card].text}</p>}{b.config.react > 0 && <div className="h-2 overflow-hidden rounded-full bg-black/40" aria-hidden><div className="h-full bg-(--color-gold)" style={{ width: \`\${Math.min(100, (left / b.config.react) * 100)}%\` }} /></div>}{!mineToo && <Waiting>Waiting for the others.</Waiting>}</>
    if (mineToo) main = big(c.kind === 'ball' ? 'Brace yourself' : c.kind === 'steal' ? 'Let the jewel go' : 'Let it happen', { type: 'let' })
  } else if (gos.length) {
    const g = gos[way] ?? gos[0]!
    head = \`You have \${b.roll!.value}. Where to?\`
    body = <><Map b={b} me={me.id} marks={gos.map((x, i) => ({ at: x.to, letter: LETTERS[i]! }))} chosen={way} line={b.paths[way]?.spots} />
      {gos.length > 1 && <div className="flex flex-wrap justify-center gap-1.5">{gos.map((x, i) => <button key={i} type="button" data-choice aria-pressed={i === way} aria-label={\`Way \${LETTERS[i]}: \${SPOTS[x.to]!.trail}\`} onClick={() => setWay(i)} className={\`h-11 min-w-11 rounded-xl border-2 text-lg font-bold \${i === way ? 'border-(--color-gold) bg-(--color-gold) text-[#2B1206]' : 'border-transparent bg-(--row)'}\`}>{LETTERS[i]}</button>)}</div>}
      <p className="text-center leading-tight"><b className="block">{SPOTS[g.to]!.trail}</b><span className="text-sm text-(--color-gold)">{passing(g)}</span></p></>
    main = big(gos.length > 1 ? \`Go to \${LETTERS[way]}\` : 'Go', g)
  } else if (rolls.length) {
    head = b.ball?.why === 'jewel' ? 'The volcano wakes. Roll a Fireball!' : 'Roll a Fireball!'
    const r = rolls[route] ?? rolls[0]!
    body = <><Map b={b} me={me.id} marks={b.order.filter((id) => id !== me.id).map((id) => ({ at: b.at[id]!, letter: findPlayer(players, id).name[0]!.toUpperCase() }))} chosen={-1} line={ROUTES[r]!.spots} /><div className="grid max-h-[24dvh] gap-1.5 overflow-y-auto">{rolls.map((x, i) => <button key={x} type="button" data-choice aria-pressed={x === r} onClick={() => setRoute(i)} className={\`rounded-xl border-2 px-3 py-2 text-left text-sm leading-tight \${x === r ? 'border-(--color-gold) bg-(--row)' : 'border-transparent bg-(--row) opacity-85'}\`}><b>{ROUTES[x]!.name}</b> <span className="text-(--color-gold)">at {inWay(x).join(' and ')}</span></button>)}</div></>
    main = big('Roll it!', { type: 'ball', route: r })
  } else if (has('harmless')) { head = 'You rolled a 1, a Fireball!'; body = <Waiting>Nobody is in the way of any of them.</Waiting>; main = big('Roll it into the sea', { type: 'harmless' }) }
  else if (has('enter')) { head = \`You rolled \${b.roll!.die}.\`; body = <Waiting>{b.order.some((id) => SPOTS[b.at[id]!]!.cave === b.roll!.die) ? 'Somebody is in that cave. You stay where you are.' : 'The tunnel leads there.'}</Waiting>; main = big(\`On to Cave \${b.roll!.die}\`, { type: 'enter' }) }
  else if (has('stay')) { head = 'There is no way to go.'; main = big('Stay here', { type: 'stay' }) }
  else if (has('roll') || has('cave')) {
    head = here.kind === 'pit' ? 'You are on your feet again' : b.turn === me.id && b.last.id === me.id && b.inside ? 'You are in a cave' : 'Your turn to roll'
    main = <>{has('roll') && big(here.kind === 'cave' ? 'Roll to come out' : 'Roll the die', { type: 'roll' })}{has('cave') && (has('roll') ? <button data-move className="btn btn-soft w-full py-2.5" disabled={busy} onClick={() => act({ type: 'cave' })}>Roll for another cave</button> : big('Roll for the next cave', { type: 'cave' }))}</>
  } else { head = b.active.includes(me.id) ? '' : \`\${name(b.active[0] ?? b.turn)} is on\`; body = b.down[me.id] ? <Waiting>You lie in the smolder pit. Your next turn is for getting up.</Waiting> : null }

  return (
    <div className="flex flex-1 flex-col gap-2">
      {line(head)}{/* A small phone has no room for the map and the text of a card. */}{reading && (gos.length || rolls.length) ? null : body}
      {!c && !gos.length && !rolls.length && <p className="text-center text-sm text-(--soft)">You are at <b>{here.trail}</b>.{b.jewel.by === me.id ? <b className="text-(--color-gold)"> You have the jewel! Get to the Dock.</b> : b.jewel.by ? \` \${name(b.jewel.by)} has the jewel.\` : ''}</p>}
      <div className="mt-auto grid gap-2">
        {reading && <div className="rounded-xl bg-(--row) px-3 py-2 text-center"><p className="text-sm leading-tight"><b className="text-(--color-gold)">{reading.name}</b> {reading.text}</p>
          {play!.length > 0 ? <div className="mt-2 flex flex-wrap gap-1.5">{play!.map((a) => <button key={a.target ?? ''} data-move className="btn btn-soft min-w-0 flex-1 px-2 py-2 text-sm" disabled={busy} onClick={() => act(a)}>{a.target ? \`From \${name(a.target)}\` : 'Play it'}</button>)}</div> : <p className="mt-1 text-xs text-(--soft)">Not at this moment.</p>}</div>}
        {mine.hand.length > 0 ? <div className="grid grid-cols-4 gap-1.5" aria-label="Your cards">{mine.hand.map((k: Card, i) => { const can = plays.some((p) => p.card === k); return <button key={i} type="button" data-choice={can || undefined} aria-label={CARDS[k].name} aria-pressed={card === i} onClick={() => setCard(card === i ? null : i)} className={\`rounded-lg border-2 \${card === i ? 'border-(--color-gold)' : 'border-transparent'} \${can ? '' : 'opacity-50'}\`}><svg viewBox="-39 -53 78 106" className="mx-auto max-h-[14dvh] w-full"><CardFace card={k} /></svg></button> })}</div> : <p className="text-center text-sm text-(--soft)">No cards in your hand.</p>}
        {has('charm') && <button data-move className="btn btn-line w-full py-2 text-sm" disabled={busy} onClick={() => act({ type: 'charm' })}>Trade the Magic Charm for cards</button>}
        {main}
      </div>
    </div>
  )
}
`;export{e as default};