var e=`import { Avatar } from '../../../ui/avatars'
import { colourOf } from '../../../shared/protocol'
import { Counter, Say, Travel } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import { ARROWS, FIXED, lane, TREASURES, type Public } from './engine'
import { Arrow, arrowAt, GRAVEL, Hedge, HEDGE, mid, MOON, NIGHT, Treasure } from './pieces'

/** The garden from above, by moonlight. The tile that was pushed in and its whole row slide along. */
export function Board({ board: b, players }: BoardProps<Public>) {
  const name = (id: string) => findPlayer(players, id).name
  const s = b.slide
  const line = s ? lane(s.arrow) : []
  const step = s ? [{ x: 0, y: -100 }, { x: 100, y: 0 }, { x: 0, y: 100 }, { x: -100, y: 0 }][Math.floor(s.arrow / 3)]! : { x: 0, y: 0 }
  const from = (c: number) => { const p = mid(c); return { x: p.x + step.x, y: p.y + step.y } }
  const homes = Object.fromEntries(b.order.map((id) => [b.home[id]!, colourOf(findPlayer(players, id).colour).hex]))
  const got = b.last?.item
  const said = b.winner ? \`\${name(b.winner)} is home!\` : b.phase === 'walk' ? \`\${name(b.turn)} may walk\` : got != null ? \`\${name(b.last!.playerId)} found something!\` : \`\${name(b.turn)} moves the maze\`
  const total = b.left[b.order[0]!]! + b.found[b.order[0]!]!.length
  const cols = total > 8 ? 6 : total
  const slot = Math.min(56, 356 / cols)
  const high = 74 + Math.ceil(total / cols) * (slot + 4)
  const gap = Math.min(26, (640 - high * b.order.length) / b.order.length)
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={\`\${said}. \${b.order.map((id) => \`\${name(id)} has \${b.left[id]} treasures to find\`).join(', ')}\`}>
      <rect x="10" y="16" width="986" height="978" rx="34" fill="#000" opacity=".4" /><rect x="10" y="8" width="986" height="978" rx="34" fill="#17402C" stroke="#0d2417" strokeWidth="7" />
      {Array.from({ length: 30 }, (_, i) => { const t = i % 4, k = 60 + Math.floor(i / 4) * 124; return <circle key={i} cx={[k, 978, k + 40, 28][t]} cy={[26, k, 968, k + 30][t]} r={i % 3 ? 15 : 21} fill={HEDGE} /> })}
      <g transform="translate(71 65) scale(1.235)">
        <rect x="-6" y="-6" width="712" height="712" rx="4" fill="#0d2417" />
        {Array.from({ length: ARROWS }, (_, a) => { const p = arrowAt(a, 26); const shut = a === b.closed; return <g key={a} transform={\`translate(\${p.x} \${p.y}) rotate(\${p.turn}) scale(.85)\`} opacity={shut ? 0.75 : 1}><Arrow fill={shut ? '#7b8a80' : MOON} />{shut && <path d="M-14 -14 L14 14 M14 -14 L-14 14" stroke="#C9463D" strokeWidth="8" strokeLinecap="round" />}</g> })}
        <svg x="0" y="0" width="700" height="700" viewBox="0 0 700 700">
          {b.grid.map((t, c) => { const p = mid(c); const tile = <Hedge ways={t.ways} item={t.item} fixed={FIXED[c] !== undefined} home={homes[c]} />; return line.includes(c) ? <Travel key={\`\${c}-\${s!.n}\`} path={[from(c), p]} ms={850}>{tile}</Travel> : <g key={c} transform={\`translate(\${p.x} \${p.y})\`}>{tile}</g> })}
          {b.last && b.last.path.length > 1 && <path key={\`p\${b.turns}\`} d={\`M\${b.last.path.map((c) => \`\${mid(c).x} \${mid(c).y}\`).join('L')}\`} fill="none" stroke={colourOf(findPlayer(players, b.last.playerId).colour).hex} strokeWidth="9" strokeDasharray="1 17" strokeLinecap="round" />}
          {b.order.map((id) => {
            const c = b.at[id]!
            const same = b.order.filter((o) => b.at[o] === c)
            const k = same.indexOf(id)
            const off = same.length === 1 ? { x: 0, y: 0 } : { x: [-20, 20, -20, 20][k]!, y: [-20, 20, 20, -20][k]! }
            const i = line.indexOf(c)
            const path = b.last?.playerId === id ? b.last.path.map(mid) : b.phase === 'walk' && i > 0 ? [from(c), mid(c)] : [mid(c)]
            const p = findPlayer(players, id)
            return <Travel key={\`\${id}-\${b.last?.playerId === id ? \`w\${b.turns}\` : b.phase === 'walk' ? \`s\${s!.n}\` : c}\`} path={path} ms={b.phase === 'walk' ? 850 : 260}><g transform={\`translate(\${off.x} \${off.y})\`}><g className={id === b.turn && !b.winner ? 'glow' : undefined}>{id === b.turn && !b.winner && <circle r="34" fill="none" stroke="#fff" strokeWidth="6" />}</g><Counter p={p} r={same.length > 1 ? 21 : 27} fill={NIGHT} /></g></Travel>
          })}
        </svg>
      </g>
      <g transform="translate(1204 0)">
        <Say x={-186} y={14} w={372} h={104} size={44} colour={MOON} font="var(--font-display)" weight={600}>{said}</Say>
        <rect x="-186" y="126" width="372" height="178" rx="20" fill={NIGHT} stroke={MOON} strokeWidth="4" />
        <g transform="translate(-94 215) scale(1.42)"><Hedge ways={b.spare.ways} item={b.spare.item} /></g>
        {got != null ? <><g key={b.turns} className="pop"><g transform="translate(88 192) scale(1.15)"><circle r="46" fill="#FFF8E6" /><Treasure n={got} /></g></g><Say x={-10} y={250} w={190} h={50} size={26} colour={MOON}>{TREASURES[got]}</Say></> : <Say x={-10} y={140} w={190} h={150} size={29} colour={GRAVEL}>{b.closed !== null && b.phase === 'slide' ? 'The extra tile. Not back in where it came out.' : 'The extra tile'}</Say>}
        {b.order.map((id, i) => { const p = findPlayer(players, id); const hex = colourOf(p.colour).hex; const on = id === b.turn && !b.winner; return (
          <g key={id} transform={\`translate(0 \${334 + i * (high + gap)})\`}>
            <rect x="-186" width="372" height={high} rx="18" fill="#1b2d52" stroke={hex} strokeWidth={on ? 9 : 4} />
            <foreignObject x="-176" y="8" width="54" height="54"><Avatar avatar={p.avatar} colour={p.colour} className="block h-full w-full" /></foreignObject>
            <Say x={-114} y={8} w={292} h={54} size={p.name.length > 15 ? 25 : 30} colour="#fff" align="left">{p.name}</Say>
            {Array.from({ length: total }, (_, k) => { const f = b.found[id]![k]; return <g key={k} transform={\`translate(\${(k % cols - (cols - 1) / 2) * (slot + 3.5)} \${70 + slot / 2 + Math.floor(k / cols) * (slot + 4)}) scale(\${slot / 100})\`}>{f === undefined ? <><rect x="-40" y="-46" width="80" height="92" rx="10" fill={HEDGE} stroke={LEAFY} strokeWidth="6" /><path d="M0 -20 A20 20 0 1 0 18 12 A24 24 0 0 1 0 -20Z" fill={MOON} /></> : <><rect x="-46" y="-46" width="92" height="92" rx="14" fill="#FFF8E6" stroke={hex} strokeWidth="7" /><g transform="scale(.95)"><Treasure n={f} /></g></>}</g> })}
          </g>) })}
      </g>
    </svg>
  )
}
const LEAFY = '#8fc49a'
`;export{e as default};