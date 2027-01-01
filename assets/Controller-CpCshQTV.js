var e=`import { useState } from 'react'
import { Ask, LookUp, Pick, Skip, TimeBar, Write } from '../../party/Phone'
import type { ControllerProps } from '../../views'
import { MAX_LINE, MAX_WORD, type Action, type Private, type Public } from './engine'

export function Controller({ board: b, mine, me, myTurn, busy, act, clock }: ControllerProps<Public, Private, Action>) {
  const [tip, setTip] = useState({ at: '', text: '', n: 0 })
  const a = mine.ask
  const d = b.duel
  if (b.phase === 'write' && myTurn && a) {
    const key = \`\${b.round}-\${a.number}\`
    const word = a.step === 'word'
    return (
      <div className="flex flex-1 flex-col gap-3"><TimeBar clock={clock} />
        <p className="text-center text-(--soft)">Line {a.number} of 4</p>
        <p className="rounded-2xl px-4 py-3 text-center font-display text-xl leading-snug [overflow-wrap:anywhere]" style={{ background: '#fdf1d3', color: '#38232c', boxShadow: 'inset 0 5px #b98b52, inset 0 -5px #b98b52' }}>{a.text}</p>
        <Write key={\`\${key}-\${tip.at === key ? tip.n : 0}\`} start={tip.at === key && word ? tip.text : ''} label={word ? \`Name \${a.kind}\` : 'A line that rhymes'} max={word ? MAX_WORD : MAX_LINE} button={word ? 'Use this word' : 'Write it down'} busy={busy} clock={clock} onSend={(text) => act({ type: a.step, text })} under={<Skip busy={busy} onClick={() => act({ type: 'help' })}>Write it for me</Skip>} />
        {a.tips.length > 0 && <div className="grid gap-2 text-center"><p className="text-haze">{word ? 'Or take one of these' : 'These may rhyme'}</p><div className="flex flex-wrap justify-center gap-2">{a.tips.map((t) => (word ? <button key={t} type="button" data-move className="btn btn-soft !px-4 !py-2 text-lg" onClick={() => setTip({ at: key, text: t, n: tip.n + 1 })}>{t}</button> : <span key={t} className="well !rounded-full px-4 py-1.5 text-lg">{t}</span>))}</div></div>}
      </div>
    )
  }
  if (b.phase === 'recite' && d) {
    if (d.bards[d.bard] === me.id) return <LookUp title="Your verse!">Stand up and take a bow.</LookUp>
    return (
      <div className="flex flex-1 flex-col gap-4 py-2"><Ask small over="On the field">{d.names[d.bard]}</Ask>
        {([['huzzah', 'Huzzah!', '#3f6b63'], ['fie', 'Fie!', '#9c3047']] as const).map(([kind, text, bg]) => <button key={kind} data-react disabled={busy} className="min-h-24 flex-1 rounded-3xl font-display text-5xl text-white active:scale-[.97]" style={{ background: bg, boxShadow: 'inset 0 0 0 5px #0003, 0 .4rem 0 #0006' }} onClick={() => act({ type: 'noise', kind })}>{text}</button>)}
      </div>
    )
  }
  if (b.phase === 'vote' && myTurn && d) return <div className="flex flex-1 flex-col gap-4"><TimeBar clock={clock} /><Ask>Whose verse was better?</Ask><Pick busy={busy} onPick={(bard) => act({ type: 'vote', bard: bard as 0 | 1 })} options={d.lines.map((l, i) => ({ value: i, text: <><b className="font-display text-xl">{d.names[i]}</b><br /><span className="text-(--soft)">{l[3]}</span></> }))} /></div>
  if (b.phase === 'result' && d?.gold) { const i = d.bards.indexOf(me.id); return i < 0 ? <LookUp title="The purse is shared">By the votes of the crowd.</LookUp> : <LookUp title={\`+\${d.gold[i as 0 | 1].toLocaleString('en-US')} gold\`}>{d.gold[i as 0 | 1] > d.gold[(1 - i) as 0 | 1] ? 'A fine piece of rudeness.' : d.gold[0] === d.gold[1] ? 'Honours are even.' : 'Your pride will heal.'}</LookUp> }
  if (b.phase === 'break') return <LookUp title={\`Round \${b.round}\`}>{b.purse.toLocaleString('en-US')} gold for each duel.</LookUp>
  if (b.phase === 'write') return <LookUp title="Your verse is ready">The others are still looking for a rhyme.</LookUp>
  if (mine.fights) return <LookUp title={b.phase === 'stand' ? 'Quills at dawn' : 'The crowd decides'}>{b.phase === 'stand' ? 'You are on the field.' : 'Look innocent.'}</LookUp>
  return <LookUp title={b.phase === 'stand' ? 'A duel!' : 'Voted'}>Watch the big screen.</LookUp>
}
`;export{e as default};