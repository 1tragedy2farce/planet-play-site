var e=`import { plural } from '../../../shared/game'
import { Avatar } from '../../../ui/avatars'
import { colourOf } from '../../../shared/protocol'
import { Say } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import { CURIOS, shape, type Public } from './engine'
import { BRASS, Card, Curio, INK, MOSS, PAPER, WALNUT } from './pieces'

/** An open cabinet drawer full of cards. Columns have letters and rows have numbers, the same as on the phones. */
export function Board({ board: b, players }: BoardProps<Public>) {
  const [w, h] = shape(b.config.pairs)
  const size = Math.min(930 / w, 890 / h / 1.03)
  const [cw, ch] = [size, size * 1.03]
  const [x0, y0] = [52 + (936 - w * cw) / 2 + cw / 2, 62 + (896 - h * ch) / 2 + ch / 2]
  const name = (id: string) => findPlayer(players, id).name
  const pic = b.up.length ? b.faces[b.up.at(-1)!]! : null
  const said = b.phase === 'done' ? 'Every pair is found' : b.phase === 'show' ? (b.last!.match ? \`A match for \${name(b.last!.playerId)}!\` : 'No match') : b.up.length ? \`\${name(b.turn)} needs the other one\` : \`\${name(b.turn)} to turn up two\`
  const rowH = Math.min(92, 460 / b.order.length)
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={\`\${said}. \${b.order.map((id) => \`\${name(id)} \${plural(b.got[id]!, 'pair')}\`).join(', ')}\`}>
      <rect x="4" y="14" width="1016" height="980" rx="26" fill="#000" opacity=".4" /><rect x="4" y="6" width="1016" height="980" rx="26" fill={WALNUT} stroke={INK} strokeWidth="6" /><rect x="40" y="50" width="960" height="918" rx="12" fill="#1D332B" stroke="#3a2414" strokeWidth="7" />
      {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={\`M20 \${80 + i * 160} q10 70 -3 130 M1008 \${100 + i * 150} q-10 60 2 120\`} stroke="#3a2414" strokeWidth="4" fill="none" opacity=".6" />)}
      {Array.from({ length: w }, (_, i) => <text key={i} x={x0 + i * cw} y="39" textAnchor="middle" fontSize="27" fontWeight="700" fill="#F2DDAE">{'ABCDEFGHI'[i]}</text>)}{Array.from({ length: h }, (_, i) => <text key={i} x="23" y={y0 + i * ch + 9} textAnchor="middle" fontSize="27" fontWeight="700" fill="#F2DDAE">{i + 1}</text>)}
      {b.faces.map((f, i) => {
        const x = x0 + (i % w) * cw, y = y0 + Math.floor(i / w) * ch
        const owner = b.owner[i]
        const up = b.up.includes(i)
        const k = (size - 6) / 100
        if (owner) { const p = players.find((q) => q.id === owner); return <g key={i} transform={\`translate(\${x} \${y}) scale(\${k})\`} opacity=".5"><rect x="-46" y="-48" width="92" height="96" rx="11" fill="none" stroke={p ? colourOf(p.colour).hex : '#8b8b7a'} strokeWidth="3" strokeDasharray="8 8" /><g transform="scale(.6)" opacity=".6"><Curio n={f!} /></g></g> }
        return <g key={i} transform={\`translate(\${x} \${y}) scale(\${k})\`}><g key={up ? 'up' : 'down'} className={up ? 'pop' : undefined}>{up && <rect className={b.phase === 'show' && b.last!.match ? 'glow' : undefined} x="-54" y="-56" width="108" height="112" rx="15" fill={b.phase === 'show' ? (b.last!.match ? '#8FD06A' : '#D9603B') : BRASS} />}<Card n={f} /></g></g>
      })}
      <g transform="translate(1212 0)">
        <rect x="-176" y="16" width="352" height="446" rx="14" fill={PAPER} stroke={BRASS} strokeWidth="8" /><rect x="-160" y="32" width="320" height="414" rx="8" fill="none" stroke={BRASS} strokeWidth="2" />
        <Say x={-158} y={36} w={316} h={118} size={34} colour={INK} font="var(--font-display)" weight={600}>{said}</Say>
        {pic !== null ? <g key={b.up.length + b.turns * 2} className="pop"><g transform="translate(0 256) scale(2)"><Curio n={pic} /></g></g> : <g transform="translate(0 256)" fill="none" stroke={MOSS} strokeWidth="6"><circle r="66" strokeDasharray="4 14" strokeLinecap="round" /><path d="M0 -24 a18 18 0 0 1 9 34 L16 40 H-16 L-9 10 a18 18 0 0 1 9 -34Z" fill={MOSS} /></g>}
        <Say x={-158} y={352} w={316} h={86} size={34} colour={MOSS} font="var(--font-display)" weight={600}>{pic !== null ? CURIOS[pic] : \`\${plural(b.config.pairs - b.order.reduce((t, id) => t + b.got[id]!, 0), 'pair')} left\`}</Say>
        {b.order.map((id, i) => { const p = findPlayer(players, id); const on = id === b.turn && b.phase !== 'done'; const y = 492 + i * rowH; const hh = rowH - 10; return (
          <g key={id} transform={\`translate(-176 \${y})\`}>
            <rect width="352" height={hh} rx="10" fill="#6B4528" stroke={on ? colourOf(p.colour).hex : INK} strokeWidth={on ? 8 : 4} />
            <foreignObject x="10" y={(hh - 56) / 2} width="56" height="56"><Avatar avatar={p.avatar} colour={p.colour} className="block h-full w-full" /></foreignObject>
            <text x="76" y={hh / 2 + 10} fontSize="29" fontWeight="700" fill={PAPER} textLength={p.name.length > 13 ? 190 : undefined} lengthAdjust="spacingAndGlyphs">{p.name}</text>
            <circle cx="310" cy={hh / 2} r="29" fill={BRASS} stroke={INK} strokeWidth="4" /><text x="310" y={hh / 2 + 11} textAnchor="middle" fontSize="32" fontWeight="800" fill={INK}>{b.got[id]}</text>
          </g>) })}
      </g>
    </svg>
  )
}
`;export{e as default};