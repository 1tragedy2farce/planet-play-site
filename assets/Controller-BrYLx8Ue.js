var e=`import { useState } from 'react'
import { colourOf } from '../../../shared/protocol'
import { Counter, Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { ARROWS, carried, FIXED, push, reach, spin, TREASURES, walk, type Action, type Private, type Public } from './engine'
import { Arrow, arrowAt, Hedge, mid, MOON, NIGHT, Treasure } from './pieces'

const PAD = 52
const pct = (n: number) => \`\${(n / (700 + PAD * 2)) * 100}%\`
/** The same garden as on the TV. First choose an arrow and turn the tile, and see how the maze would look. Then walk. */
export function Controller(p: ControllerProps<Public, Private, Action>) { return <Turn key={\`\${p.board.turns}-\${p.board.phase}\`} {...p} /> }
function Turn({ board: b, mine, me, players, myTurn, busy, act }: ControllerProps<Public, Private, Action>) {
  const [arrow, setArrow] = useState<number | null>(null)
  const [turn, setTurn] = useState(0)
  const [to, setTo] = useState<number | null>(null)
  const can = myTurn && !busy
  const sliding = myTurn && b.phase === 'slide'
  const walking = myTurn && b.phase === 'walk'
  const ways = spin(b.spare.ways, turn)
  const tried = sliding && arrow !== null
  const grid = tried ? push(b.grid, { ...b.spare, ways }, arrow).grid : b.grid
  const at = (id: string) => (tried ? carried(b.at[id]!, arrow) : b.at[id]!)
  const open = tried || walking ? reach(grid, at(me.id)) : null
  const goal = mine.cards.length ? null : b.home[me.id]!
  const wanted = (c: number) => mine.cards.includes(grid[c]!.item) || c === goal
  const near = !!open && [...open.keys()].some(wanted)
  const path = to === null ? null : walk(b.grid, b.at[me.id]!, to)
  const homes = Object.fromEntries(b.order.map((id) => [b.home[id]!, colourOf(findPlayer(players, id).colour).hex]))
  const prize = to !== null && mine.cards.includes(b.grid[to]!.item) ? TREASURES[b.grid[to]!.item] : null
  const box = 700 + PAD * 2
  const legalTurn = (t: number) => { let n = (t + 1) % 4; if (b.spare.ways === 5 || b.spare.ways === 10) n = (t + 1) % 2; return n }
  return (
    <div className="flex flex-1 flex-col gap-1.5">
      <div className="flex min-h-14 items-center justify-center gap-3">
        {mine.cards.slice(0, 1).map((n) => <svg key={n} viewBox="-50 -50 100 100" className="h-14 w-14 shrink-0" role="img" aria-label={TREASURES[n]}><rect x="-47" y="-47" width="94" height="94" rx="14" fill="#FFF8E6" stroke={MOON} strokeWidth="5" /><Treasure n={n} /></svg>)}
        <div><p className="text-xs font-bold text-(--color-gold)">{b.winner ? 'The end' : mine.cards.length ? \`\${b.found[me.id]!.length} found, \${b.left[me.id]} to go\` : 'You have them all'}</p><p className="font-bold leading-tight" role="status">{b.winner ? \`\${findPlayer(players, b.winner).name} is home\` : !mine.cards.length ? 'Now go home to your corner' : mine.cards.length > 1 ? \`Find any of your \${mine.cards.length}\` : \`Find: \${TREASURES[mine.cards[0]!]}\`}</p></div>
      </div>
      <div className="relative -mx-3 aspect-square self-stretch">
        <svg viewBox={\`\${-PAD} \${-PAD} \${box} \${box}\`} className="absolute inset-0 h-full w-full">
          <rect x="-4" y="-4" width="708" height="708" fill="#0d2417" />
          {sliding && Array.from({ length: ARROWS }, (_, a) => { const p = arrowAt(a, 27); return a === b.closed ? null : <g key={a} transform={\`translate(\${p.x} \${p.y}) rotate(\${p.turn}) scale(1.35)\`}><Arrow fill={a === arrow ? '#E0612F' : MOON} /></g> })}
          {grid.map((t, c) => { const p = mid(c); return <g key={c} transform={\`translate(\${p.x} \${p.y})\`} opacity={open && !open.has(c) ? 0.42 : 1}><Hedge ways={t.ways} item={t.item} fixed={FIXED[c] !== undefined} home={homes[c]} marked={mine.cards.includes(t.item)} /></g> })}
          {path && path.length > 1 && <path d={\`M\${path.map((c) => \`\${mid(c).x} \${mid(c).y}\`).join('L')}\`} fill="none" stroke="#E0612F" strokeWidth="13" strokeLinejoin="round" strokeLinecap="round" />}
          {b.order.map((id) => { const c = to !== null && id === me.id ? to : at(id); const p = mid(c); return <g key={id} transform={\`translate(\${p.x + (id === me.id ? 0 : 14)} \${p.y - (id === me.id ? 0 : 14)})\`}>{id === me.id && <circle r="42" fill="none" stroke="#fff" strokeWidth="8" />}<Counter p={findPlayer(players, id)} r={id === me.id ? 33 : 24} fill={NIGHT} /></g> })}
        </svg>
        {sliding && Array.from({ length: ARROWS }, (_, a) => { if (a === b.closed) return null; const p = arrowAt(a, 10); const flat = a % 6 < 3; const [w, h] = flat ? [150, 84] : [84, 150]; return <button key={a} type="button" data-choice disabled={!can} aria-pressed={arrow === a} aria-label={\`Arrow \${a + 1}\`} onClick={() => setArrow(a)} className="absolute" style={{ left: pct(p.x + PAD - w / 2), top: pct(p.y + PAD - h / 2), width: pct(w), height: pct(h) }} /> })}
        {walking && [...open!.keys()].map((c) => { const p = mid(c); return <button key={c} type="button" data-choice disabled={!can} aria-pressed={to === c} aria-label={\`Square \${(c % 7) + 1}, \${Math.floor(c / 7) + 1}\${wanted(c) ? ', what you are looking for' : ''}\`} onClick={() => setTo(c)} className="absolute" style={{ left: pct(p.x + PAD - 50), top: pct(p.y + PAD - 50), width: pct(100), height: pct(100) }} /> })}
      </div>
      <div className="mt-auto grid min-h-20 content-end">
        {sliding ? <div className="flex items-stretch gap-2">
          <button type="button" data-choice className="btn btn-line shrink-0 flex-col !gap-0.5 !px-3 py-1.5 text-sm" disabled={!can} onClick={() => setTurn(legalTurn)}><svg viewBox="-52 -52 104 104" className="h-12 w-12"><Hedge ways={ways} item={b.spare.item} marked={mine.cards.includes(b.spare.item)} /></svg>Turn it</button>
          <button data-move className="btn btn-main min-w-0 flex-1 flex-col !gap-0.5 !whitespace-normal py-2 text-lg leading-tight" disabled={arrow === null || busy} onClick={() => arrow !== null && act({ type: 'slide', arrow, turn })}>{arrow === null ? 'Tap an arrow' : 'Push it in'}{arrow !== null && <span className="block text-sm font-normal">{near ? (goal === null ? 'You can reach your treasure!' : 'You can get home!') : 'The bright squares are in reach'}</span>}</button>
        </div>
          : walking ? <button data-move className="btn btn-main w-full flex-col !gap-0.5 !whitespace-normal py-3 text-lg leading-tight" disabled={busy} onClick={() => act({ type: 'go', to: to ?? b.at[me.id]! })}>{to === null || to === b.at[me.id] ? (prize ? \`Take it: \${prize}\` : 'Stay here') : prize ? \`Take it: \${prize}\` : to === goal ? 'Go home and win' : 'Walk here'}{to === null && <span className="block text-sm font-normal">Or tap a bright square to walk</span>}</button>
            : <Waiting>{b.winner ? 'Look at the TV.' : \`\${findPlayer(players, b.turn).name} \${b.phase === 'slide' ? 'is moving the maze' : 'is walking'}.\`}</Waiting>}
      </div>
    </div>
  )
}
`;export{e as default};