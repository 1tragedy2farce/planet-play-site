var e=`import { useState } from 'react'
import { Pad } from '../../party/Pad'
import { Ask, Heart, LookUp, Skip, TimeBar, Write } from '../../party/Phone'
import { findPlayer, type ControllerProps } from '../../views'
import { CHARCOAL, MAX_TITLE, type Action, type Private, type Public } from './engine'

export function Controller({ board: b, mine, me, players, myTurn, busy, act, clock }: ControllerProps<Public, Private, Action>) {
  const [speed, setSpeed] = useState(1)
  const [double, setDouble] = useState(false)
  const [trace, setTrace] = useState(0)
  const pens = [CHARCOAL, b.tints[me.id] ?? '#d0402b', ...(b.moving && b.phase === 'draw' ? [b.thirds[me.id] ?? '#1f6fb2'] : [])]
  const artist = b.piece?.artist === me.id
  const skip = <Skip busy={busy} onClick={() => act({ type: 'skip' })}>Skip</Skip>
  if (b.phase === 'draw' && myTurn && mine.first)
    return (
      <div className="flex flex-1 flex-col"><TimeBar clock={clock} />
        <Pad key={\`\${b.step}second\${trace}\`} pens={pens} paper="#fdf7e6" button="Hang it up" busy={busy} clock={clock} faint={trace ? null : mine.first} start={trace ? mine.first : undefined} onSend={(drawing) => act({ type: 'draw', drawing, speed })}
          under={<button type="button" data-choice className="btn btn-ghost !px-3 !py-2" aria-pressed={!!trace} onClick={() => setTrace(trace ? 0 : 1)}>{trace ? 'Blank sheet' : 'Copy 1st'}</button>}>
          <Ask small over={mine.phrase}>Now the second frame</Ask>
          <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Speed"><span className="mr-1 text-(--soft)">Speed</span>{['Slow', 'Medium', 'Fast'].map((label, i) => <button key={label} type="button" data-choice role="radio" aria-checked={speed === i} className="h-9 rounded-full px-3 font-semibold" style={{ background: speed === i ? 'var(--color-gold)' : 'var(--chip)', color: speed === i ? 'var(--ink)' : '#fff' }} onClick={() => setSpeed(i)}>{label}</button>)}</div>
        </Pad>
      </div>
    )
  if ((b.phase === 'portrait' || b.phase === 'draw') && myTurn)
    return (
      <div className="flex flex-1 flex-col"><TimeBar clock={clock} />
        <Pad key={b.step} pens={pens} paper="#fdf7e6" button={b.moving && b.phase === 'draw' ? 'Next frame' : 'Hang it up'} busy={busy} clock={clock} onSend={(drawing) => act({ type: 'draw', drawing })} under={skip}>
          <Ask small over={b.phase === 'draw' ? 'Draw this' : undefined}>{b.phase === 'draw' ? mine.phrase : 'Draw yourself'}</Ask>
        </Pad>
      </div>
    )
  if (b.phase === 'title' && myTurn && b.friends)
    return (
      <div className="flex flex-1 flex-col gap-4"><TimeBar clock={clock} />
        <Ask over="Look at the picture on the big screen">Invent a title with somebody’s name in it</Ask>
        <Write key={b.step} label="Your made-up title" max={MAX_TITLE} button="Send title" busy={busy} clock={clock} onSend={(text) => act({ type: 'title', text })} under={skip} />
      </div>
    )
  if (b.phase === 'title' && myTurn)
    return (
      <div className="flex flex-1 flex-col gap-4"><TimeBar clock={clock} />
        <Ask over="Look at the picture on the big screen">Invent a title that could be the real one</Ask>
        <Write key={b.step} label="Your made-up title" max={MAX_TITLE} button="Send title" busy={busy} clock={clock} onSend={(text) => act({ type: 'title', text })} under={skip} />
      </div>
    )
  if (b.phase === 'pick' && b.bluff)
    return (
      <div className="flex flex-1 flex-col gap-3"><TimeBar clock={clock} />
        <Ask small>{myTurn ? 'Which title is real?' : artist ? 'Your picture. Like the titles you enjoy.' : 'Locked in. Like the titles you enjoy.'}</Ask>
        {myTurn && mine.canDouble && <button type="button" data-choice role="switch" aria-checked={double} className="flex w-full items-center gap-3 rounded-2xl px-4 py-2.5 text-left" style={{ background: double ? 'var(--color-gold)' : 'var(--chip)', color: double ? 'var(--ink)' : '#fff' }} onClick={() => setDouble(!double)}><span className="grid h-10 w-14 shrink-0 place-items-center rounded-lg bg-black/25 font-display font-bold">×2</span><span className="leading-tight"><b>{double ? 'Doubling down' : 'Double down?'}</b><span className="block text-sm">Once a round. Wrong picks pay the writer double.</span></span></button>}
        <div className="grid gap-2.5">
          {b.bluff.options.map((o, i) => {
            const own = mine.own === i
            return (
              <div key={i} className="flex items-center gap-2">
                <button data-move className="min-w-0 flex-1 rounded-xl px-4 py-2.5 text-left text-2xl leading-tight shadow-md [overflow-wrap:anywhere] disabled:opacity-60" style={{ background: '#fdf7e6', color: '#2f1b14', boxShadow: mine.pick === i ? '0 0 0 4px var(--color-gold)' : undefined }} disabled={!myTurn || busy || own} onClick={() => { act({ type: 'pick', option: i, ...(double && mine.canDouble ? { double: true } : {}) }); setDouble(false) }}>{o.text}{own && <span className="block font-body text-sm font-semibold">Your title</span>}</button>
                {!myTurn && !own && <Heart on={mine.likes.includes(i)} label={\`Like \${o.text}\`} onClick={() => act({ type: 'like', option: i })} />}
              </div>
            )
          })}
        </div>
      </div>
    )
  if (b.phase === 'title' && artist) return <LookUp title="That one is yours">Keep a straight face while the others think of titles.</LookUp>
  if (b.phase === 'reveal') return <LookUp title={b.gained[me.id] ? \`+\${b.gained[me.id]!.toLocaleString('en-US')}\` : 'Look up'}>{b.gained[me.id] ? 'points for you' : 'The titles are being turned over on the big screen.'}</LookUp>
  if (b.phase === 'scores') return <LookUp title={\`\${b.scores[me.id]!.toLocaleString('en-US')} points\`}>The next round starts in a moment.</LookUp>
  return <LookUp title="Lovely work">Waiting for {b.order.filter((id) => !b.done.includes(id) && id !== b.piece?.artist).map((id) => findPlayer(players, id).name).join(', ') || 'the others'}.</LookUp>
}
`;export{e as default};