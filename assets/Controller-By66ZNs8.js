var e=`import { useEffect, useState } from 'react'
import { Icon } from '../../../ui/icons'
import { Ask, Foot, LookUp, Pick, TimeBar } from '../../party/Phone'
import { findPlayer, type ControllerProps } from '../../views'
import type { Action, Private, Public } from './engine'

export function Controller({ board: b, mine, me, players, myTurn, busy, act, clock }: ControllerProps<Public, Private, Action>) {
  const [pair, setPair] = useState<number[]>([])
  useEffect(() => setPair([]), [b.turn])
  const producer = b.producer === me.id
  const boss = findPlayer(players, b.producer).name
  if (b.phase === 'scene' && mine.scenes)
    return <div className="flex flex-1 flex-col gap-3"><TimeBar clock={clock} /><Ask over="You are the producer">Pick a scene</Ask><Pick busy={busy} options={mine.scenes.map((text, value) => ({ value, text }))} onPick={(scene) => act({ type: 'scene', scene })} /></div>
  if (b.phase === 'mix' && myTurn) {
    const tap = (n: number) => setPair(pair.includes(n) ? pair.filter((x) => x !== n) : [...pair.slice(-1), n])
    return (
      <div className="flex flex-1 flex-col gap-3"><TimeBar clock={clock} />
        <Ask small over="Two noises, in order">{b.scene}</Ask>
        <div className="grid gap-2">
          {mine.hand.map((h) => {
            const at = pair.indexOf(h.noise)
            return <button key={h.noise} data-choice aria-pressed={at >= 0} onClick={() => tap(h.noise)} className="flex items-center gap-3 rounded-2xl px-3 py-2.5 text-left text-lg font-bold" style={{ background: at >= 0 ? 'var(--color-gold)' : 'var(--quiet)', color: at >= 0 ? '#2a1204' : '#fff' }}><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-black/25">{at >= 0 ? at + 1 : <Icon name="sound" className="h-4 w-4" />}</span><span className="min-w-0 flex-1">{h.name}</span></button>
          })}
        </div>
        <Foot><button data-move className="btn btn-main w-full py-4 text-xl" disabled={busy || pair.length < 2} onClick={() => act({ type: 'mix', noises: [pair[0]!, pair[1]!] })}>Send to the studio</button></Foot>
      </div>
    )
  }
  if (b.phase === 'judge' && producer)
    return (
      <div className="flex flex-1 flex-col gap-3"><TimeBar clock={clock} />
        <Ask small over={b.scene}>Which pair was best?</Ask>
        {b.takes.map((t, i) => (
          <div key={i} className="flex items-center gap-2">
            <button data-move className="btn btn-soft min-w-0 flex-1 !justify-start !rounded-2xl !whitespace-normal !px-4 py-3 !text-left text-lg" disabled={busy} onClick={() => act({ type: 'best', take: i })}>{t.noises.join(' + ')}</button>
            <button className="icon-btn" disabled={busy} aria-label={\`Hear pair \${i + 1} again\`} onClick={() => act({ type: 'again', take: i })}><Icon name="sound" /></button>
          </div>
        ))}
      </div>
    )
  if (b.phase === 'winner') { const won = b.takes[b.winner!]!.by === me.id; return <LookUp title={won ? 'You win the scene!' : \`\${findPlayer(players, b.takes[b.winner!]!.by!).name} wins it\`}>{b.takes[b.winner!]!.noises.join(' + ')}</LookUp> }
  if (b.phase === 'play') return <LookUp title="On air">Listen to the big screen.</LookUp>
  return <LookUp title={producer ? 'You are the producer' : b.phase === 'mix' ? 'Sent!' : 'Stand by'}>{b.phase === 'mix' ? (producer ? 'The others are picking their noises.' : 'Waiting for the other noises.') : b.phase === 'judge' ? \`\${boss} is choosing the best pair.\` : \`\${boss} is picking a scene.\`}</LookUp>
}
`;export{e as default};