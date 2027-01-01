var e=`import { plural } from '../../../shared/game'
import { Plate, Say } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import { CENTER, DROP, GLAZES, type Public } from './engine'
import { Bench, BENCH, First, minus, PLASTER, Tile, Tray } from './pieces'

/** The workshops in the middle, and everybody's wall round them. */
export function Board({ board: b, players }: BoardProps<Public>) {
  const player = (id: string) => findPlayer(players, id)
  const name = (id: string) => player(id).name
  const n = b.order.length
  const over = b.phase === 'done'
  const size = n === 2 ? 1.09 : 0.94, w = BENCH.w * size
  const mid = 1400 - 2 * w - 40, cols = n === 2 ? 2 : 3
  const l = b.last
  const best = Math.max(...b.order.map((id) => b.boards[id]!.score))
  const said = over ? 'The walls are finished' : b.phase === 'tiling' ? 'Lay your tiles' : \`\${name(b.turn)} to take tiles\`
  const what = over ? \`\${plural(best, 'point')} for the best wall\` : b.phase === 'tiling' ? b.waiting.map(name).join(', ') : l ? \`\${name(l.playerId)} took \${l.n} \${GLAZES[l.glaze]}\${l.dropped && l.line !== DROP ? \`, \${l.dropped} on the floor\` : l.line === DROP ? ', all on the floor' : ''}\` : \`Round \${b.round}\`
  /** Seats: left and right, then the row below. */
  const spot = (i: number) => (n === 2 ? { x: i ? 1390 - w : 10, y: 270 } : n === 3 ? [{ x: 10, y: 66 }, { x: 1390 - w, y: 66 }, { x: 1390 - w, y: 540 }][i]! : [{ x: 10, y: 66 }, { x: 1390 - w, y: 66 }, { x: 1390 - w, y: 540 }, { x: 10, y: 540 }][i]!)
  const rows = Math.ceil(b.displays.length / cols), top = 176, step = cols === 2 ? 170 : 164, pitch = cols === 2 ? 174 : 164, tray = cols === 2 ? 1.4 : 1.32
  const box = { y: top + rows * step + 10, h: 214 }
  const groups = GLAZES.flatMap((_, g) => { const k = b.center.filter((t) => t === g).length; return k ? [{ g, k }] : [] })
  const showRecap = b.phase === 'done' || (b.phase === 'offer' && b.displays.every((d) => d.length))
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={\`\${b.order.map((id) => \`\${name(id)}: \${plural(b.boards[id]!.score, 'point')}\`).join('. ')}. \${said}\`}>
      <Say x={700 - mid / 2} y={8} w={mid} h={96} size={n === 2 ? 36 : 37} colour="#fff" font="var(--font-display)" weight={600}>{said}</Say>
      <Say x={700 - mid / 2} y={104} w={mid} h={66} size={25} colour="#F7E3C6" weight={600}>{what}</Say>
      {b.displays.map((d, i) => { const row = Math.floor(i / cols), here = Math.min(cols, b.displays.length - row * cols); return <g key={i} transform={\`translate(\${700 + ((i % cols) - (here - 1) / 2) * pitch - 56 * tray} \${top + row * step}) scale(\${tray})\`}><Tray tiles={d} hot={l?.from === i && !over} /></g> })}
      <g transform={\`translate(\${700 - mid / 2} \${box.y})\`}>
        <rect width={mid} height={box.h} rx="26" fill="#2b1a1ab8" stroke={l?.from === CENTER && !over ? '#FFE08A' : '#c08a62'} strokeWidth="4" />
        <text x="20" y="38" fontSize="25" fontWeight="700" fill={PLASTER}>Center of the table</text>
        {b.marker && !over && <g transform={\`translate(\${mid - 62} 10) scale(1.15)\`}><First /></g>}
        {groups.map(({ g, k }, i) => { const per = Math.max(3, Math.floor((mid - 20) / 158)), x = 18 + (i % per) * ((mid - 20) / per), y = 58 + Math.floor(i / per) * 72; return <g key={g} transform={\`translate(\${x} \${y}) scale(1.45)\`}><Tile glaze={g} /><text x="45" y="29" fontSize="24" fontWeight="800" fill="#fff">×{k}</text></g> })}
        {!groups.length && <text x={mid / 2} y={box.h / 2 + 22} textAnchor="middle" fontSize="25" fill="#e5cdb0">{over ? 'Nothing left to take' : 'Nothing here yet'}</text>}
      </g>
      {b.order.map((id, i) => {
        const s = b.boards[id]!, { x, y } = spot(i), r = b.recap[id], bonus = b.bonus[id]
        const won = r?.tiles.reduce((t, q) => t + q.points, 0) ?? 0
        const note = over && bonus ? \`\${bonus.rows} rows, \${bonus.cols} columns, \${bonus.sets} full glazes\`.replace(/\\b1 rows/, '1 row').replace(/\\b1 columns/, '1 column').replace(/\\b1 full glazes/, '1 full glaze') : showRecap && r ? \`Last round: +\${won}\${r.lost ? \`, −\${r.lost} for the floor\` : ''}\` : s.floor.length ? \`Floor line: −\${minus(s.floor)}\` : ''
        return (
          <g key={id} transform={\`translate(\${x} \${y})\`}>
            <g transform={\`translate(\${w / 2} -10)\`}><Plate p={player(id)} w={w} h={68} active={!over && (b.phase === 'offer' ? id === b.turn : b.waiting.includes(id))} fill="#33201fee" ink="#fff" accent="#FFE08A" round={14} value={plural(s.score, 'point')} /></g>
            <g transform={\`translate(0 34) scale(\${size})\`}><Bench b={s} plain={b.config.wall === 'plain'} fresh={showRecap ? r?.tiles : undefined} /></g>
            <text x={w / 2} y={34 + BENCH.h * size + 36} textAnchor="middle" fontSize="26" fontWeight="600" fill="#F7E3C6">{note}</text>
          </g>
        )
      })}
    </svg>
  )
}
`;export{e as default};