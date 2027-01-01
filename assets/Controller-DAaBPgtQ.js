var e=`import { Ask, Heart, LookUp, Pick, Skip, TimeBar, Write } from '../../party/Phone'
import { findPlayer, type ControllerProps } from '../../views'
import { MAX_LIE, type Action, type Private, type Public } from './engine'

export function Controller({ board: b, mine, me, players, myTurn, busy, act, clock }: ControllerProps<Public, Private, Action>) {
  if (b.phase === 'drawer' && myTurn) return <div className="flex flex-1 flex-col gap-4"><TimeBar clock={clock} /><Ask>Open a drawer</Ask><Pick busy={busy} options={b.drawers.map((text, value) => ({ value, text }))} onPick={(drawer) => act({ type: 'drawer', drawer })} /></div>
  if (b.phase === 'lie' && myTurn && b.fact)
    return (
      <div className="flex flex-1 flex-col gap-3"><TimeBar clock={clock} />
        <p className="rounded-2xl px-4 py-3 text-center text-lg leading-snug" style={{ background: '#f2e6c2', color: '#2a1a0d' }}>{mine.half ? b.fact.text.replace('____', mine.half) : b.fact.text}</p>
        <Write key={\`\${b.step}\${mine.half}\`} label={b.fact.gaps > 1 ? (mine.half ? 'Your lie for the second gap' : 'Your lie for the first gap') : b.fact.pair ? 'One lie for both' : 'Your lie'} max={MAX_LIE} button={b.fact.gaps > 1 && !mine.half ? 'Next gap' : 'Tell this lie'} busy={busy} clock={clock} onSend={(text) => act({ type: 'lie', text })} under={mine.help
          ? <div className="grid gap-2"><p className="text-center text-(--soft)">Or tell one of these</p><Pick busy={busy} options={mine.help.map((text) => ({ value: text, text }))} onPick={(text) => act({ type: 'lie', text })} /></div>
          : <div className="flex justify-center gap-2"><button type="button" className="btn btn-soft !py-2.5" disabled={busy} onClick={() => act({ type: 'help' })}>Lie for me</button><Skip busy={busy} onClick={() => act({ type: 'skip' })}>Skip</Skip></div>} />
      </div>
    )
  if (b.phase === 'pick' && b.bluff)
    return (
      <div className="flex flex-1 flex-col gap-2.5"><TimeBar clock={clock} />
        <Ask small>{myTurn ? 'Find the truth' : 'Locked in. Like the best fibs.'}</Ask>
        {b.bluff.options.map((o, i) => {
          const own = mine.own === i
          const out = mine.left && !mine.left.includes(i)
          return (
            <div key={i} className="flex items-center gap-2">
              <button data-move disabled={!myTurn || busy || own || !!out} onClick={() => act({ type: 'pick', option: i })} className="min-w-0 flex-1 rounded-xl px-4 py-2.5 text-left text-lg leading-snug [overflow-wrap:anywhere] disabled:opacity-55" style={{ background: '#f2e6c2', color: '#2a1a0d', textDecoration: out ? 'line-through' : undefined, boxShadow: mine.pick === i ? '0 0 0 4px var(--color-gold)' : undefined }}>{o.text}{own && <span className="block font-body text-sm font-semibold">Your fib</span>}</button>
              {!myTurn && !own && <Heart on={mine.likes.includes(i)} label={\`Like \${o.text}\`} onClick={() => act({ type: 'like', option: i })} />}
            </div>
          )
        })}
        {myTurn && mine.canZap && <button data-move className="btn btn-line mt-auto w-full" disabled={busy} onClick={() => act({ type: 'x-ray' })}>Use your X-ray (once a game)</button>}
      </div>
    )
  if (b.phase === 'reveal') { const g = b.gained[me.id]; return <LookUp title={g ? \`\${g > 0 ? '+' : ''}\${g.toLocaleString('en-US')}\` : 'Look up'}>{b.fact?.truth ? <>The truth was <b className="text-gold">{b.fact.truth}</b>.</> : 'The fibs are coming off the wall.'}</LookUp> }
  if (b.phase === 'break') return <LookUp title={b.round === 3 ? 'One last question' : 'Round 2'}>Points are {b.round === 3 ? 'tripled' : 'doubled'} from here.</LookUp>
  return <LookUp title={b.phase === 'drawer' ? 'Stand by' : 'What a story'}>{b.phase === 'drawer' ? \`\${findPlayer(players, b.chooser).name} is choosing a drawer.\` : 'Waiting for the other fibs.'}</LookUp>
}
`;export{e as default};