var e=`import { Avatar } from '../../../ui/avatars'
import { colourOf } from '../../../shared/protocol'
import { Say } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import { citiesOf, SLOT_COST, type Public } from './engine'
import { AREAS, CITIES, LINES } from './map'
import { areaName, BOARD, BRASS, CREAM, DEEP, GLOW, House, Lamp, MINT, PlantCard, PLATES, RED, Step3Card, TEAL, TINT, Token } from './pieces'
import { FUELS, priceOf, STEP3, TOKENS, type Fuel } from './plants'

const PHASE: Record<Public['phase'], string> = { areas: 'Which country?', plants: 'Auction power plants', lose: 'Auction power plants', trim: 'Auction power plants', fuel: 'Buy resources', build: 'Build', power: 'Bureaucracy', done: 'Lights on!' }
/** The tokens that lie on the space for this price, out of how many. */
const onSpace = (fuel: Fuel, count: number, price: number) => { let here = 0, all = 0; for (let k = 1; k <= TOKENS[fuel]; k++) if (priceOf(fuel, k) === price) { all++; if (k <= count) here++ } return { here, all } }

export function Board({ board: b, players }: BoardProps<Public>) {
  const P = (id: string) => findPlayer(players, id), name = (id: string) => P(id).name
  // The map is enlarged to the areas in play.
  const play = (c: number) => !b.areas.length || b.phase === 'areas' || b.areas.includes(CITIES[c]![1])
  const used = CITIES.filter((_, i) => play(i)), xs = used.map((c) => c[2]), ys = used.map((c) => c[3])
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  const fx = 752 / (x1 - x0), fy = 636 / (y1 - y0), kx = Math.min(fx, fy * 1.25, 1.7), ky = Math.min(fy, kx * 1.25)
  const X = (x: number) => 448 + (x - (x0 + x1) / 2) * kx, Y = (y: number) => 382 + (y - (y0 + y1) / 2) * ky
  // Each price tag goes to the spot on its line with the most room around it.
  const tags: [number, number, number][] = []
  for (const [p, q, cost] of LINES) if (play(p) && play(q)) {
    const A = CITIES[p]!, B = CITIES[q]!
    const free = (t: number) => { const x = X(A[2] + (B[2] - A[2]) * t), y = Y(A[3] + (B[3] - A[3]) * t); return { x, y, room: Math.min(26, ...CITIES.flatMap(([city, , cx, cy], i) => { if (!play(i)) return []; const words = city.split(' '), half = Math.max(...words.map((w) => w.length)) * 5.2; return [Math.hypot(x - X(cx), y - Y(cy)) - 34, Math.hypot(Math.max(0, Math.abs(x - X(cx)) - half), Math.max(0, Math.abs(y - Y(cy) - 39 - words.length * 8) - words.length * 9))] }), ...tags.map(([u, v]) => Math.hypot(x - u, y - v) - 13)) - Math.abs(t - 0.5) * 4 } }
    const best = [0.5, 0.45, 0.55, 0.4, 0.6, 0.35, 0.65, 0.3, 0.7, 0.25, 0.75].map(free).reduce((m, c) => (c.room > m.room + 0.5 ? c : m))
    tags.push([best.x, best.y, cost])
  }
  const a = b.auction
  const title = b.phase === 'done' ? 'The lights are on' : a ? (a.high ? \`\${name(a.high.id)} bids \${a.high.amount}\` : \`Plant \${a.plant}\`) : b.active.length === 1 ? \`\${name(b.active[0]!)}: \${{ areas: 'choose an area', plants: 'start an auction', lose: 'give up a plant', trim: 'too much fuel', fuel: 'buy resources', build: 'build', power: 'light cities', done: '' }[b.phase]}\` : b.phase === 'power' ? 'Everybody lights their cities' : PHASE[b.phase]
  const n = b.rank.length, rowH = Math.min(216, 684 / n - 8), tall = rowH > 180
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label="The control room">
      <defs>
        <clipPath id="bs-map"><rect x="8" y="8" width="880" height="772" rx="18" /></clipPath>
        <linearGradient id="bs-panel" x2="0" y2="1"><stop offset="0" stopColor="#34453F" /><stop offset="1" stopColor={BOARD} /></linearGradient>
        <pattern id="bs-dots" width="26" height="26" patternUnits="userSpaceOnUse"><circle cx="13" cy="13" r="1.6" fill="#00000024" /></pattern>
      </defs>
      <g clipPath="url(#bs-map)">
        <rect width="900" height="800" fill={TEAL} />
        {PLATES.map((e, i) => <path key={i} d={\`M\${e.map((p) => \`\${X(p.x).toFixed(1)} \${Y(p.y).toFixed(1)}\`).join('L')}Z\`} fill={play(i) ? TINT[CITIES[i]![1]] : '#24332F'} stroke={play(i) ? '#00000014' : '#00000030'} strokeWidth="2" />)}
        {PLATES.flatMap((e, i) => e.flatMap((p, j) => { const q = e[(j + 1) % e.length]!; return p.next > i && CITIES[p.next]![1] !== CITIES[i]![1] ? [<path key={\`\${i}-\${j}\`} d={\`M\${X(p.x)} \${Y(p.y)}L\${X(q.x)} \${Y(q.y)}\`} stroke={BOARD} strokeWidth="5" opacity=".55" strokeLinecap="round" />] : [] }))}
        <rect width="900" height="800" fill="url(#bs-dots)" />
        {LINES.map(([p, q]) => { const A = CITIES[p]!, B = CITIES[q]!, d = \`M\${X(A[2])} \${Y(A[3])}L\${X(B[2])} \${Y(B[3])}\`; return play(p) && play(q) ? <g key={\`\${p}-\${q}\`}><path d={d} stroke={BOARD} strokeWidth="9" /><path d={d} stroke={BRASS} strokeWidth="3" /></g> : null })}
        {CITIES.map(([city, , cx, cy], i) => {
          if (!play(i)) return null
          const houses = b.houses[i]!, words = city.split(' ')
          return (
            <g key={city} transform={\`translate(\${X(cx)} \${Y(cy)})\`}>
              <circle r="34" fill={BOARD} stroke={houses.length ? BRASS : '#55766D'} strokeWidth="4" />
              {SLOT_COST.map((cost, j) => { const id = houses[j], open = j < b.step; return <g key={cost} transform={\`translate(\${[-15, 15, 0][j]} \${[9, 9, -16][j]})\`}>{id ? <g className="pop" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}><Lamp p={P(id)} r={14} lit={Boolean(b.pay[id]) || b.phase === 'done'} /></g> : <><circle r="12" fill={open ? '#33443F' : '#141B1A'} stroke={open ? MINT : '#33443F'} strokeWidth="1.6" />{open && <text y="5.5" textAnchor="middle" fontSize="16" fontWeight="800" fill={CREAM} fontFamily="var(--font-body)">{cost}</text>}</>}</g> })}
              {words.map((w, l) => <text key={w} y={53 + l * 17} textAnchor="middle" fontSize="19" fontWeight="800" fill={BOARD} stroke={TINT[CITIES[i]![1]]} strokeWidth="5" paintOrder="stroke" strokeLinejoin="round" fontFamily="var(--font-body)">{w}</text>)}
            </g>
          )
        })}
        {b.phase !== 'areas' && tags.map(([x, y, cost], i) => <g key={i} transform={\`translate(\${x} \${y})\`}><circle r="15" fill={CREAM} stroke={BOARD} strokeWidth="2.5" /><text y="6.5" textAnchor="middle" fontSize="19" fontWeight="800" fill={BOARD} fontFamily="var(--font-body)">{cost}</text></g>)}
        {b.phase === 'areas' && AREAS.map((_, j) => { const c = CITIES.filter((x) => x[1] === j), on = b.areas.includes(j); return <g key={j} transform={\`translate(\${X(c.reduce((t, x) => t + x[2], 0) / 7)} \${Y(c.reduce((t, x) => t + x[3], 0) / 7)})\`}><rect x="-130" y="-26" width="260" height="52" rx="26" fill={on ? RED : BOARD} stroke={BRASS} strokeWidth="4" /><text y="9" textAnchor="middle" fontSize="25" fontWeight="800" fill={CREAM} fontFamily="var(--font-body)">{areaName(j)}</text></g> })}
      </g>
      <rect x="8" y="8" width="880" height="772" rx="18" fill="none" stroke={BRASS} strokeWidth="5" />

      <g transform="translate(8 790)">
        <rect width="880" height="202" rx="16" fill="url(#bs-panel)" stroke={BRASS} strokeWidth="3" />
        {Array.from({ length: 8 }, (_, i) => i + 1).map((price) => <g key={price} transform={\`translate(\${10 + (price - 1) * 94} 8)\`}>
          <rect width="88" height="186" rx="10" fill={MINT} /><rect width="88" height="34" rx="10" fill={BOARD} /><text x="44" y="26" textAnchor="middle" fontSize="25" fontWeight="800" fill={GLOW} fontFamily="var(--font-body)">{price}</text>
          {FUELS.map((f, r) => { const { here, all } = onSpace(f, b.fuel[f], price); return <g key={f}>{Array.from({ length: all }, (_, j) => <g key={j} transform={\`translate(\${f === 'uranium' ? 44 : 17 + j * 27} \${55 + r * 38})\`}><Token of={f} r={15} empty={j >= here} /></g>)}</g> })}
        </g>)}
        <g transform="translate(762 8)"><rect width="108" height="186" rx="10" fill={MINT} />{[10, 12, 14, 16].map((price, j) => <g key={price} transform={\`translate(0 \${j * 46})\`}><rect x="5" y="5" width="50" height="38" rx="8" fill={BOARD} /><text x="30" y="32" textAnchor="middle" fontSize="23" fontWeight="800" fill={GLOW} fontFamily="var(--font-body)">{price}</text><g transform="translate(80 24)"><Token of="uranium" r={15} empty={!onSpace('uranium', b.fuel.uranium, price).here} /></g></g>)}</g>
      </g>

      <g transform="translate(898 8)">
        <rect width="494" height="78" rx="14" fill={BOARD} stroke={b.active.length === 1 ? colourOf(P(b.active[0]!).colour).hex : BRASS} strokeWidth="4" />
        <Say x={12} y={3} w={470} h={40} size={27} colour={GLOW} weight={800}>{title}</Say><Say x={12} y={40} w={470} h={35} size={20} colour={CREAM} weight={600}>{b.last.text}</Say>
        {b.market.map((no, i) => { const half = b.step === 3 ? 3 : 4, on = a?.plant === no; return <g key={no} transform={\`translate(\${62 + (i % half) * 123 + (half === 3 ? 62 : 0)} \${140 + Math.floor(i / half) * 103})\`}>{no === STEP3 ? <Step3Card /> : <PlantCard no={no} on={on} dim={!on && !b.open.includes(no)} />}</g> })}
        {!b.market.length && <Say x={12} y={110} w={470} h={160} size={24} colour={CREAM}>No power plants left</Say>}
      </g>

      {b.rank.map((id, i) => {
        const p = P(id), y = 308 + i * (rowH + 8), on = b.active.includes(id), pay = b.pay[id], out = b.phase === 'plants' && (a ? a.out.includes(id) || b.bought.includes(id) : b.passed.includes(id) || b.bought.includes(id))
        const many = Math.max(3, b.keep), pw = (tall ? 478 : 290) / many, scale = Math.min((pw - 6) / 120, (rowH - 44) / 96, 1.06), row = tall ? 78 : rowH / 2 + 25, low = tall ? 78 : rowH - 18
        return (
          <g key={id} transform={\`translate(898 \${y})\`} opacity={out ? 0.72 : 1}>
            <rect width="494" height={rowH} rx="12" fill="url(#bs-panel)" stroke={on ? colourOf(p.colour).hex : '#55766D'} strokeWidth={on ? 6 : 2} />
            <foreignObject x="8" y="6" width={tall ? 350 : 186} height="44"><div style={{ display: 'flex', alignItems: 'center', gap: 8, height: '100%', color: CREAM, font: '700 22px/1 var(--font-body)' }}><span style={{ width: 40, height: 40, flexShrink: 0 }}><Avatar avatar={p.avatar} colour={p.colour} className="block h-full w-full" /></span><span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', paddingBlock: 4 }}>{p.name}</span></div></foreignObject>
            <g transform={\`translate(0 \${row})\`}><rect x="12" y="-18" width="92" height="36" rx="18" fill={DEEP} stroke={BRASS} strokeWidth="2" /><text x="58" y="8" textAnchor="middle" fontSize="23" fontWeight="800" fill={GLOW} fontFamily="var(--font-body)">{b.money[id]}</text><g transform="translate(128 0)"><House fill={colourOf(p.colour).hex} k={1.3} /></g><text x="148" y="8" fontSize="25" fontWeight="800" fill={CREAM} fontFamily="var(--font-body)">{citiesOf(b, id)}</text></g>
            {b.plants[id]!.map((no, j) => <g key={no} transform={\`translate(\${(tall ? 8 : 200) + pw / 2 + j * pw} \${tall ? rowH - 62 : rowH / 2 - 15}) scale(\${scale})\`}><PlantCard no={no} /></g>)}
            {FUELS.filter((f) => b.stock[id]![f]).map((f, j) => <g key={f} transform={\`translate(\${216 + j * 70} \${low})\`}><Token of={f} r={12} /><text x="17" y="8" fontSize="22" fontWeight="800" fill={CREAM} fontFamily="var(--font-body)">{b.stock[id]![f]}</text></g>)}
            {pay && <g className="pop" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}><rect x="376" y={(tall ? 44 : rowH) - 36} width="112" height="32" rx="16" fill={GLOW} /><text x="432" y={(tall ? 44 : rowH) - 12} textAnchor="middle" fontSize="21" fontWeight="800" fill={DEEP} fontFamily="var(--font-body)">+{pay.money}</text></g>}
          </g>
        )
      })}
    </svg>
  )
}
`;export{e as default};