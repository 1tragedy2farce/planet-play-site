var e=`import { useEffect, useState } from 'react'
import { colourOf } from '../../shared/protocol'
import { Icon } from '../../ui/icons'
import { findPlayer, type ControllerProps } from '../views'
import { CardBack, CardFace } from './Card'
import { cardName, type TwinAction, type TwinPrivate, type TwinPublic } from './engine'

/** The same table as the TV, card for card, with your collection and your secret telescope underneath. */
export function TwinController({ board: b, mine, legal, me, players, myTurn, busy, act, theme }: ControllerProps<TwinPublic, TwinPrivate, TwinAction>) {
  const [scope, setScope] = useState(false)
  useEffect(() => setScope(false), [myTurn, mine.peeksLeft])
  const flips = new Set(legal.filter((a) => a.type === 'flip').map((a) => a.card))
  const canPeek = legal.some((a) => a.type === 'peek')
  const own = [...new Set(b.cards.filter((c) => c.owner === me.id).map((c) => c.symbol!))]
  const need = b.config.matchSize - b.cards.filter((c) => c.up).length
  return (
    <div className="flex flex-1 flex-col gap-3">
      <div className={\`mx-auto grid w-full max-w-[28rem] gap-1.5 rounded-2xl p-1.5 transition-colors \${scope ? 'bg-cyan/30' : ''}\`} style={{ gridTemplateColumns: \`repeat(\${b.columns}, 1fr)\` }} role="group" aria-label="Cards on the table">
        {b.cards.map((c, i) => {
          const peeked = mine.peek?.card === i
          const owner = c.owner && findPlayer(players, c.owner)
          return (
            <button
              key={i} data-move disabled={!flips.has(i) || busy} onClick={() => act(scope ? { type: 'peek', card: i } : { type: 'flip', card: i })} className="relative transition-transform active:scale-95" style={{ aspectRatio: '100 / 124', opacity: owner && !c.up ? 0.3 : 1 }}
              aria-label={\`\${cardName(i, b.columns)}\${c.symbol === null ? (scope ? ', look in secret' : ', turn over') : ''}\`}
            >
              {c.symbol !== null ? <CardFace symbol={c.symbol} /> : peeked ? <CardFace symbol={mine.peek!.symbol} /> : <CardBack theme={theme} />}
              {c.symbol === null && !peeked && <span className="absolute inset-x-0 bottom-[7%] text-center text-[0.72rem] font-extrabold">{cardName(i, b.columns)}</span>}
              {peeked && <span className="absolute -right-1 -top-1 grid h-6 w-6 place-items-center rounded-full bg-cyan text-space"><Icon name="eye" className="h-4 w-4" /></span>}
              {owner && <span className="absolute inset-0 rounded-xl" style={{ boxShadow: \`inset 0 0 0 3px \${colourOf(owner.colour).hex}\` }} />}
            </button>
          )
        })}
      </div>
      <div className="mt-auto grid gap-3">
        <p className="text-center text-lg font-bold">
          {mine.peek ? \`Only you can see \${cardName(mine.peek.card, b.columns)}. Now turn over a card.\` : scope ? 'Tap a card to look at it in secret.' : myTurn ? (need === b.config.matchSize ? 'Tap a card to turn it over.' : \`Find its \${b.config.matchSize === 2 ? 'twin' : \`match, \${need} to go\`}.\`) : b.phase === 'reveal' ? 'Remember these!' : 'Watch closely and remember.'}
        </p>
        {b.config.peeks > 0 && (
          <button data-choice className={\`btn w-full \${scope ? 'btn-line' : 'btn-soft'}\`} disabled={!canPeek || busy} aria-pressed={scope} onClick={() => setScope(!scope)}>
            <Icon name="eye" />{scope ? 'Put the telescope away' : \`Use telescope (\${mine.peeksLeft} left)\`}
          </button>
        )}
        <section className="panel flex min-h-[4.6rem] items-center gap-3 p-3">
          <div className="shrink-0 text-center"><div className="font-display text-2xl font-extrabold leading-none">{b.scores[me.id] ?? 0}</div><div className="mt-1 text-sm font-semibold text-haze">found</div></div>
          <div className="flex gap-1.5 overflow-x-auto no-bar">{own.length ? own.map((s) => <span key={s} className="h-[3.4rem] w-[2.750rem] shrink-0"><CardFace symbol={s} /></span>) : <span className="text-haze">Matches you find are kept here.</span>}</div>
        </section>
      </div>
    </div>
  )
}
`;export{e as default};