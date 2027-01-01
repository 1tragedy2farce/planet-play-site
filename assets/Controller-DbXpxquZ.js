var e=`import { Ask, LookUp, Skip, TimeBar, Write } from '../../party/Phone'
import { findPlayer, type ControllerProps } from '../../views'
import { MAX_TWIST, MAX_WORDS, type Action, type Private, type Public } from './engine'
import { Photo } from './Photos'

const ASK = {
  headline: { over: 'Somebody said this in tomorrow’s paper', ask: 'What is the headline?', label: 'The headline' },
  advert: { over: 'A happy customer said this', ask: 'What were they sold?', label: 'The product' },
  problem: { over: 'Our agony aunt gave this advice', ask: 'What was the problem?', label: 'Dear Doris…' },
  photo: { over: 'We have this picture', ask: 'What is going on here?', label: 'The caption' },
}
const clip = { background: '#f8f4e8', color: '#1d1d1b' }

export function Controller({ board: b, mine, me, players, myTurn, busy, act, clock }: ControllerProps<Public, Private, Action>) {
  if (b.phase === 'words' && myTurn && mine.photos.length)
    return <div className="flex flex-1 flex-col gap-3"><TimeBar clock={clock} /><Ask over="The photographer caught you">Which picture may we print?</Ask>{mine.photos.map((n) => <button key={n} data-move disabled={busy} onClick={() => act({ type: 'photo', photo: n })} className="mx-auto w-full max-w-72 overflow-hidden rounded-xl border-4 border-[#f8f4e8] active:scale-[.98]"><Photo n={n} of={me} /></button>)}</div>
  if (b.phase === 'words' && myTurn && mine.question)
    return <div className="flex flex-1 flex-col gap-4"><TimeBar clock={clock} /><Ask over="An honest question">{mine.question}</Ask><Write key={mine.question} label="Your answer, in your own words" max={MAX_WORDS} button="No further comment" busy={busy} clock={clock} onSend={(text) => act({ type: 'words', text })} under={<Skip busy={busy} onClick={() => act({ type: 'skip' })} />} /></div>
  if (b.phase === 'twist' && myTurn && mine.words !== null) {
    const a = ASK[b.page]
    return (
      <div className="flex flex-1 flex-col gap-3"><TimeBar clock={clock} />
        <p className="text-center text-(--soft)">{a.over}</p>
        {mine.photo !== null ? <div className="mx-auto w-full max-w-60 rounded-lg border-4 border-[#f8f4e8]"><Photo n={mine.photo} of={{ ...me, avatar: 'blob', colour: 'white' }} /></div> : <p className="rounded-lg px-4 py-3 text-center text-xl font-bold leading-snug [overflow-wrap:anywhere]" style={clip}>“{mine.words}”</p>}
        <Ask>{a.ask}</Ask>
        <Write key={b.step} label={a.label} max={MAX_TWIST} button="Print it" busy={busy} clock={clock} onSend={(text) => act({ type: 'twist', text })} under={<Skip busy={busy} onClick={() => act({ type: 'skip' })} />} />
      </div>
    )
  }
  if (b.phase === 'vote' && myTurn)
    return (
      <div className="flex flex-1 flex-col gap-2.5"><TimeBar clock={clock} /><Ask>Most ridiculous story?</Ask>
        {b.stories.map((t, i) => (
          <button key={i} data-move disabled={busy || mine.own === i} onClick={() => act({ type: 'vote', story: i })} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-left leading-snug disabled:opacity-50" style={clip}>
            {t.photo !== null && <span className="w-20 shrink-0"><Photo n={t.photo} of={findPlayer(players, t.of)} /></span>}
            <span className="min-w-0 flex-1 [overflow-wrap:anywhere]"><b className="block text-lg">{t.twist}</b><span className="text-base">{t.photo === null && \`“\${t.words}” \`}{findPlayer(players, t.of).name}</span>{mine.own === i && <span className="block font-body text-sm font-semibold">Your story</span>}</span>
          </button>
        ))}
      </div>
    )
  if (b.phase === 'result') return <LookUp title={b.gained[me.id] ? \`+\${b.gained[me.id]!.toLocaleString('en-US')}\` : 'No comment'}>{b.gained[me.id] ? 'points from this page' : 'Better luck on the next page.'}</LookUp>
  if (b.phase === 'story') return <LookUp title="Read all about it">The paper is on the big screen.</LookUp>
  return <LookUp title={b.phase === 'words' ? 'Quoted!' : 'Filed!'}>{b.phase === 'words' ? 'We may use that out of context.' : 'The presses are waiting for the others.'}</LookUp>
}
`;export{e as default};