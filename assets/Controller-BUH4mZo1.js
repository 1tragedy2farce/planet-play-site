var e=`import { useEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { plural } from '../../../shared/game'
import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { armOf, ARMS, isSet, missionText, NEUTRAL, WILD, type Action, type Private, type Public } from './engine'
import { Arm, BRASS, CENTRE, DARK, Rug, RUG, SX, SY, WOOL } from './rug'
import { LANDS, STITCHES, WIDE } from './world'

/** As tall as the phone allows once the text and buttons have their room. */
const tall = () => Math.round(Math.min(430, Math.max(272, window.innerHeight - 330)))
/** The rug, taller than the phone is wide, so it slides sideways. It moves by itself to where the action is. */
function Map({ b, players, live, chosen, look, onPick }: { b: Public; players: ControllerProps['players']; live: readonly number[]; chosen: readonly number[]; look: number | null; onPick: (t: number) => void }) {
  const box = useRef<HTMLDivElement>(null)
  const [H, setH] = useState(tall)
  useEffect(() => { const fit = () => setH(tall()); addEventListener('resize', fit); return () => removeEventListener('resize', fit) }, [])
  const scale = H / RUG.h
  const w = RUG.w * scale
  useEffect(() => { const el = box.current; if (el && look !== null) el.scrollTo({ left: CENTRE[look]![0] * scale - el.clientWidth / 2, behavior: 'smooth' }) }, [look, scale])
  const tap = (e: MouseEvent) => {
    const r = e.currentTarget.getBoundingClientRect()
    const [x, y] = [((e.clientX - r.left) / r.width) * RUG.w, ((e.clientY - r.top) / r.height) * RUG.h]
    const t = STITCHES[Math.floor(y / SY) * WIDE + Math.floor(x / SX)] ?? -1
    if (live.includes(t)) return onPick(t)
    // A near miss counts for the closest place you could have meant.
    const near = live.map((l) => ({ l, d: Math.hypot(CENTRE[l]![0] - x, CENTRE[l]![1] - y) })).sort((p, q) => p.d - q.d)[0]
    if (near && near.d < 90) onPick(near.l)
  }
  return (
    <div ref={box} className="-mx-4 overflow-x-auto overflow-y-hidden" style={{ background: '#23464f', height: H }}>
      <div className="relative" style={{ width: w, height: H }} onClick={tap}>
        <svg viewBox={\`0 0 \${RUG.w} \${RUG.h}\`} className="absolute inset-0 h-full w-full"><Rug b={b} players={players} glow={chosen.length ? chosen : live} dim={live.length > 0} names={26} />{chosen.map((t) => <circle key={t} cx={CENTRE[t]![0]} cy={CENTRE[t]![1] + 14} r="42" fill="none" stroke="#fff" strokeWidth="9" />)}</svg>
        {live.map((t) => <button key={t} type="button" data-choice aria-label={LANDS[t]} aria-pressed={chosen.includes(t)} onClick={(e) => { e.stopPropagation(); onPick(t) }} className="absolute h-8 w-8 rounded-full" style={{ left: CENTRE[t]![0] * scale - 16, top: (CENTRE[t]![1] + 12) * scale - 16 }} />)}
      </div>
    </div>
  )
}
function Amount({ n, min, max, set }: { n: number; min: number; max: number; set: (n: number) => void }) {
  const key = 'grid h-11 place-items-center rounded-lg font-bold disabled:opacity-30'
  return <div className="grid grid-cols-[3rem_1fr_3rem_auto] items-center gap-1.5"><button type="button" data-choice aria-label="One less" className={\`\${key} text-2xl\`} style={{ background: '#ffffff1f' }} disabled={n <= min} onClick={() => set(n - 1)}>−</button><span className="text-center text-xl font-bold" style={{ color: BRASS }} aria-live="polite">{plural(n, 'army', 'armies')}</span><button type="button" data-choice aria-label="One more" className={\`\${key} text-2xl\`} style={{ background: '#ffffff1f' }} disabled={n >= max} onClick={() => set(n + 1)}>+</button><button type="button" data-choice className={\`\${key} px-3 text-sm\`} style={{ background: '#ffffff1f' }} disabled={n >= max} onClick={() => set(max)}>All {max}</button></div>
}
const Card = ({ c, on, dim }: { c: number; on: boolean; dim: boolean }) => <span className="grid h-full justify-items-center gap-0.5 rounded-lg p-1.5 text-center text-[0.7rem] font-bold leading-tight" style={{ background: WOOL, color: DARK, outline: on ? \`4px solid \${BRASS}\` : 'none', opacity: dim ? 0.5 : 1 }}><svg viewBox="-46 -46 92 92" className="h-11 w-11"><Arm arm={armOf(c)} /></svg>{c >= WILD ? 'Wild card' : LANDS[c]}<span className="font-semibold opacity-70">{c >= WILD ? 'any picture' : ARMS[armOf(c) as 0 | 1 | 2]}</span></span>

export function Controller({ board: b, mine, legal, me, players, myTurn, busy, act }: ControllerProps<Public, Private, Action>) {
  const [from, setFrom] = useState<number | null>(null)
  const [to, setTo] = useState<number | null>(null)
  const [n, setN] = useState(1)
  const [picked, setPicked] = useState<number[]>([])
  const [open, setOpen] = useState(false)
  const stamp = \`\${b.phase}-\${b.turn}-\${b.round}-\${b.battle?.n ?? 0}-\${b.battle?.captured ?? ''}\`
  const trades = useMemo(() => legal.flatMap((a) => (a.type === 'trade' ? [a] : [])), [legal])
  const others = legal.some((a) => a.type !== 'trade')
  useEffect(() => {
    // After a battle that is not over yet, keep the same attack ready.
    const again = b.phase === 'attack' && b.battle && !b.battle.captured && from === b.battle.from && to === b.battle.to && b.armies[from]! > 1
    if (!again) { setFrom(null); setTo(null) }
    setN(b.phase === 'occupy' ? b.battle!.attack.length : 1); setPicked([]); setOpen(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stamp])
  const land = (t: number) => LANDS[t]!
  const name = (id: string) => (id === NEUTRAL ? 'the neutral army' : findPlayer(players, id).name)
  const main = 'btn btn-main w-full px-3 py-3 text-base'
  const Head = ({ children }: { children: ReactNode }) => <p className="grid min-h-10 place-items-center text-center text-[0.95rem] font-bold leading-tight" role="status">{children}</p>
  const mission = mine.mission ? missionText(mine.mission, (id) => (id === me.id ? 'yourself' : findPlayer(players, id).name)) : mine.capital !== null ? \`Your Headquarters is \${land(mine.capital)}\` : ''
  const Secret = mission ? <p className="rounded-lg px-3 py-1.5 text-center text-xs font-bold leading-snug" style={{ background: '#ffffff14' }}>{mission}.</p> : null
  const wide = (live: readonly number[], chosen: readonly number[], onPick: (t: number) => void, look = chosen.at(-1) ?? live[Math.floor(live.length / 2)] ?? null) => <Map b={b} players={players} live={live} chosen={chosen} look={look} onPick={onPick} />

  if (!myTurn) {
    const own = LANDS.flatMap((_, t) => (b.owner[t] === me.id ? [t] : []))
    const hit = b.battle && b.owner[b.battle.to] === me.id ? b.battle.to : b.battle?.to
    return <div className="flex flex-1 flex-col gap-2.5"><Head>{b.phase === 'done' ? (b.winner === me.id ? 'The world is yours.' : \`\${name(b.winner!)} has won.\`) : b.out.includes(me.id) ? 'Your last army has fallen.' : b.phase === 'muster' ? 'Your armies are placed. Others are still busy.' : b.phase === 'capital' ? 'Waiting for the other Headquarters.' : \`\${name(b.turn)} is playing.\`}</Head>{wide([], [], () => {}, hit ?? own[0] ?? null)}{b.last && <Waiting>{b.last.text}</Waiting>}<div className="mt-auto grid gap-2">{Secret}<p className="text-center text-sm font-bold text-(--soft)">{plural(own.length, 'territory', 'territories')}, {plural(b.troops[me.id] ?? 0, 'army', 'armies')}, {plural(mine.cards.length, 'card')}</p></div></div>
  }
  if (open || (trades.length > 0 && !others)) {
    const fits = trades.filter((a) => a.cards.length === picked.length && a.cards.every((c) => picked.includes(c)))
    const toggle = (c: number) => setPicked(picked.includes(c) ? picked.filter((x) => x !== c) : picked.length < 3 ? [...picked, c] : picked)
    return (
      <div className="flex flex-1 flex-col gap-3">
        <Head>{!others ? 'You hold too many cards. Trade a set.' : trades.length ? 'Pick three cards to trade' : 'You cannot trade a set now'}</Head>
        <div className="grid grid-cols-3 gap-2">{mine.cards.map((c) => { const use = trades.some((a) => a.cards.includes(c) && picked.every((p) => a.cards.includes(p))); return <button key={c} type="button" data-choice aria-pressed={picked.includes(c)} disabled={!use && !picked.includes(c)} onClick={() => toggle(c)}><Card c={c} on={picked.includes(c)} dim={!use && !picked.includes(c)} /></button> })}</div>
        {!mine.cards.length && <Waiting>You have no cards yet. Capture a territory to earn one.</Waiting>}
        <p className="text-center text-xs leading-snug text-(--soft)">Three alike, three different, or any two and a wild card. The next set is worth {b.nextSet}.</p>
        <div className="mt-auto grid gap-2">{fits.map((a) => <button key={a.bonus} data-move className={main} disabled={busy} onClick={() => act(a)}>Trade for {b.nextSet}{a.bonus >= 0 ? \`, +2 on \${land(a.bonus)}\` : ' armies'}</button>)}{!fits.length && <button className={main} disabled>{picked.length === 3 && !isSet(picked) ? 'Not a set' : 'Pick three cards'}</button>}{others && <button type="button" data-choice className="btn btn-soft py-2.5" onClick={() => { setOpen(false); setPicked([]) }}>Back to the map</button>}</div>
      </div>
    )
  }
  const Cards = b.phase === 'deploy' && mine.cards.length > 0 && <button type="button" data-choice className={trades.length ? 'btn btn-main px-4 py-2.5' : 'btn btn-soft px-4 py-2.5'} onClick={() => setOpen(true)}>Cards ({mine.cards.length})</button>

  if (b.phase === 'claim' || b.phase === 'place' || b.phase === 'capital' || b.phase === 'deploy' || b.phase === 'muster') {
    const live = [...new Set(legal.flatMap((a) => ('at' in a ? [a.at] : [])))]
    const pool = b.pool[me.id] ?? 0
    const many = (b.phase === 'deploy' || b.phase === 'muster') && from !== null
    const amount = Math.min(n, pool)
    const foreign = b.phase === 'place' && b.neutral && b.step === 0
    const head = b.phase === 'claim' ? 'Claim a free territory' : b.phase === 'capital' ? 'Choose your secret Headquarters' : foreign ? 'Place a neutral army' : \`\${plural(pool, 'army', 'armies')} to place\`
    return (
      <div className="flex flex-1 flex-col gap-2.5">
        <Head>{from === null ? head : \`\${land(from)}\${b.armies[from] ? \`, \${plural(b.armies[from]!, 'army', 'armies')}\` : ''}\`}</Head>
        {wide(live, from === null ? [] : [from], setFrom)}
        <div className="mt-auto grid gap-2">{many && pool > 1 && <Amount n={amount} min={1} max={pool} set={setN} />}{!many && Secret}
          <div className={Cards ? 'grid grid-cols-[auto_1fr] gap-2' : ''}>{Cards}<button data-move className={main} disabled={busy || from === null} onClick={() => { const at = from!; act(b.phase === 'claim' ? { type: 'claim', at } : b.phase === 'capital' ? { type: 'capital', at } : { type: 'deploy', at, n: many ? amount : 1 }); setN(1); if (b.phase !== 'deploy' && b.phase !== 'muster') setFrom(null) }}>{from === null ? 'Tap a territory' : b.phase === 'claim' ? 'Claim it' : b.phase === 'capital' ? 'This is my Headquarters' : many ? \`Place \${plural(amount, 'army', 'armies')}\` : 'Place an army'}</button></div></div>
      </div>
    )
  }
  if (b.phase === 'defend' && b.pending) return (
    <div className="flex flex-1 flex-col gap-3"><Head>{name(b.turn)} attacks {land(b.pending.to)} with {plural(b.pending.dice, 'die', 'dice')}</Head>{wide([], [b.pending.to], () => {})}<p className="text-center text-sm text-(--soft)">You have {plural(b.armies[b.pending.to]!, 'army', 'armies')} there. Ties go to you.</p><div className="mt-auto grid grid-cols-2 gap-2">{legal.map((a) => a.type === 'defend' && <button key={a.dice} data-move className={main} disabled={busy} onClick={() => act(a)}>Throw {plural(a.dice, 'die', 'dice')}</button>)}</div></div>
  )
  if (b.phase === 'occupy' && b.battle) {
    const [min, max] = [b.battle.attack.length, b.armies[b.battle.from]! - 1]
    const amount = Math.max(min, Math.min(n, max))
    return <div className="flex flex-1 flex-col gap-2.5"><Head>You took {land(b.battle.to)}. How many move in?</Head>{wide([], [b.battle.to], () => {})}<div className="mt-auto grid gap-2"><Amount n={amount} min={min} max={max} set={setN} /><button data-move className={main} disabled={busy} onClick={() => act({ type: 'occupy', n: amount })}>Move {plural(amount, 'army', 'armies')} in</button></div></div>
  }
  const fortify = b.phase === 'fortify'
  const links = legal.flatMap((a) => (a.type === 'attack' || a.type === 'fortify' ? [{ from: a.from, to: a.to }] : []))
  const starts = [...new Set(links.map((l) => l.from))]
  const ends = from === null ? [] : [...new Set(links.filter((l) => l.from === from).map((l) => l.to))]
  const dice = legal.flatMap((a) => (a.type === 'attack' && a.from === from && a.to === to ? [a.dice] : []))
  const blitz = legal.find((a) => a.type === 'blitz' && a.from === from && a.to === to)
  const pick = (t: number) => { if (from !== null && ends.includes(t)) { setTo(t); setN(1) } else { setFrom(t); setTo(null) } }
  const most = from === null ? 1 : Math.max(1, b.armies[from]! - 1)
  const f = b.battle
  const result = !fortify && f && f.from === from && f.to === to ? \`You lost \${f.lost[0]}, they lost \${f.lost[1]}. \` : ''
  return (
    <div className="flex flex-1 flex-col gap-2">
      <Head>{from === null ? (fortify ? (starts.length ? 'Move armies to end your turn, or stay' : 'Nothing to move') : starts.length ? 'Attack from which territory?' : 'You cannot attack any more') : to === null ? \`\${land(from)}: \${fortify ? 'move to' : 'attack'} which one?\` : <span>{result}{land(from)} ({b.armies[from]}) to {land(to)} ({b.armies[to]})</span>}</Head>
      {wide(from === null ? starts : [...new Set([...ends, from])], [from, to].filter((x) => x !== null), (t) => (t === from ? (setFrom(null), setTo(null)) : pick(t)), to ?? from ?? starts[0] ?? null)}
      <div className="mt-auto grid gap-2">
        {to !== null && !fortify && dice.length > 0 && <><div className="grid gap-1.5" style={{ gridTemplateColumns: \`repeat(\${dice.length}, 1fr)\` }}>{dice.map((d) => <button key={d} data-move className="btn btn-main px-1 py-2.5 text-sm" disabled={busy} onClick={() => act({ type: 'attack', from: from!, to, dice: d })}>{plural(d, 'die', 'dice')}</button>)}</div>{blitz && <button data-move className="btn btn-soft py-2.5 text-sm" disabled={busy} onClick={() => act(blitz)}>Keep attacking with 3 dice</button>}</>}
        {to !== null && fortify && <><Amount n={Math.min(n, most)} min={1} max={most} set={setN} /><button data-move className={main} disabled={busy} onClick={() => act({ type: 'fortify', from: from!, to, n: Math.min(n, most) })}>Move {plural(Math.min(n, most), 'army', 'armies')}</button></>}
        {to === null && Secret}
        {from === null ? <button data-move className={main} disabled={busy} onClick={() => act({ type: fortify ? 'end' : 'halt' })}>{fortify ? 'End turn' : 'Stop attacking'}</button> : <button type="button" data-choice className="btn btn-soft py-2.5 text-sm" onClick={() => { setFrom(null); setTo(null) }}>{fortify ? 'Do not move these' : 'Choose another, or stop'}</button>}
      </div>
    </div>
  )
}
`;export{e as default};