var e=`import { Avatar } from '../../../ui/avatars'
import { useSvgId } from '../../../ui/planets'
import { colourOf } from '../../../shared/protocol'
import { Say } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import { BOX_NAME, LOWER, UPPER, type Box, type Public } from './engine'
import { CREAM, FELT, GILT, INKY, Ivory, Scroll } from './pieces'

const TOP = 262
const LABEL = 292

/** The gaming saloon of a paddle steamer: dice on the felt, and below them the ledger with everybody's score card. */
export function Board({ board: b, players }: BoardProps<Public>) {
  const id = useSvgId()
  const lead = b.order.reduce((a, x) => (b.totals[x]!.total > b.totals[a]!.total ? x : a), b.order[0]!)
  const who = findPlayer(players, b.done ? lead : b.turn)
  const rows: { key: string; name: string; box?: Box }[] = [
    ...UPPER.map((x) => ({ key: x, name: BOX_NAME[x], box: x as Box })), { key: 'bonus', name: 'Bonus for 63+' },
    ...LOWER.map((x) => ({ key: x, name: BOX_NAME[x], box: x as Box })), ...(b.config.jokers ? [{ key: 'chips', name: 'Bonus chips' }] : []), { key: 'total', name: 'Total' },
  ]
  const head = 76
  const rh = (1000 - TOP - head - 14) / rows.length
  const cw = Math.min(240, (1400 - 28 - LABEL) / b.order.length)
  const width = LABEL + cw * b.order.length
  const left = (1400 - width) / 2
  const last = b.last
  const note = b.done ? 'Every card is full' : b.rolls ? (b.rolls === 3 ? 'Now fill a box' : \`\${3 - b.rolls} \${b.rolls === 2 ? 'roll' : 'rolls'} left\`) : last ? \`\${findPlayer(players, last.playerId).name}: \${last.points} in \${BOX_NAME[last.box]}\${last.chip ? ', and a bonus chip' : ''}\` : b.opening.total ? \`Threw \${b.opening.total}, the highest, so goes first\` : 'First roll'
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={note}>
      <defs><radialGradient id={id + 'f'} cx=".5" cy=".3" r=".9"><stop offset="0" stopColor="#2f7d88" /><stop offset="1" stopColor={FELT} /></radialGradient><linearGradient id={id + 'w'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7a3b24" /><stop offset="1" stopColor="#4a2015" /></linearGradient></defs>
      <rect x="4" y="4" width="1392" height={TOP - 20} rx="30" fill={\`url(#\${id}w)\`} /><rect x="18" y="18" width="1364" height={TOP - 48} rx="20" fill={\`url(#\${id}f)\`} stroke={GILT} strokeWidth="4" />
      {[[24, 24, 0], [1376, 24, 90], [1376, TOP - 36, 180], [24, TOP - 36, 270]].map(([x, y, r]) => <g key={r} transform={\`translate(\${x} \${y}) rotate(\${r}) scale(.62)\`}><Scroll /></g>)}
      <foreignObject x="86" y="40" width="112" height="112"><Avatar avatar={who.avatar} colour={who.colour} className="block h-full w-full" /></foreignObject>
      <Say x={36} y={152} w={212} h={52} size={30} colour="#fff">{who.name}</Say>
      {b.dice.map((d, i) => <g key={i} transform={\`translate(\${392 + i * 148} \${b.kept[i] ? 134 : 120})\`}>{b.rolls ? <g key={b.kept[i] ? 'kept' : b.rolls} className={b.kept[i] ? undefined : 'tumble'} style={{ transformBox: 'fill-box', transformOrigin: 'center', animationDelay: \`\${i * 50}ms\` }}><g transform="scale(1.12)"><Ivory face={d} held={b.kept[i]} /></g></g> : <rect x="-54" y="-54" width="108" height="108" rx="22" fill="#0003" stroke={GILT} strokeWidth="4" strokeDasharray="10 9" opacity=".6" />}</g>)}
      <Say x={1086} y={34} w={264} h={170} size={30} colour={CREAM}>{note}</Say>

      <g transform={\`translate(\${left} \${TOP})\`}>
        <rect x="8" y="10" width={width} height={1000 - TOP - 14} rx="10" fill="#000" opacity=".35" /><rect width={width} height={1000 - TOP - 8} rx="10" fill={CREAM} />
        <text x="20" y={head - 24} fontWeight="600" fontSize="28" fill="#7a1f2a" style={{ fontFamily: 'var(--font-display)' }}>Score cards</text>
        {b.order.map((pid, c) => {
          const p = findPlayer(players, pid)
          const x = LABEL + c * cw
          const mine = b.turn === pid && !b.done
          return <g key={pid}><rect x={x} y="0" width={cw} height={1000 - TOP - 8} fill={colourOf(p.colour).hex} opacity={mine ? 0.34 : 0.1} /><foreignObject x={x + 4} y="4" width={cw - 8} height={head - 8}><div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, height: '100%', color: INKY, font: '800 27px/1.2 var(--font-body)' }}><span style={{ width: 62, height: 62, flexShrink: 0 }}><Avatar avatar={p.avatar} colour={p.colour} className="block h-full w-full" /></span>{cw > 170 && <span style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</span>}</div></foreignObject></g>
        })}
        {rows.map((r, k) => {
          const y = head + k * rh
          const strong = r.key === 'total'
          const tint = strong ? '#7a1f2a' : r.key === 'bonus' || r.key === 'chips' ? '#e9c98a' : k % 2 ? '#fff4da' : null
          return (
            <g key={r.key}>
              {tint && <rect x="0" y={y} width={strong ? width : LABEL} height={rh} fill={tint} opacity={strong ? 1 : 0.75} />}<path d={\`M0 \${y} H\${width}\`} stroke="#b8935a" strokeWidth={r.key === 'three' || strong || r.key === 'aces' ? 4 : 1.5} />
              <text x="20" y={y + rh / 2 + 9} fontSize="27" fontWeight="700" fill={strong ? CREAM : INKY}>{r.name}</text>
              {b.order.map((pid, c) => {
                const t = b.totals[pid]!
                const v = r.box ? b.cards[pid]![r.box] : r.key === 'bonus' ? (t.bonus ? 35 : b.done ? 0 : undefined) : r.key === 'chips' ? (t.chips || (b.done ? 0 : undefined)) : t.total
                const fresh = last?.playerId === pid && last.box === r.key && !b.rolls
                const cx = LABEL + (c + 0.5) * cw
                return <g key={pid}>{fresh && <rect className="glow" x={cx - cw / 2 + 4} y={y + 3} width={cw - 8} height={rh - 6} rx="8" fill={GILT} />}{v !== undefined ? <text x={cx} y={y + rh / 2 + 10} textAnchor="middle" fontSize={strong ? 34 : 30} fontWeight="800" fill={strong ? '#ffdf94' : v === 0 ? '#a58a63' : INKY}>{v}</text> : r.key === 'bonus' && !b.done ? <text x={cx} y={y + rh / 2 + 9} textAnchor="middle" fontSize="24" fontWeight="600" fill="#8a6a35">{t.upper}{cw > 120 ? ' of 63' : ''}</text> : null}</g>
              })}
            </g>
          )
        })}
        {b.order.map((pid, c) => <path key={pid} d={\`M\${LABEL + c * cw} 0 V\${1000 - TOP - 8}\`} stroke="#b8935a" strokeWidth="2.500" />)}
        <rect width={width} height={1000 - TOP - 8} rx="10" fill="none" stroke="#7a3b24" strokeWidth="6" />
      </g>
    </svg>
  )
}
`;export{e as default};