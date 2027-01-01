var e=`import { Ask, LookUp, Skip, TimeBar, Write } from '../../party/Phone'
import type { ControllerProps } from '../../views'
import { MAX_ANSWER, money, type Action, type Private, type Public } from './engine'
import { COATS, Racer, SILKS } from './Racers'

export function Controller({ board: b, mine, me, myTurn, busy, act, clock }: ControllerProps<Public, Private, Action>) {
  if (b.phase === 'write' && myTurn)
    return (
      <div className="flex flex-1 flex-col gap-4"><TimeBar clock={clock} />
        <Ask over={b.each > 1 ? \`Answer \${mine.written.length + 1} of \${b.each}\` : b.kind === 'open' ? 'Enter an answer' : 'Harmless question, for now'}>{b.title}</Ask>
        <Write key={mine.written.length} label="Your answer" max={MAX_ANSWER} button="Enter the race" busy={busy} clock={clock} onSend={(text) => act({ type: 'write', text })} under={<Skip busy={busy} onClick={() => act({ type: 'skip' })} />} />
      </div>
    )
  if ((b.phase === 'bet' || b.phase === 'vote') && myTurn && b.pair) {
    const bet = b.phase === 'bet'
    return (
      <div className="flex flex-1 flex-col gap-3"><TimeBar clock={clock} />
        <p className="rounded-full py-1.5 text-center font-display font-semibold text-lg" style={{ background: bet ? '#f0c24a' : '#fbf1d6', color: '#1b2b22' }}>{bet ? 'Bet: who will win?' : 'Vote: which is better?'}</p><Ask small>{b.title}</Ask>
        <div className="grid flex-1 auto-rows-fr gap-3">{b.pair.map((n, i) => { const side = i as 0 | 1; return <button key={side} data-move disabled={busy} onClick={() => act({ type: bet ? 'bet' : 'vote', side })} className="grid min-h-32 content-center justify-items-center gap-1 rounded-3xl px-4 py-2 text-xl font-bold leading-tight [overflow-wrap:anywhere] active:scale-[.98]" style={{ background: SILKS[side], boxShadow: 'inset 0 0 0 4px #ffffff40' }}><svg viewBox="-190 -160 400 290" className="h-16" aria-hidden="true"><Racer coat={COATS[side]} silk="#fbf1d6" number={side + 1} /></svg>{b.runners[n]!.text}{!bet && mine.bet === side && <span className="text-base font-semibold">Your bet is here</span>}</button> })}</div>
      </div>
    )
  }
  if (b.end) { const g = b.end.gained[me.id]; return <LookUp title={g ? \`+\${money(g)}\` : 'No luck'}>“{b.runners[b.pair![b.end.winner]]!.text}” wins{b.end.photo ? ' by a nose' : ''}.</LookUp> }
  if (b.phase === 'champion') return <LookUp title={b.runners[b.winners[6]!]!.by?.includes(me.id) ? 'Your answer is the champion!' : 'What a race'}>{b.round < b.config.rounds ? 'The next round is worth more.' : 'Time to count the money.'}</LookUp>
  if (b.phase === 'title') return <LookUp title="To the gate"><>{b.title}</></LookUp>
  return <LookUp title={b.phase === 'write' ? 'You are in' : b.phase === 'bet' ? 'Bet placed' : 'Voted'}>Waiting for the others.</LookUp>
}
`;export{e as default};