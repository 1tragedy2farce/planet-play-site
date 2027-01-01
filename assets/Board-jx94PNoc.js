var e=`import { colourOf } from '../../../shared/protocol'
import { Avatar, Glyph } from '../../../ui/avatars'
import { findPlayer, type BoardProps } from '../../views'
import type { LandlordPublic } from './engine'
import { Globe, INK, PAPER, TINT } from './skin'
import { JAIL, POORHOUSE, price, rent, SPACES, spaceName } from './spaces'

const [W, H, CW, CH] = [1400, 1000, 170, 130]
const [TW, SH] = [(W - 2 * CW) / 9, (H - 2 * CH) / 9]
const HAND = { fontFamily: 'var(--font-display)', fontWeight: 600 }

/** Start is top right and play runs clockwise, as in the 1904 drawing. */
function box(i: number): { x: number; y: number; w: number; h: number } {
  const side = Math.floor(i / 10)
  const k = i % 10
  if (k === 0) return { x: side < 2 ? W - CW : 0, y: side === 0 || side === 3 ? 0 : H - CH, w: CW, h: CH }
  if (side === 0) return { x: W - CW, y: CH + (k - 1) * SH, w: CW, h: SH }
  if (side === 1) return { x: W - CW - k * TW, y: H - CH, w: TW, h: CH }
  if (side === 2) return { x: 0, y: H - CH - k * SH, w: CW, h: SH }
  return { x: CW + (k - 1) * TW, y: 0, w: TW, h: CH }
}
const PIPS = [[], [[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]] as number[][][]
const Die = ({ v, x }: { v: number; x: number }) => <g transform={\`translate(\${x} 0)\`}><rect x="-41" y="-41" width="82" height="82" rx="12" fill="#fffaf0" stroke={INK} strokeWidth="5" />{PIPS[v]!.map(([a, b], i) => <circle key={i} cx={a! * 22} cy={b! * 22} r="8.500" fill={INK} />)}</g>

function Cell({ i, b, players }: { i: number } & Pick<BoardProps<LandlordPublic>, 'players'> & { b: LandlordPublic }) {
  const s = SPACES[i]!
  const { x, y, w, h } = box(i)
  const owner = s.kind === 'lot' ? b.deeds[s.lot] : s.kind === 'franchise' ? b.charters[s.name] : undefined
  const p = owner ? findPlayer(players, owner) : null
  const wide = h < 100
  const mid = \`translate(\${x + w / 2} \${y + h / 2})\`
  const line = (t: string, dy: number, size = 25, bold = false) => <text key={t + dy} y={dy} textAnchor="middle" fontSize={size} fontWeight={bold ? 600 : 800} fill={INK}>{t}</text>
  const body = () => {
    switch (s.kind) {
      case 'lot': return wide
        ? <>{line(\`Lot \${s.lot}\`, -4, 28)}{line(p ? \`rent $\${rent(s.lot)}\` : \`$\${price(s.lot)}\`, 26, 25, true)}</>
        : <>{line(\`Lot \${s.lot}\`, -14, 28)}{line(p ? \`rent $\${rent(s.lot)}\` : \`$\${price(s.lot)}\`, 20, 25, true)}</>
      case 'necessity': return i === JAIL
        ? <>{line('Coal $5', -38, 25)}<path d={\`M\${-w / 2} \${-22} H\${w / 2}\`} stroke={INK} strokeWidth="3" /><rect x="-62" y="-14" width="124" height="68" fill="#d8cbb0" stroke={INK} strokeWidth="3" />{[-44, -26, 26, 44].map((q) => <path key={q} d={\`M\${q} -14 V54\`} stroke={INK} strokeWidth="5" />)}<rect x="-34" y="4" width="68" height="34" fill="#d8cbb0" />{line('Jail', 30, 30)}</>
        : <>{line(s.name, wide ? -4 : -14, 27)}{line('$5', wide ? 26 : 20, 25, true)}</>
      case 'railroad': return <><path d={wide ? 'M-70 14 H70 M-70 28 H70' : 'M-48 18 H48 M-48 34 H48'} stroke={INK} strokeWidth="4" />{[-50, -30, -10, 10, 30, 50].filter((q) => wide || Math.abs(q) < 45).map((q) => <path key={q} d={\`M\${q} \${wide ? 8 : 12} v\${wide ? 26 : 28}\`} stroke={INK} strokeWidth="5" />)}{line('R.R. $5', wide ? -6 : -14, 27)}</>
      case 'franchise': return <>{line(s.name, wide ? -4 : -14, 28)}{line('Franchise', wide ? 22 : 18, 24)}</>
      case 'luxury': return <>{line('Luxury', wide ? -4 : -14, 28)}{line('$50', wide ? 26 : 20, 25, true)}</>
      case 'legacy': return <>{line('Legacy', -14, 28)}{line('+$100', 20, 25, true)}</>
      case 'start': return <><g transform="translate(0 -14) scale(.88)"><Globe /></g>{line('Mother Earth', 52, 25)}</>
      case 'park': return <>{line('Public Park', -36, 26)}<path d={\`M\${-w / 2} -20 H\${w / 2}\`} stroke={INK} strokeWidth="3" /><path d="M-68 54 V12 L0 -12 68 12 V54Z" fill="#d8cbb0" stroke={INK} strokeWidth="3" />{line('Poorhouse', 40, 25)}</>
      case 'trespass': return wide ? <>{line('No Trespassing', -4, 24)}{line('Go to jail', 23, 24)}</> : <>{line('No', -22, 30)}{line('Trespassing', 8, 28)}{line('Go to jail', 40, 25)}</>
    }
  }
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={TINT[s.kind]} stroke={INK} strokeWidth="3" />
      <g transform={mid}>{body()}</g>
      {p && <g><rect x={x + 1.5} y={wide ? y + 1.5 : y + h - 17} width={wide ? 16 : w - 3} height={wide ? h - 3 : 15.500} fill={colourOf(p.colour).hex} stroke={INK} strokeWidth="2" />
        <circle cx={wide ? x + w - 19 : x + w - 18} cy={y + 18} r="14" fill={colourOf(p.colour).hex} stroke={INK} strokeWidth="2" /><foreignObject x={(wide ? x + w - 19 : x + w - 18) - 9} y={y + 9} width="18" height="18"><Glyph colour={p.colour} fill="#0A1024" className="block h-[18px] w-[18px]" /></foreignObject></g>}
      {s.kind === 'lot' && b.mortgaged.includes(s.lot) && <text x={wide ? x + w - 39 : x + 8} y={wide ? y + 23 : y + 25} textAnchor={wide ? 'end' : 'start'} fontSize="17" fontWeight="700" fill="#8c2f1b">loan</text>}
    </g>
  )
}

export function Board({ board: b, players }: BoardProps<LandlordPublic>) {
  const turn = findPlayer(players, b.turn)
  const here = b.players[b.turn]?.at ?? 0
  const tickets = b.phase === 'tickets'
  return (
    <svg viewBox="-6 -6 1412 1012" className="h-full w-full" role="img" aria-label={b.note}>
      <rect width={W} height={H} fill={PAPER} />
      {SPACES.map((_, i) => <Cell key={i} i={i} b={b} players={players} />)}
      <rect width={W} height={H} fill="none" stroke={INK} strokeWidth="8" />
      {!tickets && b.phase !== 'done' && (() => { const q = box(here); return <rect className="glow" x={q.x + 4} y={q.y + 4} width={q.w - 8} height={q.h - 8} fill="none" stroke="#b3341c" strokeWidth="8" /> })()}

      {/* middle of the board */}
      <g transform="translate(700 0)">
        <text y="222" textAnchor="middle" fontSize="44" fill={INK} style={HAND}>The Landlord’s Game</text>
        <path d="M-330 252 H-60 M60 252 H330" stroke={INK} strokeWidth="3" /><path d="M-26 252 L0 240 26 252 0 264Z" fill={INK} />
        <g transform="translate(0 352)">{tickets ? <>
          {[0, 1, 2].slice(0, Math.min(3, b.ticketsLeft)).map((k) => <rect key={k} x={-74 + k * 7} y={-56 - k * 6} width="134" height="100" fill={TINT.lot} stroke={INK} strokeWidth="4" />)}<text x="8" y="-4" textAnchor="middle" fontSize="27" fill={INK} style={HAND}>{b.ticketsLeft} left</text>
        </> : b.dice ? <g key={b.dice.n} className="tumble" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}><Die v={b.dice.values[0]} x={-54} /><Die v={b.dice.values[1]} x={54} /></g> : <text y="16" textAnchor="middle" fontSize="29" fill={INK} style={HAND}>{turn.name} throws first</text>}</g>
        <foreignObject x="-500" y="418" width="1000" height="96"><div key={b.note} className="rise" style={{ height: '100%', display: 'grid', placeItems: 'center', textAlign: 'center', font: '700 34px/1.15 var(--font-body)', color: INK }}>{tickets ? \`\${turn.name} is looking at a lot ticket\` : b.note}</div></foreignObject>
      </g>
      {b.order.map((id, i) => {
        const p = findPlayer(players, id)
        const h = b.players[id]!
        const n = b.order.length
        const w = 1020 / n - 16
        const lots = Object.values(b.deeds).filter((o) => o === id).length
        const rows: [string, string][] = [['Cash', \`$\${h.cash}\`], ['Lots', String(lots)], ['Luxuries', String(h.luxuries)], ['Loans', h.mortgages.length ? \`$\${h.mortgages.length * 100}\` : 'None'], ['Wealth', \`$\${h.worth}\`]]
        return (
          <g key={id} transform={\`translate(\${190 + i * (1020 / n) + 8} 530)\`}>
            <rect width={w} height="312" fill="#fffaf0" stroke={INK} strokeWidth="3" /><rect width={w} height="60" fill={colourOf(p.colour).hex} stroke={INK} strokeWidth="3" />
            <foreignObject x="6" y="2" width={w - 12} height="56"><div style={{ display: 'flex', alignItems: 'center', gap: 8, height: '100%', font: '700 27px/1 var(--font-body)', color: '#0A1024' }}><Avatar avatar={p.avatar} colour={p.colour} badge={false} className="h-[50px] w-[50px] shrink-0" /><span style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', paddingBlock: 5 }}>{p.name}</span></div></foreignObject>
            {rows.map(([k, v], r) => <g key={k} transform={\`translate(0 \${97 + r * 41})\`} fontSize="27" fill={INK}><text x="14">{k}</text><text x={w - 14} textAnchor="end" fontWeight="700">{v}</text></g>)}
            <text x={w / 2} y="300" textAnchor="middle" fontSize="24" fill="#5b4576" fontWeight="700">{h.place === 'jail' ? 'In jail' : h.place === 'poorhouse' ? 'In the Poorhouse' : h.circuits >= b.config.circuits ? 'Finished' : \`Round \${h.circuits + 1} of \${b.config.circuits}\`}</text>
          </g>
        )
      })}

      {b.order.map((id) => {
        const p = findPlayer(players, id)
        const h = b.players[id]!
        const q = box(h.at)
        const mates = b.order.filter((o) => b.players[o]!.at === h.at)
        const k = mates.indexOf(id)
        const low = h.at === JAIL ? (h.place === 'jail' ? 26 : -30) : h.at === POORHOUSE ? (h.place === 'poorhouse' ? 26 : -30) : 0
        const gap = Math.min(46, (q.w - 56) / Math.max(1, mates.length - 1))
        return (
          <g key={id} style={{ transform: \`translate(\${q.x + q.w / 2 + (k - (mates.length - 1) / 2) * gap}px, \${q.y + q.h / 2 + low}px)\`, transition: 'transform .7s cubic-bezier(.4,.1,.3,1)' }}>
            <circle r="31" cy="3" fill="#000" opacity=".35" /><circle r="30" fill="#fffaf0" stroke={colourOf(p.colour).hex} strokeWidth="6" />
            <foreignObject x="-26" y="-26" width="52" height="52"><Avatar avatar={p.avatar} colour={p.colour} badge={false} className="h-[52px] w-[52px]" /></foreignObject>
          </g>
        )
      })}
      <title>{\`\${turn.name} is on \${spaceName(here)}\`}</title>
    </svg>
  )
}
`;export{e as default};