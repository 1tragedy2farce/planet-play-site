var e=`import { Avatar } from '../../../ui/avatars'
import { colourOf } from '../../../shared/protocol'
import { Say } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import { CHAINS, COLS, EMPTY, money, SAFE, tileName, type Public } from './engine'
import { chainName, Fan, GOLD, GREEN, Hotel, HUES, INK, IVORY, Label, NIGHT } from './pieces'

const [CW, CH] = [78, 77]
/** The city plan on the left, the seven chains below it, and everybody's books on the right. */
export function Board({ board: b, players }: BoardProps<Public>) {
  const name = (id: string) => findPlayer(players, id).name
  const m = b.merger
  const who = b.active ? name(b.active) : ''
  const now = b.payout ? b.payout.reason : b.phase === 'tile' ? \`\${who} plays a tile\` : b.phase === 'found' ? \`\${who} founds a new chain\` : b.phase === 'survivor' ? \`Equal chains! \${who} chooses which one stays\` : b.phase === 'next' ? \`\${who} chooses which chain goes first\` : b.phase === 'stock' ? \`\${who}: sell, trade or hold \${chainName(m!.now!)}?\` : \`\${who} may buy stock\`
  const row = Math.min(150, 800 / b.order.length)
  const share = m?.bonus
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={\`\${CHAINS.map((c, i) => (b.sizes[i] ? \`\${c.name}: \${b.sizes[i]} hotels at \${money(b.prices[i]!)}\` : '')).filter(Boolean).join(', ') || 'No chains yet'}. \${now}\`}>
      <g transform="translate(16 16)">
        <rect x="-8" y="-8" width={CW * COLS + 14} height={CH * 9 + 14} rx="10" fill={NIGHT} stroke={GOLD} strokeWidth="5" />
        {b.cells.map((c, at) => {
          const x = (at % COLS) * CW, y = Math.floor(at / COLS) * CH
          return <g key={at} transform={\`translate(\${x} \${y})\`}>{c === EMPTY ? <><rect x="2" y="2" width="74" height="73" rx="5" fill={GREEN} /><text x="39" y="48" textAnchor="middle" fontSize="25" fontWeight="600" fill={IVORY} opacity=".62">{tileName(at)}</text></> : <g transform="translate(2 1.500)" className={at === b.last?.cell ? 'pop' : ''} key={c}><Hotel chain={c} /></g>}</g>
        })}
        {b.last?.cell != null && <rect className="glow" x={(b.last.cell % COLS) * CW - 1} y={Math.floor(b.last.cell / COLS) * CH - 1} width={CW + 2} height={CH + 1} rx="8" fill="none" stroke="#fff" strokeWidth="7" />}
      </g>
      {CHAINS.map((c, i) => {
        const n = b.sizes[i]!
        return (
          <g key={c.name} transform={\`translate(\${10 + i * 135} 730)\`}>
            <path d="M10 0 H119 L129 14 V244 L119 258 H10 L0 244 V14Z" fill={n ? HUES[i] : NIGHT} stroke={n ? IVORY : '#4b6b66'} strokeWidth="4" opacity={n ? 1 : 0.85} />
            <g transform="translate(64 40)"><Label chain={i} r={28} dim={!n} /></g>
            <rect x="6" y="76" width="117" height="172" rx="8" fill={IVORY} opacity={n ? 1 : 0.16} />
            <text x="64" y="104" textAnchor="middle" fontSize={c.name.length > 9 ? 17.5 : 24} fontWeight="800" fill={n ? INK : IVORY}>{c.name}</text>
            {n ? <><text x="64" y="146" textAnchor="middle" fontWeight="600" fontSize="26" fill={INK} style={{ fontFamily: 'var(--font-display)' }}>{money(b.prices[i]!)}</text><text x="64" y="180" textAnchor="middle" fontSize="24" fontWeight="700" fill={INK}>{n} hotels</text><text x="64" y="210" textAnchor="middle" fontSize="24" fontWeight="700" fill={n >= SAFE ? '#8a2a22' : INK}>{n >= SAFE ? 'Safe' : b.bank ? \`\${b.bank[i]} stocks\` : ''}</text>{n >= SAFE && b.bank && <text x="64" y="238" textAnchor="middle" fontSize="24" fontWeight="700" fill={INK}>{b.bank[i]} stocks</text>}</>
              : <Say x={8} y={120} w={113} h={120} size={23} colour={IVORY} weight={600}>{b.bank ? <><span style={{ opacity: 0.8 }}>not open</span><span>{b.bank[i]} stocks</span></> : <span style={{ opacity: 0.8 }}>not open</span>}</Say>}
          </g>
        )
      })}
      <g transform="translate(974 10)">
        <rect width="416" height="172" rx="14" fill={IVORY} stroke={GOLD} strokeWidth="6" /><Fan x={208} y={166} r={150} c="#d9c79a" />
        <Say x={14} y={8} w={388} h={156} size={now.length + (b.last?.text.length ?? 0) > 84 ? 26 : 30} colour={INK}><span style={{ fontFamily: 'var(--font-display)', fontWeight: 600 }}>{now}</span>{share && b.phase === 'stock' ? <span style={{ fontSize: 22, marginTop: 6 }}>{share.major.ids.map(name).join(', ')}: {money(share.major.each)}{share.minor && \`, \${share.minor.ids.map(name).join(', ')}: \${money(share.minor.each)}\`}</span> : b.last && <span style={{ fontSize: 23, marginTop: 6, fontWeight: 500 }}>{b.last.text}</span>}</Say>
      </g>
      {b.order.map((id, i) => {
        const p = findPlayer(players, id)
        const on = b.active === id
        const top = 196 + i * row
        return (
          <g key={id} transform={\`translate(974 \${top})\`}>
            {on && <rect className="glow" x="-6" y="-5" width="428" height={row} rx="18" fill="none" stroke={colourOf(p.colour).hex} strokeWidth="8" />}
            <rect width="416" height={row - 10} rx="14" fill={NIGHT} stroke={colourOf(p.colour).hex} strokeWidth="4" />
            <foreignObject x="8" y="6" width="402" height="50"><div style={{ display: 'flex', alignItems: 'center', gap: 8, height: '100%', color: '#fff', font: '700 28px/1.1 var(--font-body)' }}><span style={{ width: 48, height: 48, flexShrink: 0 }}><Avatar avatar={p.avatar} colour={p.colour} className="block h-full w-full" /></span><span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', paddingBlock: 3 }}>{p.name}</span><span style={{ color: '#ffd98a', fontSize: 31 }}>{b.cash ? money(b.cash[id]!) : 'Closed'}</span></div></foreignObject>
            {b.stocks && CHAINS.map((_, c) => { const n = b.stocks![id]![c]!; return <g key={c} transform={\`translate(\${32 + c * 58} \${(row + 46) / 2})\`} opacity={n ? 1 : 0.3}><circle r="16" fill={HUES[c]} stroke={IVORY} strokeWidth="2" cx="-8" /><g transform="translate(-8 0) scale(.55)"><Label chain={c} r={24} /></g><text x="12" y="10" fontSize="28" fontWeight="800" fill={IVORY}>{n || ''}</text></g> })}
          </g>
        )
      })}
    </svg>
  )
}
`;export{e as default};