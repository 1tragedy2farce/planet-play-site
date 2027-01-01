var e=`import { useEffect, useRef, useState, type ReactNode } from 'react'
import { plural } from '../../../shared/game'
import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { JOB, regions, worth, xy, type Action, type Public } from './engine'
import { anchor, extent, Land, Meeple } from './pieces'
import { TILES } from './tiles'

type Props = ControllerProps<Public, unknown, Action>
export function Controller(p: Props) { return <Turn key={\`\${p.board.turns}-\${p.board.phase}\`} {...p} /> }
/** First where the tile goes and which way round, then who stays there. */
function Turn({ board: b, me, players, legal, myTurn, busy, act }: Props) {
  const [at, setAt] = useState<string | null>(null)
  const [way, setWay] = useState(0)
  const [pick, setPick] = useState<string | null>(null)
  const [near, setNear] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const over = b.phase === 'done', can = myTurn && !busy, mine = b.meeples[me.id], keys = Object.keys(b.board)
  const spots = myTurn && b.phase === 'tile' ? b.spots : [], e = extent([...keys, ...spots]), px = Math.max(300 / e.w, near ? 74 : 44), size = Math.min(px, 96), focus = spots.length ? null : b.last?.at
  const ways = at === null ? [] : legal.flatMap((a) => (a.type === 'place' && a.at === at ? [a.turns] : [])), turns = ways.length ? ways[way % ways.length]! : 0
  useEffect(() => { const el = box.current; if (!el) return; const [x, y] = focus ? xy(focus) : [e.x + e.w / 2, e.y + e.h / 2]; el.scrollTo((x - e.x + (focus ? 0.5 : 0)) * size - el.clientWidth / 2, (y - e.y + (focus ? 0.5 : 0)) * size - el.clientHeight / 2) }, [e.x, e.y, e.w, e.h, focus, size])
  const move = (label: ReactNode, a: Action | null, kind = 'btn-main') => <button data-move className={\`btn \${kind} w-full min-w-0 !px-2 py-3 !whitespace-normal leading-tight\`} disabled={!can || !a} onClick={() => a && act(a)}>{label}</button>
  const top = mine === undefined ? null : <div className="flex items-center justify-between rounded-xl bg-(--chip) px-3 py-1 text-sm font-bold"><span className="text-(--color-gold)">{plural(b.score[me.id]!, 'point')}</span><span className="flex items-center gap-1"><svg viewBox="-17 -26 34 44" className="h-6 w-5"><Meeple colour={me.colour} /></svg>{mine} left</span>{b.config.abbot && <span className={b.abbots[me.id] ? '' : 'opacity-40'}>Abbot {b.abbots[me.id] ? 'ready' : 'out'}</span>}<span>{plural(b.left, 'tile')}</span></div>
  if (myTurn && b.phase === 'meeple' && b.placed) {
    const l = b.board[b.placed]!, tile = TILES[l.t]!, all = regions(b.board), free = legal.flatMap((a) => (a.type === 'meeple' ? [a] : [])), chosen = free.find((a) => \`\${a.feature}\${a.abbot}\` === pick), back = legal.find((a) => a.type === 'abbot')
    const info = (i: number) => { const r = all.find((x) => x.cells.some(([k, j]) => k === b.placed && j === i))!; return r.kind === 'field' && !r.cities.length ? 'Scores at the end. It touches no city yet.' : r.kind === 'field' ? \`Scores at the end. It touches \${plural(r.cities.length, 'city', 'cities')}, \${r.cities.filter((c) => all.find((x) => x.id === c)!.done).length} completed.\` : r.kind === 'monastery' || r.kind === 'garden' ? \`\${plural(r.tiles - 1, 'tile')} of 8 around it.\` : r.done ? \`Complete: \${plural(worth(r, all), 'point')} right away.\` : \`The \${r.kind} has \${plural(r.tiles, 'tile')} and is still open.\` }
    return (
      <div className="flex flex-1 flex-col gap-2">
        {top}<p className="text-center font-bold leading-tight" role="status">{free.length ? 'Who stays on your tile?' : 'Nobody can stand here now'}</p>
        <div className="relative mx-auto aspect-square" style={{ width: 'min(100%, 40dvh)' }}>
          <svg viewBox="-54 -54 108 108" className="absolute inset-0 h-full w-full"><Land t={l.t} turns={l.turns} />{tile.features.map((f, i) => { const m = free.filter((a) => a.feature === i), on = chosen?.feature === i, q = anchor(l.t, l.turns, i); return m.length ? <g key={i} transform={\`translate(\${q.x} \${q.y})\`}>{on ? <g transform="scale(.8)"><Meeple colour={me.colour} abbot={chosen!.abbot} lying={f.kind === 'field'} /></g> : <circle r="10" fill="#081922cc" stroke="#F2C66B" strokeWidth="2.600" strokeDasharray="5 3" />}</g> : null })}</svg>
          {tile.features.map((f, i) => { const m = free.find((a) => a.feature === i), q = anchor(l.t, l.turns, i); return m ? <button key={i} type="button" data-choice aria-label={\`\${JOB[f.kind]} \${i + 1}\`} aria-pressed={chosen?.feature === i} onClick={() => setPick(pick === \`\${i}\${m.abbot}\` ? null : \`\${i}\${m.abbot}\`)} className="absolute h-12 w-12 -translate-1/2 rounded-full" style={{ left: \`\${((q.x + 54) / 108) * 100}%\`, top: \`\${((q.y + 54) / 108) * 100}%\` }} /> : null })}
        </div>
        <p className="min-h-10 text-center text-sm leading-tight text-(--soft)">{chosen ? info(chosen.feature) : free.length ? 'Tap a circle, or keep your meeples.' : ''}</p>
        <div className="mt-auto grid gap-2">
          {chosen && b.config.abbot && free.some((a) => a.feature === chosen.feature && a.abbot !== chosen.abbot) && <button type="button" data-choice aria-pressed={chosen.abbot} className="btn btn-soft w-full py-2 text-sm" onClick={() => setPick(\`\${chosen.feature}\${!chosen.abbot}\`)}>{chosen.abbot ? 'Use a meeple instead' : 'Use the abbot instead'}</button>}
          {move(chosen ? \`Place \${chosen.abbot ? 'the abbot' : \`a \${JOB[tile.features[chosen.feature]!.kind]}\`}\` : 'Tap a circle', chosen ?? null)}
          <div className={back ? 'grid grid-cols-2 gap-2' : 'grid'}>{back && move('Abbot home', back, 'btn-soft')}{move('No meeple', { type: 'skip' }, 'btn-line')}</div>
        </div>
      </div>
    )
  }
  return (
    <div className="flex flex-1 flex-col gap-2">
      {top}
      <p className="text-center font-bold leading-tight" role="status">{over ? 'The land is complete' : myTurn ? (at ? (ways.length > 1 ? 'Turn it if you like' : 'It fits one way here') : 'Tap a place for your tile') : 'The land so far'}</p>
      <div className="relative -mx-2.5">
        <div ref={box} className="overflow-auto rounded-xl border-2 border-(--edge) bg-(--row)" style={{ maxHeight: myTurn ? 'max(262px, 47dvh)' : 'max(330px, 58dvh)' }}>
          <div className="relative mx-auto" style={{ width: e.w * size, height: e.h * size }}>
            <svg viewBox={\`\${e.x * 100} \${e.y * 100} \${e.w * 100} \${e.h * 100}\`} className="absolute inset-0 h-full w-full">
              {keys.map((c) => { const [x, y] = xy(c), l = b.board[c]!, m = l.meeple, q = m && anchor(l.t, l.turns, m.feature); return <g key={c} transform={\`translate(\${x * 100 + 50} \${y * 100 + 50})\`}><Land t={l.t} turns={l.turns} />{c === b.last?.at && !over && <rect x="-47" y="-47" width="94" height="94" fill="none" stroke="#fff" strokeWidth="6" />}{m && q && <g transform={\`translate(\${q.x} \${q.y}) scale(1.150)\`}><Meeple colour={findPlayer(players, m.owner).colour} abbot={m.abbot} lying={TILES[l.t]!.features[m.feature]!.kind === 'field'} /></g>}</g> })}
              {spots.map((c) => { const [x, y] = xy(c); return <g key={c} transform={\`translate(\${x * 100 + 50} \${y * 100 + 50})\`}>{c === at && b.tile !== null ? <><Land t={b.tile} turns={turns} /><rect x="-48" y="-48" width="96" height="96" fill="none" stroke="#fff" strokeWidth="8" /></> : <><rect x="-42" y="-42" width="84" height="84" rx="8" fill="#F2C66B30" stroke="#F2C66B" strokeWidth="6" strokeDasharray="13 9" /><path d="M-14 0 H14 M0 -14 V14" stroke="#F2C66B" strokeWidth="8" strokeLinecap="round" /></>}</g> })}
            </svg>
            {can && spots.map((c) => { const [x, y] = xy(c); return <button key={c} type="button" data-choice aria-pressed={at === c} aria-label={\`Place \${c}\`} onClick={() => { if (at === c) setWay(way + 1); else { setAt(c); setWay(0) } }} className="absolute" style={{ left: (x - e.x) * size, top: (y - e.y) * size, width: size, height: size }} /> })}
          </div>
        </div>
        {300 / e.w < 74 && <button type="button" className="absolute right-2 bottom-2 rounded-lg bg-(--chip) px-3 py-2 text-sm font-bold" onClick={() => setNear(!near)}>{near ? 'Smaller' : 'Bigger'}</button>}
      </div>
      <div className="mt-auto grid gap-2">
        {myTurn && b.tile !== null ? <div className="flex items-center gap-3"><svg viewBox="-52 -52 104 104" className="h-20 w-20 shrink-0 transition-transform"><Land t={b.tile} turns={turns} /></svg><button type="button" data-choice className="btn btn-soft min-w-0 flex-1 py-3" disabled={!can || ways.length < 2} onClick={() => setWay(way + 1)}>Turn it{ways.length > 1 ? \` (\${(way % ways.length) + 1} of \${ways.length})\` : ''}</button></div> : null}
        {over ? <Waiting>Look at the TV for the final scoring.</Waiting> : myTurn ? move(at ? 'Place it here' : 'Tap a bright place', at && ways.length ? { type: 'place', at, turns } : null) : <Waiting>{findPlayer(players, b.turn).name} {b.phase === 'meeple' ? 'is thinking about a meeple.' : 'is placing a tile.'}</Waiting>}
      </div>
    </div>
  )
}
`;export{e as default};