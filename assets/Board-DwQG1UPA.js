var e=`import { plural } from '../../../shared/game'
import { Plate, Say } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import { MEEPLES, xy, type Public } from './engine'
import { anchor, CREAM, extent, GOLD, Land, Meeple } from './pieces'
import { TILES } from './tiles'

const KIND = { road: 'road', city: 'city', monastery: 'monastery', garden: 'garden', field: 'field' }
/** The land on a dark table, always shown whole. */
export function Board({ board: b, players }: BoardProps<Public>) {
  const player = (id: string) => findPlayer(players, id), name = (id: string) => player(id).name
  const over = b.phase === 'done', keys = Object.keys(b.board), e = extent([...keys, ...b.spots])
  const W = 822, H = 866, k = Math.min(W / e.w, H / e.h, 150) / 100, l = b.last, best = l?.awards.length ? l.awards.reduce((x, a) => (a.points > x.points ? a : x)) : null
  const title = over ? 'The land is complete' : b.phase === 'meeple' ? \`\${name(b.turn)}: a meeple there?\` : \`\${name(b.turn)} places a tile\`
  const what = over ? \`Final scoring brought \${plural(b.final.reduce((n, a) => n + a.points * a.owners.length, 0), 'point')}\` : best?.owners.length ? \`\${best.owners.map(name).join(' and ')}: \${plural(best.points, 'point')} for a \${KIND[best.kind]}\${l!.awards.length > 1 ? ', and more' : ''}\` : l?.boxed.length ? 'A tile fitted nowhere and went back to the box' : b.phase === 'meeple' ? \`Highwayman, knight\${b.config.farmers ? ', monk or farmer' : ' or monk'}?\` : 'Continue the landscape on every side'
  const lit = over ? [] : (l?.awards ?? []).filter((a) => a.owners.length), rowH = b.order.length > 4 ? 194 : 232
  const place = (key: string) => { const [x, y] = xy(key); return { x: x * 100 + 50, y: y * 100 + 50 } }
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={\`\${title}. \${what}. \${b.order.map((id) => \`\${name(id)}: \${b.score[id]}\`).join('. ')}\`}>
      <Say x={344} y={4} w={836} h={62} size={46} colour="#fff" font="var(--font-display)" weight={600}>{title}</Say><Say x={344} y={66} w={836} h={40} size={27} colour="#F9EED2" weight={600}>{what}</Say>
      <rect x="338" y="112" width="846" height="880" rx="16" fill="#081922a8" stroke={GOLD} strokeWidth="4" />
      <g style={{ transform: \`translate(\${761 - (e.x + e.w / 2) * 100 * k}px, \${552 - (e.y + e.h / 2) * 100 * k}px) scale(\${k})\`, transition: 'transform 700ms ease' }}>
        {b.spots.map((s) => { const p = place(s); return <rect key={s} x={p.x - 42} y={p.y - 42} width="84" height="84" rx="8" fill="#F0D9A01c" stroke={CREAM} strokeWidth="3" strokeDasharray="10 9" /> })}
        {keys.map((c) => { const p = place(c), now = c === l?.at; return <g key={c} transform={\`translate(\${p.x} \${p.y})\`}><g className={now ? 'pop' : undefined} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}><Land t={b.board[c]!.t} turns={b.board[c]!.turns} /></g></g> })}
        {lit.flatMap((a, i) => a.at.map((c) => { const p = place(c); return <rect key={\`\${i}\${c}\`} className="glow" x={p.x - 48} y={p.y - 48} width="96" height="96" fill="#F2C66B26" stroke="#fff" strokeWidth="5" /> }))}
        {l?.at && !over && <rect x={place(l.at).x - 50} y={place(l.at).y - 50} width="100" height="100" fill="none" stroke="#fff" strokeWidth="6" />}
        {keys.map((c) => { const x = b.board[c]!, m = x.meeple; if (!m) return null; const p = place(c), q = anchor(x.t, x.turns, m.feature); return <g key={c} transform={\`translate(\${p.x + q.x} \${p.y + q.y})\`}><g className="pop" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}><Meeple colour={player(m.owner).colour} abbot={m.abbot} lying={TILES[x.t]!.features[m.feature]!.kind === 'field'} /></g></g> })}
      </g>
      {b.order.map((id, i) => <g key={id} transform={\`translate(10 \${14 + i * rowH})\`}>
        <rect y="30" width="312" height={rowH - 50} rx="16" fill="#081922c4" /><g transform="translate(156 30)"><Plate p={player(id)} w={312} h={60} round={14} active={!over && id === b.turn} fill="#081922f2" ink="#fff" accent="#F2C66B" value={b.score[id]!} /></g>
        {Array.from({ length: MEEPLES }, (_, j) => <g key={j} transform={\`translate(\${32 + j * 41} 100)\`} opacity={j < b.meeples[id]! ? 1 : 0.2}><Meeple colour={player(id).colour} /></g>)}
        <text x="22" y={rowH - 40} fontSize="23" fontWeight="600" fill="#F9EED2">{plural(b.meeples[id]!, 'meeple')} left</text>{b.config.abbot && <g transform={\`translate(270 \${rowH - 46}) scale(.9)\`} opacity={b.abbots[id] ? 1 : 0.2}><Meeple colour={player(id).colour} abbot /></g>}
      </g>)}
      <g transform="translate(1200 112)">
        <rect width="190" height="262" rx="16" fill="#081922c4" stroke={GOLD} strokeWidth="4" /><text x="95" y="36" textAnchor="middle" fontSize="24" fontWeight="700" fill="#F9EED2">{b.tile === null ? 'Tile' : 'This tile'}</text>
        {b.tile === null ? <text x="95" y="150" textAnchor="middle" fontSize="24" fontWeight="600" fill="#A9C9C6">{over ? 'all laid' : 'placed'}</text> : <g transform="translate(95 134) scale(1.560)"><g key={\`\${b.turns}\`} className="pop" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}><Land t={b.tile} /></g></g>}
        <text x="95" y="246" textAnchor="middle" fontSize="22" fontWeight="700" fill="#F2C66B">{plural(b.left, 'tile')} left</text>
        <g transform="translate(0 286)"><rect width="190" height={b.config.farmers ? 370 : 300} rx="16" fill="#081922c4" /><text x="95" y="36" textAnchor="middle" fontSize="24" fontWeight="700" fill="#F9EED2">Points</text>
          {[['Road', '1 a tile'], ['City', '2 a tile, 2 a coat of arms'], [b.config.abbot ? 'Monastery, garden' : 'Monastery', '9 when surrounded'], ...(b.config.farmers ? [['Farmer', '3 a city, at the end']] : [])].map(([a, t], i) => <g key={a} transform={\`translate(95 \${76 + i * 76})\`} textAnchor="middle"><text fontSize="21" fontWeight="700" fill="#F2C66B">{a}</text>{(t!.length > 18 ? t!.split(', ') : [t!]).map((x, j) => <text key={x} y={25 + j * 22} fontSize="18" fontWeight="600" fill="#F9EED2">{x}</text>)}</g>)}</g>
      </g>
    </svg>
  )
}
`;export{e as default};