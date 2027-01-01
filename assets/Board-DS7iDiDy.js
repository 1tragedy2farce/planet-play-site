var e=`import { plural } from '../../../shared/game'
import { Avatar } from '../../../ui/avatars'
import { colourOf } from '../../../shared/protocol'
import { Say } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import type { Public } from './engine'
import { INK, NAVY, PAPER, Postmark, RED, Stamp, TAN } from './pieces'

export const bounds = (cells: readonly { x: number; y: number }[], pad: number) => {
  const xs = cells.map((c) => c.x), ys = cells.map((c) => c.y)
  const [x, y] = cells.length ? [Math.min(...xs) - pad, Math.min(...ys) - pad] : [-pad, -pad]
  return { x, y, w: (cells.length ? Math.max(...xs) : 0) + pad - x + 1, h: (cells.length ? Math.max(...ys) : 0) + pad - y + 1 }
}
/** One big album page. It steps back as the grid grows, so that every stamp always fits. */
export function Board({ board: b, players }: BoardProps<Public>) {
  const name = (id: string) => findPlayer(players, id).name
  const r = bounds(b.grid, 0.4)
  const k = Math.min(1.2, 900 / (r.w * 100), 880 / (r.h * 100))
  const l = b.last
  const hex = l ? colourOf(findPlayer(players, l.playerId).colour).hex : INK
  const full = l?.lines.some((x) => x.full)
  const best = Math.max(...b.order.map((id) => b.scores[id]!))
  const said = b.over ? 'The album is full' : \`\${name(b.turn)} to play\`
  const news = !l ? \`Starts with \${b.opening} matching tiles\` : l.type === 'play' ? \`\${name(l.playerId)} played \${plural(l.n, 'tile')}\` : l.type === 'trade' ? \`\${name(l.playerId)} traded in \${plural(l.n, 'tile')}\` : \`\${name(l.playerId)} passed\`
  const step = Math.min(150, 560 / b.order.length)
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={\`\${said}. \${news}. \${b.order.map((id) => \`\${name(id)} has \${plural(b.scores[id]!, 'point')}\`).join(', ')}\`}>
      <rect x="6" y="18" width="996" height="978" rx="22" fill="#000" opacity=".4" /><rect x="6" y="8" width="996" height="978" rx="22" fill={RED} stroke={INK} strokeWidth="6" /><rect x="24" y="26" width="960" height="942" rx="8" fill="#d8c9a4" /><rect x="28" y="24" width="952" height="938" rx="8" fill={PAPER} />
      <defs><pattern id="ss-dots" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M0 0 H40 M0 0 V40" stroke="#e4d8bb" strokeWidth="2" /></pattern></defs><rect x="28" y="24" width="952" height="938" rx="8" fill="url(#ss-dots)" />
      {[[52, 48, 0], [956, 48, 90], [956, 938, 180], [52, 938, 270]].map(([x, y, t]) => <path key={t} transform={\`translate(\${x} \${y}) rotate(\${t})\`} d="M0 60 V0 H60 M10 40 V10 H40" fill="none" stroke={TAN} strokeWidth="5" />)}
      <g opacity=".16" transform="translate(850 868) rotate(-14)"><Postmark colour={NAVY} /></g>
      <g style={{ transform: \`translate(\${504 - (r.x + r.w / 2) * 100 * k}px, \${493 - (r.y + r.h / 2) * 100 * k}px) scale(\${k})\`, transition: 'transform 600ms ease' }}>
        {b.grid.map((p) => <g key={\`\${p.x},\${p.y}\`} transform={\`translate(\${p.x * 100 + 50} \${p.y * 100 + 50})\`}><g className={l?.at.some((q) => q.x === p.x && q.y === p.y) ? 'pop' : undefined}><Stamp tile={p.tile} /></g></g>)}
        {l?.lines.map((n, i) => { const e = bounds(n.cells, 0); return <rect key={\`\${b.turns}-\${i}\`} x={e.x * 100 + 1} y={e.y * 100 + 1} width={e.w * 100 - 2} height={e.h * 100 - 2} rx="10" fill="none" stroke={hex} strokeWidth="15" /> })}
        {l?.lines.map((n, i) => { const e = bounds(n.cells, 0); return <rect key={\`\${b.turns}-\${i}\`} x={e.x * 100 + 1} y={e.y * 100 + 1} width={e.w * 100 - 2} height={e.h * 100 - 2} rx="10" fill="none" stroke={INK} strokeWidth="5" /> })}
        {!l?.lines.length && l?.at.map((p) => <rect key={p.tile} x={p.x * 100 + 1} y={p.y * 100 + 1} width="98" height="98" rx="10" fill="none" stroke={hex} strokeWidth="12" />)}
      </g>
      <g transform="translate(1204 0)">
        <Say x={-190} y={12} w={380} h={110} size={38} colour={PAPER} font="var(--font-display)" weight={600}>{said}</Say>
        <rect x="-186" y="136" width="372" height="248" rx="10" fill={PAPER} stroke={INK} strokeWidth="5" /><path d="M-186 142 L0 262 L186 142" fill="none" stroke="#d6c69f" strokeWidth="5" />
        <Say x={-176} y={302} w={352} h={76} size={28} colour={INK}>{news}</Say>
        {l?.type === 'play' ? <g key={b.turns} className="pop" transform="translate(0 214) rotate(-6)"><circle r="70" fill={full ? RED : PAPER} stroke={RED} strokeWidth="7" /><circle r="58" fill="none" stroke={full ? PAPER : RED} strokeWidth="3" /><text y={full ? 8 : 20} textAnchor="middle" fontWeight="600" fontSize="46" fill={full ? '#fff' : RED} fontFamily="var(--font-display)">+{l.points}</text>{full && <text y="34" textAnchor="middle" fontSize="21" fontWeight="800" fill="#fff">full set</text>}</g> : <g transform="translate(0 220)"><Stamp tile={(b.turns * 7) % 36} hole={PAPER} /></g>}
        {b.order.map((id, i) => { const p = findPlayer(players, id); const on = id === b.turn && !b.over; const c = colourOf(p.colour).hex; return (
          <g key={id} transform={\`translate(-186 \${402 + i * step})\`}>
            <rect width="372" height={step - 14} rx="12" fill={NAVY} stroke={on ? c : INK} strokeWidth={on ? 9 : 4} />
            <foreignObject x="12" y="12" width="60" height="60"><Avatar avatar={p.avatar} colour={p.colour} className="block h-full w-full" /></foreignObject>
            <Say x={82} y={10} w={190} h={62} size={p.name.length > 11 ? 25 : 30} colour="#fff" align="left">{p.name}</Say>
            <text x="354" y={58} textAnchor="end" fontWeight="600" fontSize="44" fontFamily="var(--font-display)" fill={b.scores[id] === best && best > 0 ? '#F6CB35' : '#fff'}>{b.scores[id]}</text>
            {Array.from({ length: b.hands[id]! }, (_, h) => <rect key={h} x={16 + h * 42} y={step - 58} width="32" height="32" fill={PAPER} stroke={c} strokeWidth="5" strokeDasharray="5 3" />)}
          </g>) })}
        <text y="984" textAnchor="middle" fontSize="28" fontWeight="700" fill={PAPER}>{b.bag ? \`\${plural(b.bag, 'tile')} in the bag\` : 'The bag is empty'}</text>
      </g>
    </svg>
  )
}
`;export{e as default};