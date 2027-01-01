var e=`import { useState } from 'react'
import { Ask, Heart, LookUp, Pick, Skip, TimeBar, Write } from '../../party/Phone'
import { findPlayer, type ControllerProps } from '../../views'
import { MAX_TALE, MAX_TEXT, type Action, type Private, type Public } from './engine'

const label = { background: '#f2e4cd', color: '#2b1a33' }
type P = ControllerProps<Public, Private, Action>

function About({ about, busy, act, clock }: { about: NonNullable<Private['about']>; busy: boolean; act: P['act']; clock: P['clock'] }) {
  const [at, setAt] = useState<number | null>(null)
  if (at === null) return <><Ask over={about.of > 1 ? \`\${about.number} of \${about.of}\` : 'Only the truth, please'}>Choose one to finish</Ask><Pick busy={busy} onPick={setAt} options={about.prompts.map((text, value) => ({ value, text }))} /><Skip busy={busy} onClick={() => act({ type: 'skip' })}>I have no secrets</Skip></>
  return <><p className="rounded-2xl px-4 py-3 text-center text-xl font-bold leading-snug" style={label}>{about.prompts[at]}</p><Write label="The truth" max={MAX_TEXT} button="Hide it in the closet" busy={busy} clock={clock} onSend={(text) => act({ type: 'about', prompt: at, text })} under={<button type="button" className="btn btn-ghost !py-2 text-haze" onClick={() => setAt(null)}>Another one</button>} /></>
}
export function Controller({ board: b, mine, me, players, myTurn, busy, act, clock }: P) {
  const who = b.about ? findPlayer(players, b.about).name : ''
  if (b.phase === 'about' && myTurn && mine.about) return <div className="flex flex-1 flex-col gap-4"><TimeBar clock={clock} /><About key={mine.about.number} about={mine.about} busy={busy} act={act} clock={clock} /></div>
  if (b.phase === 'lie' && myTurn && b.text)
    return (
      <div className="flex flex-1 flex-col gap-3"><TimeBar clock={clock} />
        <p className="rounded-2xl px-4 py-3 text-center text-lg font-bold leading-snug [overflow-wrap:anywhere]" style={label}>{b.text}</p>
        <Write key={b.step} label="Your lie" max={MAX_TEXT} button="Tell this lie" busy={busy} clock={clock} onSend={(text) => act({ type: 'lie', text })} under={mine.help
          ? <div className="grid gap-2"><p className="text-center text-(--soft)">Or tell one of these</p><Pick busy={busy} options={mine.help.map((text) => ({ value: text, text }))} onPick={(text) => act({ type: 'lie', text })} /></div>
          : <div className="flex justify-center gap-2"><button type="button" className="btn btn-soft !py-2.5" disabled={busy} onClick={() => act({ type: 'help' })}>Lie for me</button><Skip busy={busy} onClick={() => act({ type: 'skip' })}>Skip</Skip></div>} />
      </div>
    )
  if (mine.subject && (b.phase === 'lie' || b.phase === 'pick' || b.phase === 'judge')) return <LookUp title="This one is about you">{mine.truth ? <>You wrote <b className="text-gold">{mine.truth}</b>. Say nothing.</> : 'Look honest.'}</LookUp>
  if (b.phase === 'pick' && b.bluff)
    return (
      <div className="flex flex-1 flex-col gap-2.5"><TimeBar clock={clock} /><Ask small>{myTurn ? \`What is true about \${who}?\` : 'Locked in. Like the best lies.'}</Ask>
        {b.bluff.options.map((o, i) => { const own = mine.own === i; return (
          <div key={i} className="flex items-center gap-2">
            <button data-move disabled={!myTurn || busy || own} onClick={() => act({ type: 'pick', option: i })} className="min-w-0 flex-1 rounded-xl px-4 py-2.5 text-left text-lg font-bold leading-snug [overflow-wrap:anywhere] disabled:opacity-60" style={label}>{o.text}{own && <span className="block text-sm font-semibold">Your lie</span>}</button>
            {!myTurn && !own && <Heart on={mine.likes.includes(i)} label={\`Like \${o.text}\`} onClick={() => act({ type: 'like', option: i })} />}
          </div>) })}
      </div>
    )
  if (b.phase === 'tales' && myTurn && mine.tale) return <div className="flex flex-1 flex-col gap-4"><TimeBar clock={clock} /><Ask over={mine.tale === 'truth' ? 'First' : 'Second'}>{mine.tale === 'truth' ? 'Write something true about yourself' : 'Now write a lie about yourself'}</Ask><Write key={mine.tale} label={mine.tale === 'truth' ? 'The truth' : 'The lie'} max={MAX_TALE} button={mine.tale === 'truth' ? 'That is true' : 'That is a lie'} busy={busy} clock={clock} onSend={(text) => act({ type: 'tale', text })} under={<Skip busy={busy} onClick={() => act({ type: 'skip' })}>Skip this round</Skip>} /></div>
  if (b.phase === 'judge' && myTurn && b.tale) return <div className="flex flex-1 flex-col gap-4"><TimeBar clock={clock} /><Ask over={who}>Which one is true?</Ask><Pick busy={busy} onPick={(option) => act({ type: 'pick', option })} options={b.tale.options.map((text, value) => ({ value, text }))} /></div>
  if (b.phase === 'reveal' || b.phase === 'bones') { const g = b.gained[me.id]; const truth = b.truth ?? (b.tale && b.tale.truth !== null ? b.tale.options[b.tale.truth] : null); return <LookUp title={g ? \`+\${g.toLocaleString('en-US')}\` : 'Look up'}>{truth ? <>The truth was <b className="text-gold">{truth}</b>.</> : 'The lies are falling off their hangers.'}</LookUp> }
  if (b.phase === 'break') return <LookUp title="Once more">Everything counts double now.</LookUp>
  return <LookUp title={b.phase === 'judge' ? 'Locked in' : 'Hidden'}>Waiting for the others.</LookUp>
}
`;export{e as default};