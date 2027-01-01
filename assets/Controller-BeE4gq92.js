var e=`import { useState } from 'react'
import { plural } from '../../../shared/game'
import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { CENTER, DROP, fits, GLAZES, pending, places, pointsFor, type Action, type Public } from './engine'
import { Bench, BENCH, First, INK, minus, rowBox, Tile, Tray, wallBox } from './pieces'

type Props = ControllerProps<Public, object, Action>
const box = (r: { x: number; y: number; w: number; h: number }) => ({ left: \`\${(r.x / BENCH.w) * 100}%\`, top: \`\${(r.y / BENCH.h) * 100}%\`, width: \`\${(r.w / BENCH.w) * 100}%\`, height: \`\${(r.h / BENCH.h) * 100}%\` })
/** Tap a glaze on a display or in the center, then one of your lines. */
export function Controller(p: Props) { return <Turn key={\`\${p.board.round}-\${p.board.phase}-\${p.board.turn}-\${p.board.boards[p.me.id] ? pending(p.board.boards[p.me.id]!) : 0}\`} {...p} /> }
function Turn({ board: b, me, players, myTurn, busy, act }: Props) {
  const [take, setTake] = useState<{ from: number; glaze: number } | null>(null)
  const [line, setLine] = useState<number | null>(null)
  const [col, setCol] = useState<number | null>(null)
  const s = b.boards[me.id]!
  const can = myTurn && !busy
  const tiling = b.phase === 'tiling'
  const plain = b.config.wall === 'plain'
  const pile = take ? (take.from === CENTER ? b.center : b.displays[take.from]!) : []
  const n = take ? pile.filter((t) => t === take.glaze).length : 0
  const drops = line === null ? 0 : line === DROP ? n : Math.max(0, n - (line + 1 - s.lines[line]!.n))
  const row = tiling && myTurn ? pending(s) : -1
  const glaze = row >= 0 ? s.lines[row]!.glaze! : 0
  const cols = row >= 0 ? places(s.wall, row, glaze, true) : []
  const worth = (c: number) => { const w = s.wall.map((r) => [...r]); w[row]![c] = glaze; return pointsFor(w, row, c) }
  const choose = (from: number, g: number) => { setTake({ from, glaze: g }); setLine((l) => (l !== null && fits(s, g, l) ? l : null)) }
  const groups = GLAZES.flatMap((_, g) => { const k = b.center.filter((t) => t === g).length; return k ? [{ g, k }] : [] })
  const others = [...b.order].filter((id) => id !== me.id)
  const line1 = b.phase === 'done' ? \`Your wall is worth \${plural(s.score, 'point')}\` : tiling ? (myTurn ? \`Where does the \${GLAZES[glaze]} go in row \${row + 1}?\` : 'The others are laying tiles') : \`\${plural(s.score, 'point')}\${s.floor.length ? \`, \${minus(s.floor)} to lose\` : ''}\`
  return (
    <div className="flex flex-1 flex-col gap-2">
      <p className="text-center font-bold leading-tight" role="status">{line1}</p>
      {!tiling && b.phase !== 'done' && <>
        <div className="grid grid-cols-5 gap-1.5">
          {b.displays.map((d, i) => <div key={i} className="relative aspect-square"><svg viewBox="0 0 114 118" className="block h-full w-full"><Tray tiles={d} />{take?.from === i && d.map((t, k) => t === take.glaze && <rect key={k} x={15 + (k % 2) * 42} y={15 + Math.floor(k / 2) * 42} width="40" height="40" rx="6" fill="none" stroke="#FFE08A" strokeWidth="7" />)}</svg>
            {can && d.map((t, k) => <button key={k} type="button" data-choice aria-pressed={take?.from === i && take.glaze === t} aria-label={\`\${GLAZES[t]} from display \${i + 1}\`} onClick={() => choose(i, t)} className="absolute" style={{ left: \`\${k % 2 ? 49 : 4}%\`, top: \`\${k > 1 ? 47 : 3}%\`, width: '46%', height: '44%' }} />)}</div>)}
        </div>
        <div className="flex min-h-10 flex-wrap items-center justify-center gap-1 rounded-xl bg-(--chip) px-1.5 py-1">
          <span className="mr-0.5 text-xs font-bold leading-none">Center</span>
          {b.marker && <svg viewBox="0 0 40 40" className="h-7 w-7" role="img" aria-label="Starting player marker"><First /></svg>}
          {groups.map(({ g, k }) => <button key={g} type="button" data-choice disabled={!can} aria-pressed={take?.from === CENTER && take.glaze === g} aria-label={\`\${k} \${GLAZES[g]} from the center\`} onClick={() => choose(CENTER, g)} className={\`flex items-center rounded-lg px-1 py-0.5 font-bold \${take?.from === CENTER && take.glaze === g ? 'bg-(--color-gold) text-black' : ''}\`}><svg viewBox="0 0 40 40" className="h-7 w-7"><Tile glaze={g} /></svg>×{k}</button>)}
          {!groups.length && !b.marker && <span className="text-sm">is empty</span>}
        </div>
      </>}
      <div className="relative -mx-1.5" style={{ aspectRatio: \`\${BENCH.w}/\${BENCH.h}\` }}>
        <svg viewBox={\`-2 -2 \${BENCH.w + 4} \${BENCH.h + 4}\`} className="absolute inset-0 h-full w-full"><Bench b={s} plain={plain} extra={<>
          {can && take && [0, 1, 2, 3, 4, DROP].map((l) => { const r = rowBox(l); return fits(s, take.glaze, l) ? <rect key={l} x={r.x} y={r.y} width={r.w} height={r.h} rx="7" fill={line === l ? '#FFE08A55' : '#ffffff30'} stroke={line === l ? '#C4623A' : '#fff'} strokeWidth={line === l ? 7 : 4} /> : <rect key={l} x={r.x} y={r.y} width={r.w} height={r.h} rx="7" fill="#d9c9a8b0" /> })}
          {row >= 0 && cols.map((c) => { const r = wallBox(row, c); return <g key={c}>{col === c && <g transform={\`translate(\${r.x} \${r.y})\`}><Tile glaze={glaze} /></g>}<rect x={r.x} y={r.y} width={r.w} height={r.h} rx="6" fill={col === c ? 'none' : '#ffffff90'} stroke={col === c ? '#C4623A' : INK} strokeWidth="4" />{col !== c && <text x={r.x + 20} y={r.y + 27} textAnchor="middle" fontSize="20" fontWeight="800" fill={INK}>{worth(c)}</text>}</g> })}
          {row >= 0 && <rect {...(({ x, y, w, h }) => ({ x, y, width: w, height: h }))(rowBox(row))} rx="7" fill="none" stroke="#C4623A" strokeWidth="6" />}
        </>} /></svg>
        {can && take && [0, 1, 2, 3, 4, DROP].map((l) => fits(s, take.glaze, l) && <button key={l} type="button" data-choice aria-pressed={line === l} aria-label={l === DROP ? 'Floor line' : \`Pattern line \${l + 1}\`} onClick={() => setLine(l)} className="absolute" style={box(l === DROP ? rowBox(l) : { ...rowBox(l), x: 4, w: 228 })} />)}
        {can && row >= 0 && cols.map((c) => <button key={c} type="button" data-choice aria-pressed={col === c} aria-label={\`Column \${c + 1}, \${plural(worth(c), 'point')}\`} onClick={() => setCol(c)} className="absolute" style={box(wallBox(row, c))} />)}
      </div>
      <div className="mt-auto grid gap-1.5">
        {!myTurn ? <Waiting>{b.phase === 'done' ? 'Look at the TV.' : tiling ? \`Waiting for \${b.waiting.map((id) => findPlayer(players, id).name).join(' and ')}.\` : \`\${findPlayer(players, b.turn).name} is taking tiles.\`}</Waiting>
          : tiling ? <><p className="text-center text-sm leading-tight">The numbers show the points. No glaze twice in a column.</p><button data-move className="btn btn-main w-full py-3 text-lg" disabled={col === null || busy} onClick={() => col !== null && act({ type: 'lay', col })}>{col === null ? 'Tap a space on the wall' : \`Lay it here for \${plural(worth(col), 'point')}\`}</button></>
            : <button data-move className={\`btn btn-main w-full flex-col !gap-0 \${drops ? 'py-2' : 'py-3'} text-lg leading-tight\`} disabled={!take || line === null || busy} onClick={() => take && line !== null && act({ type: 'take', ...take, line })}>{!take ? 'Tap a glaze' : line === null ? \`\${n} \${GLAZES[take.glaze]}: tap a line\` : line === DROP ? \`Drop \${n} \${GLAZES[take.glaze]} on the floor\` : \`Take \${n} \${GLAZES[take.glaze]}\`}{take && line !== null && line !== DROP && drops > 0 && <span className="text-sm font-normal">{drops} will not fit and {drops === 1 ? 'goes' : 'go'} on the floor</span>}</button>}
        {(tiling || b.phase === 'done') && !myTurn && <p className="text-center text-sm">{others.map((id) => \`\${findPlayer(players, id).name}: \${b.boards[id]!.score}\`).join(' · ')}</p>}
      </div>
    </div>
  )
}
`;export{e as default};