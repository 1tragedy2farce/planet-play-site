var e=`import { Counter, Glide, Say, Travel } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import { CHUTES, GOAL, LADDERS, type Public } from './engine'
import { bend, BARK, Chute, CHUTE_LIST, CREAM, Deed, Ladder, LADDER_LIST, Leaves, LEAF, NIGHT, PLANK, Spinner, spot, SQ } from './pieces'

const [X, Y] = [130, 50]
/** A hundred squares nailed to a tree trunk, with the spinner on the right. */
export function Board({ board: b, players }: BoardProps<Public>) {
  const l = b.last
  const name = (id: string) => findPlayer(players, id).name
  const way = l?.way === 'ladder' ? LADDERS[l.land] : l?.way === 'chute' ? CHUTES[l.land] : null
  const said = b.phase === 'done' ? \`\${name(b.turn)} wins the Blue Ribbon!\` : b.phase === 'spin' ? \`\${name(b.turn)}, spin!\` : l!.stuck ? \`\${l!.spin} is too many. \${name(l!.playerId)} waits\` : \`\${name(l!.playerId)} moves \${l!.spin}\`
  const sharing = (id: string) => { const here = b.order.filter((o) => b.at[o] === b.at[id]); const i = here.indexOf(id); return here.length > 1 ? { x: (i % 2 ? 1 : -1) * 21, y: here.length > 2 ? (i < 2 ? -19 : 19) : 0 } : { x: 0, y: 0 } }
  const place = (id: string) => (b.at[id] ? spot(b.at[id]!) : { x: -64, y: spot(0).y - b.order.indexOf(id) * 74 })
  const path = l && !l.stuck ? [...(l.from ? [] : [place(l.playerId).y ? { x: -64, y: spot(0).y - b.order.indexOf(l.playerId) * 74 } : spot(0)]), ...Array.from({ length: l.land - l.from + (l.from ? 1 : 0) }, (_, i) => spot(l.from + i + (l.from ? 0 : 1))), ...(l.way === 'chute' ? [0.2, 0.4, 0.6, 0.8, 1].map((t) => bend(l.land, l.to, t)) : l.way ? [spot(l.to)] : [])] : null
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={\`\${b.order.map((id) => \`\${name(id)} on \${b.at[id] || 'start'}\`).join(', ')}. \${said}\`}>
      <rect x="0" y="380" width="112" height="600" rx="24" fill={NIGHT} opacity=".45" /><text x="56" y="970" textAnchor="middle" fontWeight="600" fontSize="24" fill={CREAM} style={{ fontFamily: 'var(--font-display)' }}>Start</text>
      <g transform={\`translate(\${X} \${Y})\`}>
        <rect x="-16" y="-10" width="932" height="944" rx="20" fill="#000" opacity=".35" /><rect x="-16" y="-16" width="932" height="932" rx="20" fill={BARK} stroke="#2b160b" strokeWidth="5" />
        {Array.from({ length: GOAL }, (_, i) => { const n = i + 1; const p = spot(n); const row = Math.floor(i / 10); const good = LADDERS[n], bad = CHUTES[n]; return (
          <g key={n} transform={\`translate(\${p.x - SQ / 2} \${p.y - SQ / 2})\`}>
            <rect x="2" y="2" width={SQ - 4} height={SQ - 4} rx="9" fill={n === GOAL ? '#4E8FD0' : good ? '#CFE39A' : bad ? '#F6B9A0' : (i + row) % 2 ? PLANK : '#E3B670'} />
            <path d={\`M10 \${30 + (n * 7) % 14} q30 -8 66 2 M12 \${62 + (n * 5) % 12} q34 8 62 -2\`} stroke="#8a5a2a" strokeOpacity=".22" strokeWidth="3" fill="none" />
          </g>) })}
        {CHUTE_LIST.map((n, i) => <Chute key={n} from={n} to={CHUTES[n]!.to} i={i} />)}
        {LADDER_LIST.map((n) => <Ladder key={n} from={n} to={LADDERS[n]!.to} />)}
        <g transform={\`translate(\${spot(100).x} \${spot(100).y + 6})\`}><path d="M-12 8 L-20 38 L-4 30 L0 40 L4 30 L20 38 L12 8Z" fill="#2B5E9E" /><circle r="27" fill="#2B5E9E" /><circle r="19" fill={CREAM} /><path d="M0 -13 L4 -4 L13 -3 L6 3 L8 12 L0 7 L-8 12 L-6 3 L-13 -3 L-4 -4Z" fill="#F0B030" /></g>
        {[...LADDER_LIST, ...CHUTE_LIST].map((n) => { const p = spot(n); return <g key={n} transform={\`translate(\${p.x + 6} \${p.y + 8})\`}><circle r="33" fill={LADDERS[n] ? '#EAF6C8' : '#FFE1D3'} stroke={LADDERS[n] ? '#4C8A2F' : '#C23B22'} strokeWidth="5" /><g transform="scale(.82)"><Deed n={n} /></g></g> })}
        {Array.from({ length: GOAL }, (_, i) => { const p = spot(i + 1); return <text key={i} x={p.x - 38} y={p.y - 21} fontSize="22" fontWeight="800" fill="#3a1d0c" stroke={CREAM} strokeWidth="5" paintOrder="stroke">{i + 1}</text> })}
        {b.order.filter((id) => id !== l?.playerId).concat(l ? [l.playerId] : []).map((id) => {
          const p = place(id), o = b.at[id] ? sharing(id) : { x: 0, y: 0 }
          const r = b.at[id] && (o.x || o.y) ? 25 : 31
          const piece = <g transform={\`translate(\${o.x} \${o.y})\`}>{b.phase === 'spin' && id === b.turn && <circle className="glow" r={r + 10} fill="none" stroke="#fff" strokeWidth="7" />}<Counter p={findPlayer(players, id)} r={r} fill={CREAM} /></g>
          return path && id === l!.playerId ? <Travel key={\`\${id}-\${b.spins}\`} path={path} ms={230}>{piece}</Travel> : <Glide key={id} x={p.x} y={p.y}>{piece}</Glide>
        })}
      </g>
      <Leaves x={1110} y={116} r={80} /><Leaves x={1336} y={360} r={56} c="#3F8457" /><Leaves x={1322} y={92} r={62} c="#4F9A5B" />
      <g transform="translate(1228 262) scale(1.42)"><Spinner face={l?.spin ?? null} turns={b.spins} /></g>
      <Say x={1070} y={424} w={316} h={130} size={42} colour="#fff" font="var(--font-display)" weight={600}>{said}</Say>
      <g transform="translate(1070 566)"><rect width="316" height="372" rx="26" fill={CREAM} stroke={BARK} strokeWidth="8" /><circle cx="22" cy="22" r="6" fill={BARK} /><circle cx="294" cy="22" r="6" fill={BARK} />
        {way ? <g key={b.spins} className="fade" style={{ animation: 'fade .5s 1s both' }}><g transform="translate(158 88) scale(1.9)"><Deed n={l!.land} /></g><Say x={18} y={152} w={280} h={104} size={28} colour="#2b160b">{\`\${name(l!.playerId)} \${way.deed}\`}</Say><rect x="30" y="262" width="256" height="4" fill={l!.way === 'ladder' ? '#4C8A2F' : '#C23B22'} /><Say x={18} y={270} w={280} h={92} size={27} colour={l!.way === 'ladder' ? '#3c7222' : '#b03319'}>{\`\${l!.way === 'ladder' ? 'Up' : 'Down'} to \${way.to}: \${way.then}\`}</Say></g>
          : <><g transform="translate(92 92) scale(1.1)"><Deed n={21} /></g><g transform="translate(228 92) scale(1.1)"><Deed n={49} /></g><Say x={20} y={152} w={276} h={100} size={29} colour={LEAF}>Good deeds climb the ladders</Say><Say x={20} y={256} w={276} h={100} size={29} colour="#b03319">Naughty deeds slide down the chutes</Say></>}
      </g>
    </svg>
  )
}
`;export{e as default};