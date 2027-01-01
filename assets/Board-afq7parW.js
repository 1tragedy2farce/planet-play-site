var e=`import { Counter, Glide, Plate, Say } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import type { Public } from './engine'
import { place, ROUTE, TILE } from './route'
import { Back, Castle, DARK, Face, PINK, Shape, TINT, Treat } from './sweets'
import { LAST, SHORTCUTS, SPACES, STICKY } from './trail'

const HALF = 37
const px = (i: number) => { const { x, y } = place(i); return \`\${x} \${y}\` }
/** Where several pieces share a space they stand a little apart. */
const NUDGE = [[[0, 0]], [[-17, 0], [17, 0]], [[-18, 10], [18, 10], [0, -18]], [[-17, -15], [17, -15], [-17, 17], [17, 17]], [[-20, -16], [20, -16], [0, 0], [-20, 18], [20, 18]], [[-22, -16], [0, -16], [22, -16], [-22, 18], [0, 18], [22, 18]]] as const

/** A path of boiled sweets winding through icing hills to a gingerbread castle. */
export function Board({ board: b, players }: BoardProps<Public>) {
  const bridge = Object.entries(SHORTCUTS).map(([from, s]) => ({ from: place(Number(from)), to: place(s.to), name: s.name }))
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={b.last?.note ?? 'Sugar Trail'}>
      <rect width="1090" height="1000" rx="34" fill="#ffe3ee" /><path d="M0 700 Q200 610 420 690 T880 660 T1090 700 V966 Q1090 1000 1056 1000 H34 Q0 1000 0 966Z" fill="#ffd0e2" /><path d="M0 330 Q240 250 480 330 T1090 300 V560 Q800 470 520 560 T0 540Z" fill="#fff3f8" />
      {/* Icing, and a few sweets growing between the rows. */}
      {[[250, 866], [610, 866], [905, 866], [420, 748], [790, 748], [300, 630], [690, 630], [930, 630], [470, 512], [800, 512], [250, 394], [620, 394], [890, 394], [430, 276], [760, 276], [330, 158], [650, 158], [900, 158]].map(([x, y], i) => <g key={i} transform={\`translate(\${x} \${y}) scale(.36)\`} opacity=".9">{i % 3 === 0 ? <Treat picture="lollipop" /> : i % 3 === 1 ? <path d="M-30 26 Q-30 -30 0 -30 Q30 -30 30 26Z" fill={['#8e4cc2', '#ff8a2a', '#3fae5a'][i % 4 % 3]} /> : <Treat picture="candy cane" />}</g>)}
      <path d={ROUTE} fill="none" stroke="#7a4326" strokeWidth={HALF * 2 + 18} strokeLinejoin="round" strokeLinecap="round" transform="translate(0 6)" />
      <path d={ROUTE} fill="none" stroke="#fff" strokeWidth={HALF * 2 + 14} strokeLinejoin="round" strokeLinecap="round" />
      {SPACES.map((s, i) => {
        if (!s) return null
        const p = place(i)
        return (
          <g key={i} transform={\`translate(\${p.x} \${p.y}) rotate(\${p.a})\`}>
            <rect x={-TILE / 2 + 2} y={-HALF} width={TILE - 4} height={HALF * 2} rx="11" fill={s.colour ? TINT[s.colour] : PINK} />
            {s.colour && <><rect x={-TILE / 2 + 8} y={-HALF + 5} width={TILE - 16} height="9" rx="4.500" fill="#fff" opacity=".45" /><g transform={\`rotate(\${-p.a}) scale(.62)\`} opacity=".9"><Shape colour={s.colour} /></g></>}
            {STICKY[i] && b.config.sticky && <g transform={\`rotate(\${-p.a})\`}><path d="M-34 14 q8.500 -14 17 0 t17 0 t17 0 t17 0 V34 q-8.500 18 -17 0 q-8.500 26 -17 0 q-8.500 14 -17 0 q-8.500 20 -17 0Z" fill="#6b3b1d" stroke="#fff" strokeWidth="3" /></g>}
          </g>
        )
      })}
      {SPACES.map((s, i) => s?.picture ? <g key={i} transform={\`translate(\${px(i)})\`}><circle r="44" fill="#fff" stroke="#ff6ea9" strokeWidth="6" /><g transform="scale(.7)"><Treat picture={s.picture} /></g></g> : null)}
      {/* The two shortcuts: a rainbow, and a tunnel through a hill of gumdrops. */}
      {bridge.map(({ from: f, to: t, name }, k) => k === 0
        ? <g key={name} fill="none" strokeWidth="7" opacity=".85" strokeLinecap="round">{['#e5383b', '#ff8a2a', '#ffc928', '#3fae5a', '#2f8fe0', '#8e4cc2'].map((c, i) => <path key={c} d={\`M\${f.x + i * 7 - 18} \${f.y - HALF + 2} C\${f.x - 60 + i * 7} \${f.y - 210} \${t.x - 110 + i * 7} \${t.y + 200} \${t.x + i * 7 - 18} \${t.y + HALF - 2}\`} stroke={c} />)}</g>
        : <g key={name}><path d={\`M\${f.x} \${f.y} C\${f.x + 100} \${f.y - 40} \${t.x - 40} \${t.y + 120} \${t.x} \${t.y + HALF}\`} fill="none" stroke="#3b1236" strokeWidth="26" strokeLinecap="round" opacity=".28" /><path d={\`M\${f.x} \${f.y} C\${f.x + 100} \${f.y - 40} \${t.x - 40} \${t.y + 120} \${t.x} \${t.y + HALF}\`} fill="none" stroke="#fff" strokeWidth="5" strokeDasharray="4 15" strokeLinecap="round" /></g>)}
      <g transform="translate(66 925)"><circle r="54" fill={DARK} stroke="#fff" strokeWidth="6" /><text y="10" textAnchor="middle" fontWeight="600" fontSize="24" fill="#ffd257" style={{ fontFamily: 'var(--font-display)' }}>Start</text></g>
      <g transform="translate(116 160) scale(.64)"><Castle /></g>
      {b.order.map((id) => {
        const at = b.at[id]!
        const here = b.order.filter((o) => b.at[o] === at)
        const [dx, dy] = NUDGE[here.length - 1]![here.indexOf(id)] ?? [0, 0]
        const p = at >= LAST ? { x: 116, y: 128 } : place(at)
        return <Glide key={id} x={p.x + dx} y={p.y + dy} ms={900}>{b.turn === id && !b.winner && <circle className="glow" r="42" fill="none" stroke={DARK} strokeWidth="8" />}<Counter p={findPlayer(players, id)} r={here.length > 2 ? 25 : 31} />{b.stuck[id] && <path d="M-32 12 q8 -10 16 0 t16 0 t16 0 t16 0 v10 q-8 16 -16 0 q-8 22 -16 0 q-8 14 -16 0 q-8 18 -16 0Z" fill="#6b3b1d" />}</Glide>
      })}
      <g transform="translate(1245 0)">
        <g transform="translate(-22 218) rotate(-4)"><Back /></g>
        {b.last && <g transform="translate(14 226) rotate(3)"><g key={b.last.n} className="land"><Face card={b.last.card} /></g></g>}
        <text y="412" textAnchor="middle" fontSize="28" fontWeight="700" fill="#ffe7f0">{b.deckLeft} cards left</text>
        <rect x="-140" y="436" width="280" height="150" rx="26" fill="#fff8ec" /><Say x={-128} y={440} w={256} h={142} size={26} colour={DARK}>{b.last?.note ?? \`\${findPlayer(players, b.turn).name} goes first\`}</Say>
        {b.order.map((id, i) => <g key={id} transform={\`translate(0 \${640 + i * (b.order.length > 5 ? 62 : 74)})\`}><Plate p={findPlayer(players, id)} w={278} h={58} active={b.turn === id && !b.winner} fill="#42163b" ink="#fff" accent="#ffd257" value={b.at[id]! >= LAST ? 'Home!' : b.stuck[id] ? 'Stuck' : LAST - b.at[id]!} /></g>)}
      </g>
    </svg>
  )
}
`;export{e as default};