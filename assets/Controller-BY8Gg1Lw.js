var e=`import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { CHUTES, GOAL, LADDERS, type Action, type Public } from './engine'
import { Deed, Spinner } from './pieces'

/** One big spinner and one big button, for the smallest players. */
export function Controller({ board: b, me, players, myTurn, busy, act }: ControllerProps<Public, object, Action>) {
  const l = b.last
  const mine = l?.playerId === me.id
  const way = l?.way === 'ladder' ? LADDERS[l.land] : l?.way === 'chute' ? CHUTES[l.land] : null
  const who = l ? (mine ? 'You' : findPlayer(players, l.playerId).name) : ''
  const at = b.at[me.id]!
  return (
    <div className="flex flex-1 flex-col gap-3">
      <p className="text-center font-display font-semibold text-2xl">{at ? \`Square \${at}\` : 'Not on the board yet'}<span className="block font-body text-sm text-(--soft)">{at === GOAL ? 'The Blue Ribbon!' : \`\${GOAL - at} to go\`}</span></p>
      <svg viewBox="-112 -112 224 228" className="mx-auto h-56 w-full" role="img" aria-label={l ? \`The spinner shows \${l.spin}\` : 'Spinner'}><Spinner face={l?.spin ?? null} turns={b.spins} /></svg>
      <div className="grid min-h-16 grid-cols-[auto_1fr] items-center gap-3" role="status">
        {way && l && <svg viewBox="-36 -36 72 72" className="h-14 w-14 rounded-full" style={{ background: l.way === 'ladder' ? '#EAF6C8' : '#FFE1D3' }}><Deed n={l.land} /></svg>}
        <p className={\`leading-snug \${way ? '' : 'col-span-2 text-center'}\`}>{!l ? 'The first to square 100 wins.' : way ? \`\${who} \${way.deed}. \${l.way === 'ladder' ? 'Up' : 'Down'} to \${way.to}!\` : l.stuck ? \`\${who} spun \${l.spin}. That is too many for square 100.\` : \`\${who} spun \${l.spin}.\`}</p>
      </div>
      <div className="mt-auto grid min-h-20 content-center">{myTurn ? <button data-move className="btn btn-main w-full py-5 text-2xl" disabled={busy} onClick={() => act({ type: 'spin' })}>Spin!</button> : <Waiting>{b.phase === 'move' ? (mine ? 'Watch your pawn go!' : \`\${who} is moving.\`) : \`\${findPlayer(players, b.turn).name} is about to spin.\`}</Waiting>}</div>
    </div>
  )
}
`;export{e as default};