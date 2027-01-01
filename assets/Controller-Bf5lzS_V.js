var e=`import { useState } from 'react'
import { plural } from '../../../shared/game'
import { colourOf } from '../../../shared/protocol'
import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { BASE, CENTER, holeOf, STARS, TRACK, ways, type Action, type Public, type Way } from './engine'
import { Die, Marble, placeOf, star, Table, Trail, CREAM, RED } from './pieces'

type P = ControllerProps<Public, object, Action>
export function Controller(p: P) { return <Turn key={\`\${p.board.rolls}-\${p.board.phase}-\${p.board.turn}\`} {...p} /> }
function Turn({ board: b, me, players, legal, myTurn, busy, act }: P) {
  const mine = b.marbles[me.id]!
  const arm = b.arms[me.id]!
  const moving = myTurn && b.phase === 'move'
  const options = moving ? ways(mine, b.die!) : []
  const [pick, setPick] = useState<number | null>(options.length === 1 ? 0 : null)
  const way = pick === null ? null : options[pick]
  const name = (id: string) => (id === me.id ? 'you' : findPlayer(players, id).name)
  const victim = (w: Way) => { const h = holeOf(arm, w.to); return h === null ? undefined : b.order.find((o) => o !== me.id && b.marbles[o]!.some((at) => holeOf(b.arms[o]!, at) === h)) }
  const says = (w: Way): string => {
    const from = mine[w.marble]!
    if (from === BASE) return 'Start a marble'
    if (w.to === CENTER) return 'Drop into the Center'
    if (from === CENTER) { const k = STARS.indexOf(w.to); return k === 5 ? 'Out, next to Home' : \`Out, \${plural(5 - k, 'star')} from Home\` }
    const hops = w.path.filter((p, i) => STARS.includes(p) && p - (i ? w.path[i - 1]! : from) === 14).length
    const then = w.path.length - hops
    if (hops) return \`\${plural(hops, 'star')}\${then ? \`, then \${then}\` : ''}\`
    if (w.to >= TRACK) return from >= TRACK ? 'Move up in Home' : 'Bring it Home'
    return \`Move \${b.die}\${STARS.includes(w.to) ? ', onto a star' : ''}\`
  }
  const off = (4 - b.config.marbles) / 2
  const rolling = myTurn && b.phase === 'roll'
  const seats = Object.fromEntries(b.order.map((id) => [b.arms[id]!, findPlayer(players, id)]))
  return (
    <div className="flex flex-1 flex-col gap-2">
      {!rolling && <svg viewBox="-500 -500 1000 1040" className="mx-auto min-h-0 w-full" style={{ maxHeight: moving ? (options.length > 6 ? '9rem' : options.length > 3 ? '11.5rem' : '15.5rem') : '19rem' }} role="img" aria-label="The table, with your arm at the bottom">
        <g transform={\`rotate(\${-arm * 60})\`}><Table seats={seats} marbles={b.config.marbles} plain />
          {way && <Trail arm={arm} from={mine[way.marble]!} marble={way.marble + off} way={way} colour={colourOf(me.colour).hex} />}
          {b.order.flatMap((id) => b.marbles[id]!.map((at, i) => { const p = placeOf(b.arms[id]!, at, i + off); return <g key={\`\${id}\${i}\`} transform={\`translate(\${p.x} \${p.y}) rotate(\${arm * 60})\`}><Marble p={findPlayer(players, id)} r={id === me.id ? 31 : 25} {...(moving && id === me.id ? { tag: i + 1 } : {})} /></g> }))}
        </g>
      </svg>}
      {rolling && <div className="my-auto grid justify-items-center gap-4"><svg viewBox="-160 -160 320 320" className="h-56 w-56"><path d={star(150, 0.74)} fill={RED} stroke={CREAM} strokeWidth="6" strokeLinejoin="round" /><Die face={null} size={120} /></svg><p className="text-center text-lg">{b.tally![me.id]}{b.mover !== me.id && <span className="block font-bold text-(--color-gold)">This roll is for {name(b.mover)}</span>}</p></div>}
      <div className="mt-auto grid gap-2">
        {rolling ? <button data-move className="btn btn-main w-full py-5 text-2xl" disabled={busy} onClick={() => act({ type: 'roll' })}>Roll the die</button>
          : myTurn && b.phase === 'choose' ? <><p className="text-center text-lg font-bold" role="status">All your marbles are Home! Who is this roll for?</p>{legal.map((a) => a.type === 'for' && <button key={a.player} data-move className="btn btn-main w-full py-3.5" disabled={busy} onClick={() => act(a)}>Roll for {name(a.player)}</button>)}</>
            : moving ? <>
              <div className="flex items-center justify-center gap-2.5" role="status"><svg viewBox="-54 -54 108 114" className="h-11 w-11"><Die face={b.die} /></svg><p className="text-lg font-bold">{options.length > 1 ? 'Choose a move' : 'Your only move'}</p></div>
              <div className={\`grid gap-1.5 \${options.length > 3 ? 'grid-cols-2' : ''}\`}>{options.map((w, i) => { const v = victim(w); return <button key={i} type="button" data-choice aria-pressed={pick === i} onClick={() => setPick(i)} className="flex min-h-11 items-center gap-2 rounded-xl px-2.5 py-1 text-left leading-tight" style={{ background: 'var(--row)', boxShadow: pick === i ? '0 0 0 3px #fff' : undefined }}><svg viewBox="-24 -24 48 50" className="h-9 w-9 shrink-0"><Marble p={me} tag={w.marble + 1} /></svg><span className={options.length > 3 ? 'text-sm font-bold' : 'font-bold'}>{says(w)}{v && <span className="block text-sm text-(--color-gold)">{findPlayer(players, v).name} goes back</span>}</span></button> })}</div>
              <button data-move className="btn btn-main w-full !whitespace-normal py-3 text-lg leading-tight" disabled={!way || busy} onClick={() => way && act({ type: 'move', marble: way.marble, to: way.to })}>{way ? \`\${says(way)}, marble \${way.marble + 1}\` : 'Tap a move'}</button>
            </>
              : <div className="grid min-h-20 content-center gap-1">{b.last && <p className="text-center text-sm">{b.last.text}</p>}<Waiting>{b.phase === 'done' ? 'Look at the TV.' : \`\${findPlayer(players, b.phase === 'move' ? b.mover : b.turn).name} is \${b.phase === 'move' ? 'choosing a marble' : 'about to roll'}.\`}</Waiting></div>}
      </div>
    </div>
  )
}
`;export{e as default};