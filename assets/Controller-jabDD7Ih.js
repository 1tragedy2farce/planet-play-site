var e=`import { Ask, LookUp, Skip, TimeBar, Write } from '../../party/Phone'
import { findPlayer, type ControllerProps } from '../../views'
import { MAX_WORD, type Action, type Private, type Public } from './engine'

export function Controller({ board: b, mine, me, players, myTurn, busy, act, clock }: ControllerProps<Public, Private, Action>) {
  const last = b.vine.at(-1)!.text
  const grower = findPlayer(players, b.grower).name
  if (b.phase === 'grow' && myTurn)
    return (
      <div className="flex flex-1 flex-col gap-4"><TimeBar clock={clock} />
        <Ask over="What goes with">{last}</Ask>
        <Write key={b.step} label={\`\${last} …\`} max={MAX_WORD} button="Grow it" busy={busy} clock={clock} onSend={(text) => act({ type: 'grow', text })} under={<Skip busy={busy} onClick={() => act({ type: 'skip' })}>Skip my turn</Skip>} />
      </div>
    )
  if (b.phase === 'vote' && myTurn)
    return (
      <div className="flex flex-1 flex-col gap-4"><TimeBar clock={clock} />
        <Ask over={\`\${grower} grew this from “\${last}”\`}><span className="block text-4xl">{b.bud}</span></Ask>
        <div className="grid flex-1 grid-rows-2 gap-3">
          <button data-move disabled={busy} onClick={() => act({ type: 'vote', keep: true })} className="rounded-3xl font-display text-3xl font-semibold active:scale-[.98]" style={{ background: '#4fae55', boxShadow: '0 .35rem 0 #256b33' }}>Keep it</button>
          <button data-move disabled={busy} onClick={() => act({ type: 'vote', keep: false })} className="rounded-3xl font-display text-3xl font-semibold active:scale-[.98]" style={{ background: '#d0593a', boxShadow: '0 .35rem 0 #7e2b17' }}>Snip it</button>
        </div>
      </div>
    )
  if (b.result) return <LookUp title={b.result.kept ? 'It stays!' : 'Snip!'}>{b.grower === me.id ? \`You \${b.result.points >= 0 ? 'get' : 'lose'} \${Math.abs(b.result.points)} \${Math.abs(b.result.points) === 1 ? 'point' : 'points'}.\` : \`“\${b.bud}” \${b.result.kept ? 'joins the vine' : 'is on the compost heap'}.\`}</LookUp>
  if (b.phase === 'vote') return <LookUp title={b.grower === me.id ? 'The vote is on' : 'Voted!'}>{b.grower === me.id ? \`Will “\${b.bud}” survive?\` : 'Waiting for the others.'}</LookUp>
  return <LookUp title={mine.turnsAway === 1 ? 'You are next' : 'Watch it grow'}>{grower} is thinking of something that goes with <b className="text-gold">{last}</b>.</LookUp>
}
`;export{e as default};