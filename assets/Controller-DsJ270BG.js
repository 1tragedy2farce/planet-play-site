var e=`import { Ask, LookUp, Pick, Skip, TimeBar, Write } from '../../party/Phone'
import type { ControllerProps } from '../../views'
import { LIMITS, type Action, type Private, type Public } from './engine'

export function Controller({ board: b, mine, me, myTurn, busy, act, clock }: ControllerProps<Public, Private, Action>) {
  const [meaning, twin] = b.entry
  if (b.phase === 'write' && myTurn) {
    const [over, ask, label] = b.part === 'definition' ? [\`A new \${b.kind}\`, b.word, 'It means…'] : b.part === 'synonym' ? [\`\${b.word}: \${meaning?.text ?? ''}\`, 'Coin a new word that means the same', 'A word nobody has heard'] : [\`\${twin?.text ?? b.word}: \${meaning?.text ?? ''}\`, \`Use “\${twin?.text ?? b.word}” in a sentence\`, 'Your sentence']
    return <div className="flex flex-1 flex-col gap-4"><TimeBar clock={clock} /><Ask over={over}>{ask}</Ask><Write key={b.step} label={label!} max={LIMITS[b.part]} button="Send to the editors" busy={busy} clock={clock} onSend={(text) => act({ type: 'write', text })} under={<Skip busy={busy} onClick={() => act({ type: 'skip' })} />} /></div>
  }
  if (b.phase === 'vote' && myTurn) return <div className="flex flex-1 flex-col gap-3"><TimeBar clock={clock} /><Ask small over={b.part === 'definition' ? b.word : meaning?.text}>Which one goes in the dictionary?</Ask><Pick busy={busy} options={b.drafts.map((d, i) => ({ value: i, text: d.text, off: mine.own === i && 'Yours' }))} onPick={(draft) => act({ type: 'vote', draft })} /></div>
  if (b.phase === 'result') { const d = b.drafts[mine.own]; return <LookUp title={d?.points ? \`+\${d.points.toLocaleString('en-US')}\` : 'It is official'}>{b.winner !== null && b.drafts[b.winner]?.by === me.id ? 'Yours goes in the dictionary!' : b.winner !== null && <>“{b.drafts[b.winner]?.text}” goes in the dictionary.</>}</LookUp> }
  if (b.phase === 'entry') return <LookUp title={b.word}>{meaning?.text}</LookUp>
  return <LookUp title={b.phase === 'write' ? 'Sent' : myTurn ? '' : 'Voted'}>Waiting for the others.</LookUp>
}
`;export{e as default};