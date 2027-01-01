var e=`import { useEffect, useState } from 'react'
import { Icon } from '../../../ui/icons'
import { findPlayer, type ControllerProps } from '../../views'
import { Die } from './Die'
import { bidText, matches, raises, type LiarsAction, type LiarsPrivate, type LiarsPublic } from './engine'

/** Your cup, the bid to beat, and the two things you can say. */
export function Controller({ board: b, mine, legal, me, players, myTurn, busy, act }: ControllerProps<LiarsPublic, LiarsPrivate, LiarsAction>) {
  const [hidden, setHidden] = useState(false)
  const [count, setCount] = useState(1)
  const [face, setFace] = useState(2)
  const top = b.bid
  // Each time the bid changes, start from the smallest raise.
  useEffect(() => {
    if (!top) { setCount(1); setFace(2); return }
    const next = top.face < 6 ? { c: top.count, f: top.face + 1 } : { c: top.count + 1, f: top.face }
    setCount(Math.min(next.c, b.totalDice)); setFace(next.f)
  }, [top?.count, top?.face, b.round])
  const on = myTurn && !busy
  const good = raises(top, count, face) && count <= b.totalDice
  const can = (type: string) => on && legal.some((a) => a.type === type)
  const out = !b.diceLeft[me.id]
  const show = b.showdown
  const least = top?.count ?? 1
  const name = (id: string) => (id === me.id ? 'You' : findPlayer(players, id).name)
  return (
    <div className="flex flex-1 flex-col gap-3">
      <section className="panel px-3.5 py-2.5" aria-label="Your dice">
        <div className="mb-1 flex items-center justify-between"><h2 className="font-display font-semibold text-xl">Your dice</h2>
          {!out && <button className="btn btn-ghost !px-2 !py-1" onClick={() => setHidden(!hidden)} aria-pressed={hidden}><Icon name="eye" />{hidden ? 'Show' : 'Hide'}</button>}</div>
        {out ? <p className="py-3 text-center text-(--soft)">You are out of dice. Watch who gets caught next.</p>
          : <div className="flex min-h-14 justify-center gap-1.5">{hidden ? <p className="self-center text-haze">Hidden from nosy neighbours.</p> : mine.dice.map((d, i) => <Die key={\`\${b.round}-\${i}\`} face={d} lit={!!show && matches(d, show.bid.face, b.config.wildOnes)} className="w-[15%] max-w-16" />)}</div>}
      </section>

      <div className="well p-2.5 text-center" role="status">
        {show ? <><p className="font-display font-semibold text-2xl">{show.found} found, {bidText(show.bid)} bid</p><p className="mt-0.5 text-(--soft)">{show.change ? \`\${name(show.changedId)} \${name(show.changedId) === 'You' ? (show.change < 0 ? 'lose' : 'win back') : show.change < 0 ? 'loses' : 'wins back'} a die.\` : 'Exactly right.'}</p></>
          : top ? <><p className="text-haze">{name(top.playerId)} bid</p><p className="font-display font-semibold text-3xl leading-tight">{bidText(top)}</p></>
            : <><p className="font-display font-semibold text-2xl">No bid yet</p><p className="mt-0.5 text-(--soft)">{myTurn ? 'You open the bidding.' : \`\${name(b.turn)} opens the bidding.\`}</p></>}
      </div>

      {!out && !show && (
        <div className="mt-auto grid gap-2.5">
          <div className="flex items-center justify-between gap-3">
            <button className="btn btn-soft !px-0 h-12 w-20 text-2xl" disabled={!on || count <= least} onClick={() => setCount(count - 1)} aria-label="Fewer dice"><Icon name="minus" /></button>
            <p className="text-center leading-none"><span className="text-5xl font-extrabold">{count}</span><span className="mt-1 block text-sm text-haze">of {b.totalDice} dice</span></p>
            <button className="btn btn-soft !px-0 h-12 w-20 text-2xl" disabled={!on || count >= b.totalDice} onClick={() => setCount(count + 1)} aria-label="More dice"><Icon name="plus" /></button>
          </div>
          <div className="grid grid-cols-6 gap-1.5" role="radiogroup" aria-label="Face">
            {[1, 2, 3, 4, 5, 6].map((f) => <button key={f} role="radio" aria-checked={face === f} aria-label={\`Face \${f}\`} disabled={!on} onClick={() => setFace(f)} className="rounded-xl p-0.5 disabled:opacity-50" style={{ background: face === f ? 'var(--color-gold)' : 'transparent' }}><Die face={f} className="w-full" /></button>)}
          </div>
          <button data-move className="btn btn-main w-full py-3.5 text-xl" disabled={!on || !good} onClick={() => act({ type: 'bid', count, face })}>{!on || good ? \`Bid \${bidText({ count, face })}\` : \`Must beat \${bidText(top!)}\`}</button>
          <div className="flex gap-2.5">
            <button data-move className="btn btn-danger flex-1 py-3 text-lg" disabled={!can('liar')} onClick={() => act({ type: 'liar' })}>Call liar</button>
            {b.config.spotOn && <button data-move className="btn btn-soft flex-1 py-3 text-lg" disabled={!can('spot-on')} onClick={() => act({ type: 'spot-on' })}>Call spot on</button>}
          </div>
        </div>
      )}
    </div>
  )
}
`;export{e as default};