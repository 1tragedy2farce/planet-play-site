var e=`import { Ask, LookUp, Pick, Skip, TimeBar, Write } from '../../party/Phone'
import { findPlayer, type ControllerProps } from '../../views'
import { ENTRY, MAX_PUNCH, MAX_WORD, type Action, type Private, type Public } from './engine'

const Note = ({ children, over }: { children: string; over?: string }) => <div className="rounded-2xl px-4 py-3 text-center text-xl font-semibold leading-snug [overflow-wrap:anywhere]" style={{ background: '#fff5dd', color: '#2b170c', boxShadow: 'inset 0 0 0 3px #e0bd84' }}>{over && <span className="block text-base font-medium" style={{ color: '#8a5a2c' }}>{over}</span>}{children}</div>
export function Controller({ board: b, mine, me, players, myTurn, busy, act, clock }: ControllerProps<Public, Private, Action>) {
  const page = 'flex flex-1 flex-col gap-3'
  if (mine.word && myTurn)
    return <div className={page}><TimeBar clock={clock} /><Ask over={\`Word \${mine.word.number} of \${ENTRY}. Somebody will joke about it.\`}>Name {mine.word.kind}</Ask><Write key={mine.word.number} label="Just the word" max={MAX_WORD} button="Send it in" busy={busy} clock={clock} onSend={(text) => act({ type: 'word', text })} under={<Skip busy={busy} onClick={() => act({ type: 'pass' })}>No more words</Skip>} /></div>
  if (b.phase === 'write' && myTurn) {
    if (!mine.start) return <div className={page}><TimeBar clock={clock} /><Ask small>{b.last ? 'Which joke deserves better?' : 'What is your joke about?'}</Ask>{mine.setup && <Note>{mine.setup}</Note>}<Pick busy={busy} options={mine.offers.map((text, value) => ({ value, text }))} onPick={(option) => act({ type: 'subject', option })} /></div>
    if (!mine.punch) return <div className={page}><TimeBar clock={clock} /><Note>{mine.start}</Note>{mine.old && <p className="text-center text-(--soft)">It used to end: <s>{mine.old}</s></p>}<Write key={\`p\${b.round}\`} label="The punchline" max={MAX_PUNCH} button="That’s the joke" busy={busy} clock={clock} onSend={(text) => act({ type: 'punch', text })} under={<Skip busy={busy} onClick={() => act({ type: 'chestnut' })}>Ask a hen (half points)</Skip>} /></div>
    return (
      <div className={page}><TimeBar clock={clock} /><Ask small>Who tells it?</Ask><Note over={mine.start}>{mine.punch}</Note>
        <div className="grid flex-1 content-center gap-3">{([[true, 'I will', 'Your phone is your script'], [false, 'The game', 'Sit back and blush']] as const).map(([live, text, note]) => <button key={text} data-move disabled={busy} className={\`btn \${live ? 'btn-main' : 'btn-soft'} !grid w-full !rounded-3xl py-5\`} onClick={() => act({ type: 'tell', live })}><span className="font-display text-2xl">{text}</span><span className="font-medium">{note}</span></button>)}</div>
      </div>
    )
  }
  if (b.phase === 'live' && myTurn && mine.script)
    return (
      <div className={page}><TimeBar clock={clock} /><Ask small>You are on!</Ask>
        <Note over="Say this">{mine.script.start}</Note><Note over={mine.script.said ? 'And that was the punchline' : 'Then press the button and say'}>{mine.script.punch}</Note>
        <button data-move className="btn btn-main mt-auto w-full !px-2 py-6 text-xl" disabled={busy} onClick={() => act({ type: 'go' })}>{mine.script.said ? 'Thank you, good night!' : 'Show the punchline'}</button>
      </div>
    )
  if ((b.phase === 'live' || b.phase === 'auto') && b.turn >= 0) {
    const by = b.jokes[b.turn]!.by
    if (by === me.id) return <LookUp title="Your joke!">Look as if you are used to this.</LookUp>
    return <div className={page}><Ask small over="On stage">{findPlayer(players, by).name}</Ask><button data-react disabled={busy} className="min-h-40 flex-1 rounded-3xl font-display text-6xl active:scale-[.97]" style={{ background: 'var(--color-gold)', color: '#3b1a08', boxShadow: '0 .5rem 0 #a8741f' }} onClick={() => act({ type: 'laugh' })}>HA!</button></div>
  }
  if (b.phase === 'vote' && myTurn) return <div className={page}><TimeBar clock={clock} /><Ask>Which was funnier?</Ask><Pick busy={busy} onPick={(joke) => act({ type: 'vote', joke })} options={b.jokes.map((j, value) => ({ value, text: <><b>{findPlayer(players, j.by).name}</b><br /><span className="text-(--soft)">{j.punch}</span></>, off: value === mine.own && 'Yours' }))} /></div>
  if (b.phase === 'result') { const j = b.jokes.find((x) => x.by === me.id); return j ? <LookUp title={\`+\${j.gained.toLocaleString('en-US')}\`}>{j.gained ? 'They liked it!' : 'Tough crowd.'}</LookUp> : <LookUp title="The votes are in">Look at the big screen.</LookUp> }
  if (b.phase === 'break') return <LookUp title={b.last ? 'Last round' : \`Round \${b.round}\`}>{b.last ? 'Take an old joke and give it a better ending.' : 'A new joke is waiting for you.'}</LookUp>
  return <LookUp title={b.phase === 'words' ? 'Come in, sit down' : b.phase === 'write' ? 'Ready to go on' : 'Look up'}>{mine.own >= 0 && b.phase === 'vote' ? 'The others are voting.' : 'Waiting for the others.'}</LookUp>
}
`;export{e as default};