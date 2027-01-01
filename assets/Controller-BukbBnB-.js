var e=`import { useState } from 'react'
import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { CELLS, type Action, type Public } from './engine'
import { GODS, type God } from './gods'
import { Building, corner, H, Halo, Sign, stand, Terrace, W, Worker } from './pieces'

type Props = ControllerProps<Public, object, Action>
const FULL = { w: 5 * W + 68, h: 5 * H + 140 }
export function Controller(p: Props) { return <Turn key={\`\${p.board.phase}-\${p.board.turns}-\${p.board.turn}-\${p.board.last?.n ?? 0}-\${p.board.offer.length}-\${p.board.now.stage}\`} {...p} /> }
/** Tap a Worker, then a space. The buttons name everything that can be done there. */
function Turn({ board: b, me, players, legal, myTurn, busy, act }: Props) {
  const acts = legal.filter((a) => a.type !== 'end')
  const movers = [...new Set(acts.flatMap((a) => ('worker' in a ? [a.worker] : [])))]
  const [picked, setPicked] = useState<number | null>(null)
  const [at, setAt] = useState<number | null>(null)
  const [god, setGod] = useState<God | null>(null)
  const can = myTurn && !busy
  const name = (id: string) => findPlayer(players, id).name
  const side = (team: number) => b.order.filter((id) => b.team[id] === team).map((id) => findPlayer(players, id))
  const worker = movers.length === 1 ? movers[0]! : picked
  const spaceOf = (a: Action): number | null => (a.type === 'place' || a.type === 'build' || a.type === 'raze' ? a.at : a.type === 'move' ? a.to : a.type === 'force' ? b.workers[a.victim]!.at : null)
  const open = acts.filter((a) => !('worker' in a) || a.worker === worker)
  const spaces = [...new Set(open.flatMap((a) => spaceOf(a) ?? []))]
  const here = at === null ? [] : open.filter((a) => spaceOf(a) === at)
  const end = legal.some((a) => a.type === 'end')
  const own = b.gods[me.id]
  const label = (a: Action) => {
    const t = at === null ? null : b.towers[at]!
    switch (a.type) {
      case 'place': return 'Put a Worker here'
      case 'move': { const foe = b.workers.find((w) => w.at === a.to); return foe ? (own === 'apollo' ? 'Swap places' : 'Push them back') : t!.level === 3 ? 'Move up to level 3!' : t!.level > b.towers[b.workers[a.worker]!.at]!.level ? \`Move up to level \${t!.level}\` : 'Move here' }
      case 'build': return a.dome ? 'Build a dome' : \`Build level \${t!.level + 1}\`
      case 'force': return 'Move them across'
      case 'raze': return 'Take this block away'
      default: return ''
    }
  }
  const tap = (c: number) => {
    const w = b.workers.findIndex((x) => x.at === c)
    if (movers.includes(w) && w !== worker) { setPicked(w); setAt(null) } else if (spaces.includes(c)) setAt(c)
  }
  const line = b.phase === 'done' ? (b.winner === b.team[me.id] ? 'You win!' : 'The game is over')
    : b.out.includes(me.id) ? 'You are out'
      : !myTurn ? (own ? \`You play with \${GODS[own].name}\` : 'Move up to level 3 to win')
        : b.phase === 'offer' ? \`Offer \${b.need - b.offer.length} more God Powers\` : b.phase === 'choose' ? 'Choose your God Power' : b.phase === 'starter' ? 'Who is the Start Player?' : b.phase === 'place' ? 'Place a Worker'
          : b.now.stage === 'move' ? (worker === null ? 'Tap one of your Workers' : acts.some((a) => a.type === 'build') ? 'Move, or build first' : 'Move to a bright space') : b.now.stage === 'again' ? 'Move again, or build' : b.now.stage === 'build' ? 'Now build next to your Worker' : acts.some((a) => a.type === 'raze') ? 'You may take a block away' : 'You may build again'
  const gods = b.phase === 'offer' ? legal.flatMap((a) => (a.type === 'offer' ? [a.god] : [])) : b.phase === 'choose' ? b.offer : []
  return (
    <div className="flex flex-1 flex-col gap-2">
      <p className="text-center font-bold leading-tight" role="status">{line}</p>
      {b.phase === 'offer' || b.phase === 'choose' ? (
        <div className="grid min-h-0 flex-1 content-start gap-2">
          {myTurn && b.phase === 'offer' ? <div className="grid grid-cols-3 gap-1.5">{gods.map((g) => <button key={g} type="button" data-choice aria-pressed={god === g} onClick={() => setGod(g)} className={\`btn \${god === g ? 'btn-soft' : 'btn-line'} !px-1 py-1.5 text-xs\`}>{GODS[g].name}</button>)}</div>
            : b.offer.map((g) => { const body = <><svg viewBox="-34 -34 68 68" className="h-11 w-11 shrink-0"><Sign god={g} /></svg><span className="text-left text-sm font-normal leading-tight"><b className="block text-(--color-gold)">{GODS[g].name}</b>{GODS[g].power}</span></>; return myTurn && b.phase === 'choose' ? <button key={g} type="button" data-choice aria-pressed={god === g} onClick={() => setGod(g)} className={\`flex items-center gap-2 rounded-xl border-2 p-2 \${god === g ? 'border-(--color-gold) bg-(--quiet)' : 'border-(--edge) bg-(--chip)'}\`}>{body}</button> : <div key={g} className="flex items-center gap-2 rounded-xl bg-(--chip) p-2">{body}</div> })}
        </div>
      ) : (
        <div className="relative -mx-2.5" style={{ aspectRatio: \`\${FULL.w}/\${FULL.h}\` }}>
          <svg viewBox={\`-34 -72 \${FULL.w} \${FULL.h}\`} className="absolute inset-0 h-full w-full">
            <Terrace>
              {b.towers.map((t, c) => <g key={c} transform={\`translate(\${corner(c).x} \${corner(c).y})\`}><Building t={t} /></g>)}
              {can && spaces.map((c) => <Halo key={c} c={c} t={b.towers[c]!} on={at === c} />)}
              {b.workers.map((w, i) => { if (w.at < 0) return null; const { x, y } = stand(w.at, b.towers[w.at]!); const ready = can && movers.includes(i); return <g key={i} transform={\`translate(\${x} \${y}) scale(1.12)\`}>{ready && <ellipse cy="2" rx="46" ry="19" fill={i === worker ? '#FFD88A' : '#ffffff80'} stroke="#fff" strokeWidth="6" />}<Worker who={side(w.team)} /></g> })}
            </Terrace>
          </svg>
          {can && Array.from({ length: CELLS }, (_, c) => { const w = b.workers.findIndex((x) => x.at === c); const worked = movers.includes(w) && movers.length > 1 && w !== worker; if (!worked && !spaces.includes(c)) return null; const { x, y } = corner(c); return <button key={c} type="button" data-choice aria-pressed={at === c} aria-label={\`\${worked ? 'Your Worker on' : 'Space'} row \${Math.floor(c / 5) + 1}, column \${(c % 5) + 1}\`} onClick={() => tap(c)} className="absolute" style={{ left: \`\${((x + 34) / FULL.w) * 100}%\`, top: \`\${((y + 72 - b.towers[c]!.level * 20) / FULL.h) * 100}%\`, width: \`\${(W / FULL.w) * 100}%\`, height: \`\${(H / FULL.h) * 100}%\` }} /> })}
        </div>
      )}
      <div className="mt-auto grid gap-2">
        {b.phase === 'offer' && myTurn && god && <p className="text-center text-sm leading-tight"><b className="text-(--color-gold)">{GODS[god].name}, {GODS[god].title}.</b> {GODS[god].power}</p>}
        {own && b.phase !== 'choose' && !b.out.includes(me.id) && b.phase !== 'done' && <div className="flex items-center gap-2 rounded-xl bg-(--chip) px-2 py-1"><svg viewBox="-34 -34 68 68" className="h-9 w-9 shrink-0"><Sign god={own} /></svg><p className="text-xs leading-tight"><b className="text-(--color-gold)">{GODS[own].name}, {GODS[own].when.toLowerCase()}.</b> {GODS[own].power}</p></div>}
        {!myTurn ? <Waiting>{b.phase === 'done' ? 'Look at the TV.' : \`\${name(b.turn)} is \${b.phase === 'play' ? (b.now.stage === 'move' ? 'thinking' : 'building') : 'choosing'}.\`}</Waiting>
          : b.phase === 'offer' || b.phase === 'choose' ? <button data-move className="btn btn-main w-full py-3 text-lg" disabled={!god || busy} onClick={() => god && act({ type: b.phase === 'offer' ? 'offer' : 'choose', god })}>{god ? \`\${b.phase === 'offer' ? 'Offer' : 'Play with'} \${GODS[god].name}\` : 'Tap a god'}</button>
            : b.phase === 'starter' ? <div className="grid grid-cols-2 gap-2">{b.order.map((id) => <button key={id} data-move className="btn btn-main min-w-0 py-3" disabled={busy} onClick={() => act({ type: 'starter', id })}><span className="truncate">{id === me.id ? 'Me' : name(id)}</span></button>)}</div>
              : <div className="grid auto-cols-fr grid-flow-col gap-2">
                {end && <button data-move className="btn btn-line py-3" disabled={busy} onClick={() => act({ type: 'end' })}>End my turn</button>}
                {here.map((a) => <button key={label(a)} data-move className={\`btn \${a.type === 'build' && a.dome && here.length > 1 ? 'btn-soft' : 'btn-main'} py-3 !whitespace-normal leading-tight\`} disabled={busy} onClick={() => act(a)}>{label(a)}</button>)}
                {!here.length && <button className="btn btn-main !whitespace-normal !px-2 py-3 leading-tight" disabled>{worker === null && movers.length > 1 ? 'Tap a Worker' : 'Tap a bright space'}</button>}
              </div>}
      </div>
    </div>
  )
}
`;export{e as default};