var e=`import { Ask, LookUp, Pick, Skip, TimeBar, Write } from '../../party/Phone'
import { findPlayer, type ControllerProps } from '../../views'
import { HOUSE, LAST_VOTES, MAX_ANSWER, type Action, type Private, type Public } from './engine'
import { RED, TEAL } from './Mask'

export function Controller({ board: b, mine, me, players, myTurn, busy, act, clock }: ControllerProps<Public, Private, Action>) {
  const last = b.phase === 'last-write'
  const f = b.final
  const prompt = last ? { event: f!.prompt, tag: f!.prompt, comic: f!.prompt, word: \`Write something funny with the word “\${f!.prompt}”\`, acronym: \`What does \${f!.prompt} stand for?\` }[b.finale] : mine.prompt
  const team = b.phase === 'write' && b.round > 2
  if ((b.phase === 'write' || last) && myTurn && prompt)
    return (
      <div className="flex flex-1 flex-col gap-4"><TimeBar clock={clock} />
        <Ask over={last ? 'The main event' : team ? \`Answer \${mine.parts.length + 1} of 3\` : mine.left === 2 ? 'First setup' : 'Last setup'}>{prompt}</Ask>
        {last && f!.strip && <div className="grid gap-2">{f!.strip.map((t, i) => <p key={i} className={\`max-w-[85%] rounded-2xl px-4 py-2 font-bold \${i ? 'justify-self-end' : ''}\`} style={{ background: i ? '#9fdcd4' : '#ffe08a', color: '#2a0b2b' }}>{t}</p>)}</div>}
        {team && mine.parts.length > 0 && <p className="text-center text-(--soft) [overflow-wrap:anywhere]">{mine.parts.filter(Boolean).join(', ')}</p>}
        <Write key={\`\${prompt}\${mine.parts.length}\`} label="Your answer" max={MAX_ANSWER} button="Send it in" busy={busy} clock={clock} onSend={(text) => act({ type: 'answer', text })} under={mine.quip ? <div className="flex justify-center gap-2"><button type="button" className="btn btn-soft !py-2.5" disabled={busy} onClick={() => act({ type: 'quip' })}>House answer</button><Skip busy={busy} onClick={() => act({ type: 'skip' })}>Skip</Skip></div> : <Skip busy={busy} onClick={() => act({ type: 'skip' })} />} />
      </div>
    )
  if (b.phase === 'vote' && myTurn && b.bout)
    return (
      <div className="flex flex-1 flex-col gap-4"><TimeBar clock={clock} /><Ask small over="Which is funnier?">{b.bout.prompt}</Ask>
        {[0, 1].map((side) => <button key={side} data-move disabled={busy} onClick={() => act({ type: 'vote', side })} className="min-h-32 flex-1 rounded-3xl px-5 py-6 text-2xl font-extrabold leading-tight text-white shadow-xl [overflow-wrap:anywhere] active:scale-[.98] whitespace-pre-line" style={{ background: side ? TEAL : RED, boxShadow: 'inset 0 0 0 5px #0003, 0 .4rem 0 #0006' }}>{b.bout!.answers[side]}</button>)}
      </div>
    )
  if (b.phase === 'last-vote' && myTurn)
    return (
      <div className="flex flex-1 flex-col gap-3"><TimeBar clock={clock} /><Ask small over={b.final!.prompt}>{b.finale !== 'event' ? \`Give your \${['gold', 'silver', 'bronze'][mine.given.length]} medal\` : mine.votesLeft === LAST_VOTES ? \`You have \${LAST_VOTES} votes\` : \`\${mine.votesLeft} more \${mine.votesLeft === 1 ? 'vote' : 'votes'}\`}</Ask>
        <Pick busy={busy} options={b.final!.answers.map((a, value) => ({ value, text: a.text, off: mine.own.includes(value) ? 'Yours' : b.finale !== 'event' && mine.given.includes(value) && ['Gold', 'Silver', 'Bronze'][mine.given.indexOf(value)]! }))} onPick={(answer) => act({ type: 'last-vote', answer })} />
      </div>
    )
  const end = b.bout?.end
  if (end) {
    const side = end.writers.indexOf(me.id)
    const best = end.points[0] >= end.points[1] ? 0 : 1
    return side >= 0 ? <LookUp title={\`+\${end.points[side]!.toLocaleString('en-US')}\`}>{end.verdict === 'jinx' ? 'Jinx! You both wrote the same thing.' : end.verdict === 'knockout' && end.points[side] ? 'A knockout! Every vote was yours.' : 'points for that answer'}</LookUp>
      : <LookUp title={end.points[0] === end.points[1] ? 'A draw' : \`\${end.writers[best] === HOUSE ? 'The house' : findPlayer(players, end.writers[best]!).name} wins\`}>Look at the big screen.</LookUp>
  }
  if (b.phase === 'vote' && mine.writer) return <LookUp title="You are in the ring">The others are voting on your answer. Look calm.</LookUp>
  if (b.phase === 'last-result') { const own = b.final!.answers.find((a) => a.by === me.id); return <LookUp title={own ? \`+\${own.points.toLocaleString('en-US')}\` : 'The bell rings'}>{own ? 'points in the main event' : 'Look at the big screen.'}</LookUp> }
  if (b.phase === 'break') return <LookUp title={b.round === 1 ? 'Double points next' : 'The main event is next'}>{b.scores[me.id]!.toLocaleString('en-US')} points so far</LookUp>
  return <LookUp title="Sent!">Waiting for {b.order.filter((id) => !b.done.includes(id) && id !== me.id).length > 1 ? 'the others' : 'the last one'}.</LookUp>
}
`;export{e as default};