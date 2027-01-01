var e=`import { Glide, Plate, Say } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import { BUGS, INFO, type Public } from './engine'
import { AMBER, BONE, CHAR, frame, hexagon, Leaf, LIGHT, Pile, R, spot, Tile } from './pieces'

const FLOOR = [[90, 930, 40, 1.5, '#5c4522'], [330, 990, -30, 1.2, '#4c4a22'], [1290, 160, 160, 1.5, '#4c4a22'], [1090, 40, 200, 1.2, '#6b4a20'], [1330, 930, -60, 1.4, '#5c4522'], [60, 170, 120, 1.3, '#6b4a20'], [700, 1010, 10, 1.1, '#5c4522']] as const
/** The hive in the middle grows as it likes, and the camera keeps all of it in view. */
export function Board({ board: b, players }: BoardProps<Public>) {
  const player = (id: string) => findPlayer(players, id)
  const name = (id: string) => player(id).name
  const f = frame(b.hive, 0.35), W = 860, H = 820
  const k = Math.min(W / f.w, H / f.h, 1.9)
  const active = b.offer === null ? b.turn : 1 - b.offer
  const title = b.over ? (b.over.winner === null ? 'A draw' : \`\${name(b.sides[b.over.winner])} wins\`) : b.offer !== null ? \`\${name(b.sides[b.offer])} offers a draw\` : \`\${name(b.sides[b.turn])} to play\`
  const l = b.last
  const what = b.over?.reason ?? (b.mustQueen ? 'The Queen Bee has to come in now' : l ? \`\${name(l.playerId)} \${l.type === 'place' ? 'brought in' : l.type === 'lift' ? 'lifted' : 'moved'} \${INFO[l.bug].n > 1 ? (l.bug === 'ant' ? 'an' : 'a') : 'the'} \${INFO[l.bug].name}\` : 'Surround the other Queen Bee')
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={\`\${title}. \${what}. \${b.queens.map((n, i) => (n === null ? '' : \`\${name(b.sides[i]!)}'s Queen Bee has \${n} of 6 sides taken.\`)).join(' ')}\`}>
      {FLOOR.map(([x, y, turn, s, c], i) => <g key={i} transform={\`translate(\${x} \${y}) rotate(\${turn}) scale(\${s})\`} opacity=".55"><Leaf fill={c} vein="#2a2013" /></g>)}
      <Say x={280} y={8} w={840} h={72} size={52} colour="#fff" font="var(--font-display)" weight={600}>{title}</Say>
      <Say x={280} y={80} w={840} h={42} size={28} colour="#F2E8CD" weight={600}>{what}</Say>
      <g style={{ transform: \`translate(\${700 - (f.x + f.w / 2) * k}px, \${556 - (f.y + f.h / 2) * k}px) scale(\${k})\`, transition: 'transform 600ms ease' }}>
        {l?.from && !b.over && <path d={hexagon(R - 6)} transform={\`translate(\${spot(l.from).x} \${spot(l.from).y})\`} fill="none" stroke="#F0B65A" strokeWidth="5" strokeDasharray="10 9" />}
        {Object.entries(b.hive).sort(([x], [y]) => spot(x).y - spot(y).y).map(([c, pile]) => {
          const { x, y } = spot(c), now = l?.to === c, up = pile.length - 1
          return (
            <g key={c} transform={\`translate(\${x} \${y})\`}>
              {now ? <><Pile pile={pile.slice(0, -1)} /><g key={l!.n} className={l!.type === 'place' ? 'pop' : undefined} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}><g transform={\`translate(\${up * 5} \${-up * 16})\`}><Tile piece={pile[up]!} /></g></g></> : <Pile pile={pile} />}
              {now && !b.over && <path className="glow" d={hexagon(R + 1)} transform={\`translate(\${up * 5} \${-up * 16})\`} fill="none" stroke="#F0B65A" strokeWidth="6" strokeLinejoin="round" />}
              {b.over && pile.some((p) => p.bug === 'queen' && b.queens[p.side] === 6) && <path className="glow" d={hexagon(R + 1)} fill="none" stroke="#FF6B4A" strokeWidth="8" strokeLinejoin="round" />}
            </g>
          )
        })}
        {!Object.keys(b.hive).length && <path d={hexagon(R - 6)} fill="#00000040" stroke={BONE} strokeWidth="4" strokeDasharray="10 9" />}
      </g>
      {b.sides.map((id, i) => {
        const side = i as 0 | 1, kinds = BUGS.filter((x) => INFO[x].n > 0 && (b.config[x as 'ladybug'] ?? true)), n = b.queens[side]
        const gap = kinds.length > 5 ? 86 : 120, size = kinds.length > 5 ? 0.8 : 1.04
        return (
          <g key={id} transform={\`translate(\${i ? 1262 : 138} 0)\`}>
            <g transform="translate(0 50)"><Plate p={player(id)} w={260} h={66} round={14} active={!b.over && i === active} fill={side ? CHAR : BONE} ink={side ? BONE : CHAR} /></g>
            <rect x="-128" y="100" width="256" height="86" rx="14" fill="#1b140ccc" />
            <text y="134" textAnchor="middle" fontSize="24" fontWeight="700" fill="#F2E8CD">{n === null ? 'No Queen Bee yet' : 'Queen Bee'}</text>
            {[0, 1, 2, 3, 4, 5].map((x) => <path key={x} d={hexagon(13)} transform={\`translate(\${-80 + x * 32} 162)\`} fill={n !== null && x < n ? (n === 6 ? '#FF6B4A' : AMBER) : 'none'} stroke={n !== null && x < n ? '#F0B65A' : '#8a7446'} strokeWidth="3" />)}
            <rect x="-128" y="200" width="256" height={kinds.length * gap + 66} rx="14" fill="#1b140c99" />
            <text y="234" textAnchor="middle" fontSize="23" fontWeight="600" fill="#D3C59C">{\`\${LIGHT[side]}, still to come\`}</text>
            {kinds.map((bug, j) => { const left = b.reserve[side][bug]; return <g key={bug} transform={\`translate(0 \${258 + (j + 0.5) * gap - 6})\`} opacity={left ? 1 : 0.28}><g transform={\`translate(-68 -3) scale(\${size * 0.84})\`}><Tile piece={{ bug, side }} /></g><text x="-8" y="0" fontSize="21" fontWeight="600" fill="#F2E8CD">{INFO[bug].name}</text><text x="-8" y="28" fontSize="27" fontWeight="800" fill="#F0B65A">{left ? \`× \${left}\` : 'none'}</text></g> })}
          </g>
        )
      })}
      {b.offer !== null && <Glide x={0} y={0}><g transform="translate(700 960)"><rect x="-330" y="-30" width="660" height="60" rx="30" fill={BONE} /><text y="10" textAnchor="middle" fontSize="28" fontWeight="700" fill={CHAR}>{\`\${name(b.sides[active]!)} says yes or no\`}</text></g></Glide>}
    </svg>
  )
}
`;export{e as default};