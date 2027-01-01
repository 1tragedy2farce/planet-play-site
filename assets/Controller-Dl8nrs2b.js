var e=`import { Ask, LookUp } from '../../party/Phone'
import type { ControllerProps } from '../../views'
import type { Action, Private, Public } from './engine'

export function Controller({ board: b, mine, me, myTurn, busy, act }: ControllerProps<Public, Private, Action>) {
  if (b.phase === 'ready' && myTurn) return <div className="my-auto grid gap-6 text-center"><Ask>Speed counts</Ask><p className="text-lg text-(--soft)">Tap TRUE or BALONEY as soon as you know. The points fall while you think, and wrong answers cost you.</p><button data-move className="btn btn-main w-full py-6 text-2xl" disabled={busy} onClick={() => act({ type: 'ready' })}>I am ready</button></div>
  if (b.phase === 'ask' && myTurn)
    return (
      <div className="flex flex-1 flex-col gap-3">
        <p className="text-center text-lg leading-snug">{b.text}</p><p className="text-center font-display font-semibold text-4xl text-gold">{b.stake.toLocaleString('en-US')}</p>
        <div className="grid min-h-64 flex-1 grid-rows-2 gap-3">
          <button data-move disabled={busy} onClick={() => act({ type: 'answer', truth: true })} className="rounded-3xl font-display font-semibold text-5xl active:translate-y-1" style={{ background: '#2d7a4f', boxShadow: '0 .5rem 0 #133d26' }}>True</button>
          <button data-move disabled={busy} onClick={() => act({ type: 'answer', truth: false })} className="rounded-3xl font-display font-semibold text-5xl active:translate-y-1" style={{ background: '#d6453f', boxShadow: '0 .5rem 0 #7c1e1b' }}>Baloney</button>
        </div>
      </div>
    )
  if (b.end) { const g = b.end.gained[me.id]; return <LookUp title={mine.answer === null ? 'No answer' : \`\${mine.answer === b.end.truth ? 'Right!' : 'Wrong!'} \${(g ?? 0) >= 0 ? '+' : '−'}\${Math.abs(g ?? 0).toLocaleString('en-US')}\`}>{b.end.truth ? 'It is true.' : 'It was baloney.'}{b.end.fastest === me.id && ' You were first!'}</LookUp> }
  if (b.phase === 'ask') return <LookUp title={mine.answer ? 'True, you say' : 'Baloney, you say'}>For {mine.stake.toLocaleString('en-US')} points.</LookUp>
  return <LookUp title={b.phase === 'break' ? \`Round \${b.round}\` : 'Ready!'}>Keep your thumbs over the screen.</LookUp>
}
`;export{e as default};