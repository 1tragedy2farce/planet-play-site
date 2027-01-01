var e=`import { Ask, LookUp, Skip, TimeBar, Write } from '../../party/Phone'
import type { ControllerProps } from '../../views'
import { MAX_GAP, type Action, type Private, type Public } from './engine'

export function Controller({ board: b, mine, me, myTurn, busy, act, clock }: ControllerProps<Public, Private, Action>) {
  if (b.phase === 'write' && myTurn && mine.text)
    return (
      <div className="flex flex-1 flex-col gap-4"><TimeBar clock={clock} />
        <p className="rounded-2xl px-4 py-3 text-center text-xl font-bold leading-snug" style={{ background: '#fff0d2', color: '#3a150d', boxShadow: 'inset 0 0 0 4px #7a4524' }}>{b.edge ? <>Would you rather<br /><b className="text-[#b54424]">{mine.text}</b><br />or ____?</> : mine.text}</p>
        <Write key={mine.text} label={b.edge ? 'The other choice' : 'What goes in the gap'} max={MAX_GAP} button="Divide them" busy={busy} clock={clock} onSend={(text) => act({ type: 'write', text })} under={<Skip busy={busy} onClick={() => act({ type: 'skip' })} />} />
      </div>
    )
  const n = b.now
  if ((b.phase === 'vote' || b.phase === 'waver') && myTurn && n) {
    const names = b.edge ? [n.text, n.gap] : ['Yes', 'No']
    return (
      <div className="flex flex-1 flex-col gap-3"><TimeBar clock={clock} />
        <Ask small over={mine.writer ? \`Your offer. Which one will \${mine.target} choose?\` : b.phase === 'waver' ? 'You are wavering! Pick a side.' : b.edge ? 'Would you rather…' : 'What do you say?'}>{b.edge ? '' : n.text.replace('____', n.gap.toUpperCase())}</Ask>
        {names.map((text, side) => <button key={side} data-move disabled={busy} onClick={() => act({ type: mine.writer ? 'hunch' : 'vote', side: side as 0 | 1 })} className={\`min-h-24 flex-1 rounded-3xl px-5 py-4 leading-tight text-white shadow-xl [overflow-wrap:anywhere] active:scale-[.98] \${b.edge ? 'text-2xl font-extrabold' : 'font-display text-5xl'}\`} style={{ background: side ? '#2c6e73' : '#d9592b', boxShadow: 'inset 0 0 0 5px #0003, 0 .4rem 0 #0006' }}>{text}</button>)}
      </div>
    )
  }
  if (b.phase === 'result' && n) return n.by === me.id ? <LookUp title={n.points ? \`+\${n.points.toLocaleString('en-US')}\` : 'No split'}>{n.points ? 'points for dividing the group' : 'They all agreed. How dull.'}</LookUp> : <LookUp title={n.sides[0].length && n.sides[1].length ? 'Divided' : 'United'}>Look who is standing where.</LookUp>
  if (b.phase === 'break') return <LookUp title={b.edge ? 'To the edge' : \`Round \${b.round}\`}>An even split is worth {b.worth.toLocaleString('en-US')} now.</LookUp>
  if (mine.writer) return <LookUp title="This one is yours">Keep a straight face.</LookUp>
  return <LookUp title={b.phase === 'write' ? 'Offer made' : 'No way back'}>{b.phase === 'write' ? 'Waiting for the others.' : 'The rest are still choosing.'}</LookUp>
}
`;export{e as default};