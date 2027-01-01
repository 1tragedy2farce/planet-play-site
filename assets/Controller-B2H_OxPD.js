var e=`import { useState } from 'react'
import { Ask, LookUp, Pick, Skip, TimeBar } from '../../party/Phone'
import type { ControllerProps } from '../../views'
import { MAX_GUESS, type Action, type Private, type Public } from './engine'
import { slotsOf } from './secrets'

const KIND = { person: 'Person', place: 'Place', thing: 'Thing', story: 'Story' }

/** Choose a sentence, then a word for each gap. */
function Caller({ call, busy, act }: { call: NonNullable<Private['call']>; busy: boolean; act: (a: Action) => void }) {
  const [sentence, setSentence] = useState<number | null>(null)
  const [words, setWords] = useState<number[]>([])
  const text = sentence === null ? '' : call.sentences[sentence]!
  const slots = slotsOf(text)
  const slot = slots[words.length]
  const close = () => { setSentence(null); setWords([]) }
  const parts = (t: string, from: number[]) => { const ks = slotsOf(t); return t.split(/\\[\\w+\\]/).flatMap((p, i) => [p, i < ks.length ? <b key={i} className={i === from.length ? 'text-[#e94f37]' : ''}>{from[i] === undefined ? '____' : call.lists[ks[i]!][from[i]!]}</b> : null]) }
  const add = (i: number) => {
    const next = [...words, i]
    if (next.length < slots.length) return setWords(next)
    act({ type: 'say', sentence: sentence!, words: next })
    close()
  }
  return (
    <div className="flex flex-1 flex-col gap-3">
      <Ask over="Your secret" small>{call.secret}</Ask>
      {sentence === null ? (
        <>
          <Pick busy={busy} onPick={(i) => setSentence(Number(i))} options={call.sentences.map((t, i) => ({ value: i, text: parts(t, [-1, -1, -1].slice(0, 0)), off: slotsOf(t).some((k) => !call.lists[k].length) && 'No guesses yet' }))} />
          {call.canStop && <Skip busy={busy} onClick={() => act({ type: 'hangup' })}>Hang up</Skip>}
        </>
      ) : (
        <>
          <p className="rounded-lg px-4 py-3 text-lg font-bold leading-snug [overflow-wrap:anywhere]" style={{ background: '#f6e8c3', color: '#2a180d', borderLeft: '8px solid #c8963e' }}>{parts(text, words)}</p>
          <div className="flex flex-wrap justify-center gap-2">
            {(slot ? call.lists[slot] : []).map((w, i) => ({ w, i })).filter((x) => slot === 'guess' || !words.some((v, j) => slots[j] === slot && v === x.i)).reverse().map(({ w, i }) => <button key={i} data-move className="btn btn-soft !whitespace-normal !px-4 !py-2.5 text-lg [overflow-wrap:anywhere]" disabled={busy} onClick={() => add(i)}>{w}</button>)}
          </div>
          <button type="button" className="btn btn-ghost !py-2 text-haze" onClick={() => (words.length ? setWords(words.slice(0, -1)) : close())}>Back</button>
        </>
      )}
    </div>
  )
}
function Guesser({ said, busy, act }: { said: string[]; busy: boolean; act: (a: Action) => void }) {
  const [text, setText] = useState('')
  const clean = text.trim()
  return (
    <div className="flex flex-1 flex-col gap-3">
      <form className="grid gap-3" onSubmit={(e) => { e.preventDefault(); if (clean && !busy) { act({ type: 'guess', text: clean }); setText('') } }}>
        <input data-write className="field text-xl" aria-label="Your guess" placeholder="Your guess" maxLength={MAX_GUESS} value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" autoCorrect="off" enterKeyHint="send" />
        <button data-move type="submit" className="btn btn-main w-full py-4 text-xl" disabled={busy || !clean}>Guess</button>
      </form>
      <div className="grid gap-2" aria-live="polite">{said.slice(-4).reverse().map((t, i) => <p key={said.length - i} className="rounded-lg px-4 py-2.5 leading-snug [overflow-wrap:anywhere]" style={{ background: '#f6e8c3', color: '#2a180d', borderLeft: '8px solid #c8963e', opacity: i ? 0.75 : 1, fontWeight: i ? 500 : 700 }}>{t}</p>)}</div>
    </div>
  )
}
export function Controller({ board: b, mine, me, myTurn, busy, act, clock }: ControllerProps<Public, Private, Action>) {
  if (b.phase === 'choose' && myTurn) return <div className="flex flex-1 flex-col gap-4"><TimeBar clock={clock} /><Ask over="You will have to describe it">Choose your secret</Ask><Pick busy={busy} onPick={(secret) => act({ type: 'choose', secret: Number(secret) })} options={mine.offers.map((o) => ({ value: o.id, text: <><span className="text-sm text-(--soft)">{KIND[o.kind]}</span><br /><b className="font-display text-xl">{o.name}</b></> }))} /></div>
  if (b.phase === 'call' && mine.call) return <Caller key={b.number + b.round * 10} call={mine.call} busy={busy} act={act} />
  if (b.phase === 'call' && b.kind) return <div className="flex flex-1 flex-col gap-3"><Ask small over={\`\${KIND[b.kind]}, for \${b.value.toLocaleString('en-US')} points\`}>What is it?</Ask><Guesser key={b.number + b.round * 10} said={b.said.map((x) => x.text)} busy={busy} act={act} /></div>
  if (b.phase === 'answer' && b.end) { const n = b.end.gained[me.id]; return <LookUp title={n ? \`+\${n.toLocaleString('en-US')}\` : b.end.winner ? 'Too slow' : 'Dead line'}>It was {b.end.secret.replace(/^(A|An|The) /, (a) => a.toLowerCase())}.</LookUp> }
  if (b.phase === 'break') return <LookUp title={\`Round \${b.round}\`}>{b.double ? 'Everything counts double.' : 'New secrets.'}</LookUp>
  return <LookUp title="Keep it secret">The others are still choosing.</LookUp>
}
`;export{e as default};