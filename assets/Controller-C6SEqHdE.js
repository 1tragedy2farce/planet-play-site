var e=`import type { ReactNode } from 'react'
import { findPlayer, type ControllerProps } from '../../views'
import type { LandlordAction, LandlordPrivate, LandlordPublic } from './engine'
import { INK, TINT } from './skin'
import { price, rent, SPACES, spaceName } from './spaces'

const Ticket = ({ tint, title, children }: { tint: string; title: string; children: ReactNode }) => (
  <div className="pop mx-auto w-full max-w-[19rem] rounded-md p-1.5 text-center shadow-xl" style={{ background: tint, color: INK }}><div className="border-2 px-3 py-3" style={{ borderColor: INK }}><h2 className="font-display font-semibold text-3xl leading-tight">{title}</h2><p className="mt-1 text-lg font-bold leading-snug">{children}</p></div></div>
)

/** Your purse and deeds, the ticket or space in question, and whatever you may do about it. */
export function Controller({ board: b, mine, legal, me, players, myTurn, busy, act }: ControllerProps<LandlordPublic, LandlordPrivate, LandlordAction>) {
  const h = b.players[me.id]!
  const can = (type: LandlordAction['type']) => myTurn && legal.some((a) => a.type === type)
  const button = (type: LandlordAction['type'], label: string, look = 'btn-soft', always = false) => (can(type) || (always && myTurn)) && <button data-move key={type} className={\`btn \${look} w-full py-3.5 text-lg !whitespace-normal\`} disabled={!can(type) || busy} onClick={() => act({ type } as LandlordAction)}>{label}</button>
  const lots = Object.keys(b.deeds).map(Number).filter((n) => b.deeds[n] === me.id).sort((x, y) => x - y)
  const charters = Object.keys(b.charters).filter((c) => b.charters[c] === me.id)
  const here = SPACES[h.at]!
  const waiting = findPlayer(players, b.turn).name

  const scene = !myTurn ? <p className="px-2 text-center text-lg text-(--soft)">{b.phase === 'tickets' ? \`\${waiting} is choosing whether to buy a lot.\` : b.note}</p>
    : b.phase === 'tickets' ? <Ticket tint={TINT.lot} title={\`Lot \${mine.ticket}\`}>For sale at \${price(mine.ticket!)}. Earns \${rent(mine.ticket!)} rent.</Ticket>
    : b.phase === 'buy' && here.kind === 'lot' ? <Ticket tint={TINT.lot} title={\`Lot \${here.lot}\`}>Buy it for \${price(here.lot)}, or pay \${rent(here.lot)} rent.</Ticket>
    : b.phase === 'luxury' ? <Ticket tint={TINT.luxury} title="Luxury">Costs $50 and counts $60 at the end. Without it you miss a turn.</Ticket>
    : b.phase === 'debt' ? <Ticket tint={TINT.trespass} title="You are short">You owe \${b.owed?.amount} {b.owed?.why}. Borrow from the Bank to pay it.</Ticket>
    : b.phase === 'pass' ? <Ticket tint={TINT.railroad} title="Railroad pass">You threw a double. Jump to the next railroad on your way?</Ticket>
    : b.phase === 'direction' ? <Ticket tint={TINT.start} title="Which way?">Your rounds are done, so you may go either way.</Ticket>
    : h.place === 'jail' ? <Ticket tint={TINT.trespass} title="In jail">Throw a double, or pay the $50 fine first.</Ticket>
    : h.place === 'poorhouse' ? <Ticket tint={TINT.railroad} title="In the Poorhouse">Throw {20 - h.progress} more in total to finish the round.</Ticket>
    : <p className="text-center text-lg text-(--soft)">You are on {spaceName(h.at)}.</p>

  return (
    <div className="flex flex-1 flex-col gap-3">
      <section className="panel p-3" aria-label="What you own">
        <div className="flex items-end justify-between"><div><p className="text-sm text-haze">Cash</p><p className="font-display font-semibold text-4xl leading-none">\${h.cash}</p></div><div className="text-right"><p className="text-sm text-haze">Wealth \${h.worth}</p><p className="font-bold">{h.circuits >= b.config.circuits ? 'Finished' : \`Round \${h.circuits + 1} of \${b.config.circuits}\`}</p></div></div>
        <div className="no-bar mt-2 flex gap-1.5 overflow-x-auto">
          {lots.map((n) => <span key={n} className="shrink-0 rounded px-2 py-1 text-sm font-bold" style={{ background: TINT.lot, color: INK, opacity: b.mortgaged.includes(n) ? 0.6 : 1 }}>Lot {n}{b.mortgaged.includes(n) ? ', mortgaged' : ''}</span>)}
          {charters.map((c) => <span key={c} className="shrink-0 rounded px-2 py-1 text-sm font-bold" style={{ background: TINT.franchise, color: INK }}>{c}</span>)}
          {h.luxuries > 0 && <span className="shrink-0 rounded px-2 py-1 text-sm font-bold" style={{ background: TINT.luxury, color: INK }}>{h.luxuries} {h.luxuries === 1 ? 'luxury' : 'luxuries'}</span>}
          {!lots.length && !charters.length && !h.luxuries && <span className="text-haze">No lots yet</span>}
        </div>
      </section>
      <div className="my-auto" role="status" key={\`\${b.turn}-\${b.phase}-\${mine.ticket}\`}>{scene}</div>
      <div className="grid gap-2.5">
        {button('roll', h.place === 'jail' ? 'Try for a double' : 'Throw the dice', 'btn-main')}
        {button('buy', b.phase === 'tickets' ? \`Buy for $\${price(mine.ticket ?? 0)}\` : b.phase === 'luxury' ? 'Buy for $50' : here.kind === 'lot' ? \`Buy for $\${price(here.lot)}\` : 'Buy', 'btn-main', ['tickets', 'buy', 'luxury'].includes(b.phase))}
        {button('ride', 'Jump to the next railroad', 'btn-main')}{button('forward', 'Go forward', 'btn-main')}
        {button('decline', b.phase === 'tickets' ? 'Put the ticket back' : b.phase === 'luxury' ? 'Go without and miss a turn' : here.kind === 'lot' ? \`Pay $\${rent(here.lot)} rent\` : 'No thanks')}
        {button('walk', 'Move as normal')}{button('back', 'Go back')}
        {button('fine', 'Pay the $50 fine')}
        <div className="flex gap-2.5 empty:hidden">{button('borrow', 'Borrow $100', b.phase === 'debt' ? 'btn-main' : 'btn-line')}{button('repay', 'Repay $100', 'btn-line')}</div>
      </div>
    </div>
  )
}
`;export{e as default};