var e=`import { useEffect, useState } from 'react'
import { Avatar } from '../../../ui/avatars'
import { Ask, Foot, LookUp, TimeBar } from '../../party/Phone'
import { useLastCall } from '../../party/clock'
import { findPlayer, type ControllerProps } from '../../views'
import { PICKS, TEAMS, type Action, type Private, type Public } from './engine'

const PLACE = ['1st', '2nd', '3rd']
export function Controller({ board: b, mine, me, players, myTurn, busy, act, clock }: ControllerProps<Public, Private, Action>) {
  const [picks, setPicks] = useState<number[]>([])
  useEffect(() => setPicks([]), [b.round])
  const ranking = b.phase === 'rank' && myTurn
  useLastCall(ranking ? clock : null, () => { if (picks.length) act({ type: 'rank', picks: [...picks, ...b.cells.map((_, i) => i).filter((i) => !picks.includes(i))].slice(0, PICKS) }) })
  const ours = b.side[me.id] === b.turn
  if (ranking)
    return (
      <div className="flex flex-1 flex-col gap-3"><TimeBar clock={clock} /><Ask over={\`Your own top three, in order. You are one of the \${TEAMS[b.side[me.id]!]}.\`}>{b.ask}</Ask>
        <div className="grid gap-2">{b.cells.map((c, i) => { const at = picks.indexOf(i); return <button key={c.text} type="button" data-choice aria-pressed={at >= 0} disabled={at < 0 && picks.length === PICKS} className="flex min-h-12 items-center gap-3 rounded-xl px-4 py-1.5 text-left text-lg font-bold leading-tight disabled:opacity-50" style={{ background: at >= 0 ? 'var(--color-gold)' : 'var(--chip)', color: at >= 0 ? '#2a1906' : '#fff' }} onClick={() => setPicks((p) => (at >= 0 ? p.filter((x) => x !== i) : [...p, i]))}><span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{c.text}</span>{at >= 0 && <span className="font-display">{PLACE[at]}</span>}</button> })}</div>
        <Foot><button data-move className="btn btn-main w-full py-4 text-xl" disabled={busy || picks.length !== PICKS} onClick={() => act({ type: 'rank', picks })}>{picks.length === PICKS ? 'That is my top three' : \`Pick \${PICKS - picks.length} more\`}</button></Foot>
      </div>
    )
  if (b.phase === 'open' && ours)
    return (
      <div className="flex flex-1 flex-col gap-3"><TimeBar clock={clock} /><Ask small over={b.ask}>{b.task}</Ask>
        {b.scout === me.id && <p className="text-center font-semibold text-gold">You are the scout. If you are split, you decide.</p>}
        <div className="grid gap-2">{b.cells.map((c, cell) => c.place === null && !c.tried && (
          <button key={c.text} data-move disabled={busy || !myTurn} className="flex min-h-12 items-center gap-2 rounded-xl px-4 py-1.5 text-left text-lg font-bold leading-tight" style={{ background: mine.team[me.id] === cell ? 'var(--color-gold)' : 'var(--quiet)', color: mine.team[me.id] === cell ? '#2a1906' : '#fff' }} onClick={() => act({ type: 'open', cell })}>
            <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{c.text}</span>{mine.picks?.includes(cell) && <span className="text-sm opacity-80">your {PLACE[mine.picks.indexOf(cell)]}</span>}{Object.entries(mine.team).filter(([, v]) => v === cell).map(([id]) => <span key={id} className="w-8 shrink-0"><Avatar avatar={findPlayer(players, id).avatar} colour={findPlayer(players, id).colour} className="w-full" /></span>)}
          </button>))}</div>
        {!myTurn && <p className="text-center text-(--soft)">Waiting for the rest of your team.</p>}
      </div>
    )
  if (b.phase === 'shown' && b.last) return <LookUp title={b.last.good ? (b.last.team === b.side[me.id] ? 'Honey!' : 'They found it') : 'Wrong cell'}>{b.last.place ? \`“\${b.last.text}” is number \${b.last.place}.\` : \`“\${b.last.text}” is not next.\`}</LookUp>
  if (b.phase === 'table') return <LookUp title={\`\${b.pots[b.side[me.id] as 0 | 1]} \${b.pots[b.side[me.id] as 0 | 1] === 1 ? 'pot' : 'pots'} of honey\`}>for the {TEAMS[b.side[me.id]!]}</LookUp>
  return <LookUp title={b.phase === 'rank' ? 'Thank you, bee' : \`The \${TEAMS[b.turn]} are looking\`}>{b.phase === 'rank' ? 'The others are still thinking.' : 'Think about what you would open.'}</LookUp>
}
`;export{e as default};