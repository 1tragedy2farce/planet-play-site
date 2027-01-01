var e=`import { plural } from '../../../shared/game'
import { Glide, Plate, Say } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import { LANDS, type Public, type Slot } from './engine'
import { Domino, GOLD, INK, King, middle, Q, Realm, RUBRIC, VELLUM } from './pieces'

/** Two open pages with the kingdoms, and the dominoes in the fold between them. */
export function Board({ board: b, players }: BoardProps<Public>) {
  const player = (id: string) => findPlayer(players, id)
  const name = (id: string) => player(id).name
  const n = b.order.length, two = n === 2
  const over = b.phase === 'done' || b.phase === 'between'
  const side = two ? 480 : 474, area = two ? 700 : 372, cell = area > side - 20 ? (side - 24) / b.size : (area - 8) / b.size
  const said = b.phase === 'done' ? 'The kingdoms are complete' : b.phase === 'between' ? \`Round \${b.game} is over\` : \`\${name(b.turn!)} \${b.phase === 'place' ? 'builds' : 'chooses'}\`
  const l = b.last
  const what = b.phase === 'between' ? \`\${3 - b.game} more to play\` : b.phase === 'first' ? 'Put a king on a domino' : b.phase === 'done' ? '' : l?.how === 'discard' ? \`\${name(l.playerId)} had no room for number \${l.domino + 1}\` : b.next.length ? \`Line \${b.round} of \${b.rounds}\` : 'The last line'
  const home = (i: number) => (two ? { x: i ? 1390 - side : 10, y: 128 } : [{ x: 10, y: 8 }, { x: 1390 - side, y: 8 }, { x: 1390 - side, y: 506 }, { x: 10, y: 506 }][n === 3 && i === 2 ? 2 : i]!)
  const mid = 1400 - 2 * side - 40, scale = 1.06
  const column = (slots: Slot[], x: number, title: string, live: boolean) => (
    <g transform={\`translate(\${x} 0)\`}>
      <text x={Q * scale} y="208" textAnchor="middle" fontSize="25" fontWeight="700" fill={VELLUM}>{title}</text>
      {slots.map((o, i) => { const done = live && i < b.step, now = live && i === b.step && b.phase !== 'between'; return <g key={o.domino} transform={\`translate(0 \${236 + i * 152})\`}><g opacity={done ? 0.32 : 1}>{now && <rect className="glow" x="-9" y="-9" width={Q * 2 * scale + 18} height={Q * scale + 18} rx="8" fill="none" stroke="#FFE08A" strokeWidth="7" />}<g transform={\`scale(\${scale})\`}><Domino n={o.domino} /></g><rect x={0} y={Q * scale - 28} width="42" height="28" fill={VELLUM} stroke={INK} strokeWidth="2.5" /><text x={21} y={Q * scale - 7} textAnchor="middle" fontSize="21" fontWeight="800" fill={INK}>{o.domino + 1}</text></g></g> })}
    </g>
  )
  const xs = [700 - Q * 2 * scale - 14, 700 + 14]
  const left = b.phase === 'first' || !b.line.length ? null : b.line
  /** Each king with the place where it stands, so that it walks from one line to the next. */
  const kings = [...(left ?? []).flatMap((o, i) => (o.king && !(i < b.step) ? [{ id: o.king, x: xs[0]!, i }] : [])), ...b.next.flatMap((o, i) => (o.king ? [{ id: o.king, x: left ? xs[1]! : 700 - Q * scale, i }] : []))]
  const seen = new Map<string, number>()
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={\`\${b.order.map((id) => \`\${name(id)}: \${plural(b.scores[id]!.total, 'point')}\`).join('. ')}. \${said}\`}>
      <Say x={700 - mid / 2} y={14} w={mid} h={110} size={36} colour="#fff" font="var(--font-display)" weight={600}>{said}</Say>
      <Say x={700 - mid / 2} y={122} w={mid} h={58} size={25} colour={VELLUM} weight={600}>{what}</Say>
      {!over && <>
        {left ? <>{column(left, xs[0]!, 'This line', true)}{b.next.length > 0 && column(b.next, xs[1]!, 'Next line', false)}</> : column(b.next, 700 - Q * scale, 'First line', false)}
        {kings.map(({ id, x, i }) => { const k = seen.get(id) ?? 0; seen.set(id, k + 1); return <Glide key={\`\${id}\${k}\`} x={x + Q * scale * 1.74} y={236 + i * 152 + 84}><g transform="scale(.88)"><King p={player(id)} /></g></Glide> })}
        <text x="700" y="902" textAnchor="middle" fontSize="25" fontWeight="600" fill={VELLUM}>{b.pile ? \`\${plural(b.pile, 'domino', 'dominoes')} left\` : 'No more dominoes'}</text>
        {b.queue.length > 0 && <g transform="translate(700 970)">{b.queue.map((id, i) => <g key={i} transform={\`translate(\${(i - (b.queue.length - 1) / 2) * 62} 0) scale(\${i ? 0.8 : 1})\`}><King p={player(id)} /></g>)}</g>}
      </>}
      {over && <g transform={\`translate(\${700 - mid / 2} 200)\`}>
        {b.order.map((id, i) => { const c = b.scores[id]!; const best = c.lands.filter((q) => q.points).slice(0, two ? 7 : 3); return <g key={id} transform={\`translate(0 \${i * (two ? 390 : 194)})\`}><rect width={mid} height={two ? 374 : 182} rx="8" fill={VELLUM} stroke={GOLD} strokeWidth="4" /><text x="16" y="34" fontSize="26" fontWeight="800" fill={RUBRIC}>{name(id).length > 16 ? \`\${name(id).slice(0, 15)}…\` : name(id)}</text><text x={mid - 16} y="34" textAnchor="end" fontSize="28" fontWeight="800" fill={INK}>{c.total}</text>
          {best.map((q, k) => <text key={k} x="16" y={66 + k * 32} fontSize="24" fontWeight="600" fill={INK}>{LANDS[q.land].name}: {q.squares} × {q.crowns} = {q.points}</text>)}
          <text x="16" y={two ? 354 : 166} fontSize="24" fontWeight="600" fill={INK}>{[c.lands.filter((q) => q.points).length > best.length && 'and smaller ones', c.middle && 'middle 10', c.harmony && 'harmony 5', b.past.length > 1 && \`all rounds \${b.past.reduce((t, r) => t + (r[id] ?? 0), 0)}\`].filter(Boolean).join(', ')}</text></g> })}
      </g>}
      {b.order.map((id, i) => {
        const { x, y } = home(i), land = b.lands[id]!, m = middle(land), cx = side / 2, cy = 82 + (cell * b.size) / 2, s = cell / Q
        return (
          <g key={id} transform={\`translate(\${x} \${y})\`}>
            <rect x={cx - (cell * b.size) / 2 - 8} y={cy - (cell * b.size) / 2 - 8} width={cell * b.size + 16} height={cell * b.size + 16} rx="6" fill="#efe0b9" stroke={GOLD} strokeWidth="5" />
            {Array.from({ length: b.size - 1 }, (_, k) => <path key={k} d={\`M\${cx - (cell * b.size) / 2 + (k + 1) * cell} \${cy - (cell * b.size) / 2} v\${cell * b.size} M\${cx - (cell * b.size) / 2} \${cy - (cell * b.size) / 2 + (k + 1) * cell} h\${cell * b.size}\`} stroke="#c9b98e" strokeWidth="2" strokeDasharray="6 8" />)}
            <Glide x={cx - m.x * cell} y={cy - m.y * cell}><g transform={\`scale(\${s})\`}><Realm land={land} colour={player(id).colour} fresh={l?.how === 'place' && l.playerId === id ? l.domino : undefined} /></g></Glide>
            <g transform={\`translate(\${cx} 36)\`}><Plate p={player(id)} w={side - 6} h={62} active={!over && id === b.turn} fill="#2d2018ee" ink="#fff" accent="#FFE08A" round={10} value={plural(b.config.dynasty ? b.past.reduce((t, r) => t + (r[id] ?? 0), 0) + (b.past.length < b.game ? b.scores[id]!.total : 0) : b.scores[id]!.total, 'point')} /></g>
            {b.discards[id]! > 0 && <text x={cx} y={cy + (cell * b.size) / 2 + 38} textAnchor="middle" fontSize="24" fontWeight="600" fill={VELLUM}>{plural(b.discards[id]!, 'domino', 'dominoes')} without a place</text>}
          </g>
        )
      })}
    </svg>
  )
}
`;export{e as default};