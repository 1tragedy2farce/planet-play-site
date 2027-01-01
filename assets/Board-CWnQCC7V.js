var e=`import { Avatar } from '../../../ui/avatars'
import { colourOf } from '../../../shared/protocol'
import { clock, Say, useSeconds } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import { nameOf, POWER_NAMES, POWERS } from './europe'
import type { Public } from './engine'
import { BRASS, Europe, FLAG, INK, LINEN, Seal, STAR } from './pieces'

export function Board({ board: b, players }: BoardProps<Public>) {
  const left = useSeconds(b.left, \`\${b.n}\`)
  const h = Math.min(112, 590 / b.order.length)
  const last = b.report
  const line = b.phase === 'orders' ? 'Talk, then seal your orders' : b.phase === 'retreats' ? 'Beaten units retreat' : b.phase === 'units' ? 'Gaining and losing units' : 'The war is over'
  const news = last ? [...last.retreats.map((r) => \`\${POWER_NAMES[r.unit.power]}: \${nameOf(r.unit.at)} \${r.to ? \`back to \${nameOf(r.to)}\` : 'disbanded'}\`), ...last.builds.map((x) => \`\${POWER_NAMES[x.power]} \${x.gone ? 'loses' : 'builds'} \${x.kind === 'A' ? 'an Army' : 'a Fleet'} in \${nameOf(x.at)}\`)] : []
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label="The map of Europe">
      <rect x="0" y="0" width="1076" height="1000" rx="14" fill={BRASS} />
      <svg x="6" y="6" width="1064" height="988" viewBox="0 0 1090 1000" preserveAspectRatio="xMidYMid slice"><Europe big owner={b.owner} units={b.units} report={last?.results} lost={b.beaten.map((x) => x.unit.at)} closed={b.closed} /></svg>
      <g transform="translate(1090 0)">
        <rect width="310" height="150" rx="14" fill={LINEN} /><rect x="7" y="7" width="296" height="136" rx="9" fill="none" stroke={BRASS} strokeWidth="2" />
        <Say x={10} y={12} w={290} h={66} size={34} colour={INK} weight={800} font="var(--font-display)">{b.season === 'spring' ? 'Spring' : 'Fall'} {b.year}</Say>
        <Say x={12} y={76} w={286} h={58} size={21} colour="#5b4638" weight={700}>{b.config.minutes && b.phase !== 'done' ? \`\${clock(left)} left. \` : ''}{line}</Say>
        {b.order.map((id, i) => {
          const p = findPlayer(players, id), on = b.active.includes(id), sealed = b.phase === 'orders' && b.ready.includes(id)
          return (
            <g key={id} transform={\`translate(0 \${164 + i * (h + 6)})\`}>
              <rect width="310" height={h} rx="12" fill="#140b0bcc" stroke={on ? colourOf(p.colour).hex : '#ffffff22'} strokeWidth={on ? 4 : 2} />
              <foreignObject x="8" y="6" width="294" height="38"><div style={{ display: 'flex', alignItems: 'center', gap: 8, height: '100%', color: LINEN, font: '700 23px/1 var(--font-body)' }}><span style={{ width: 36, height: 36, flexShrink: 0 }}><Avatar avatar={p.avatar} colour={p.colour} className="block h-full w-full" /></span><span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', paddingBlock: 4 }}>{p.name}</span></div></foreignObject>
              {sealed && <g transform="translate(286 24)"><Seal r={15} /></g>}{b.draw.includes(id) && <Say x={196} y={8} w={72} h={34} size={16} colour="#E2B75E">draw?</Say>}
              {b.powers[id]!.map((power, k, all) => { const w = 294 / all.length; return <g key={power} transform={\`translate(\${8 + k * w} \${Math.min(h - 34, 48)})\`}><rect width={w - 5} height="29" rx="6" fill={FLAG[power].hex} stroke="#ffffff66" /><path d={STAR} transform="translate(15 15) scale(.95)" fill="#fff" /><text x="28" y="22" fontSize="20" fontWeight="800" fill="#fff" fontFamily="var(--font-body)">{b.count[power]}</text><text x={w - 13} y="21" textAnchor="end" fontSize="17" fontWeight="700" fill="#fff" fontFamily="var(--font-body)">{all.length > 2 ? FLAG[power].code : POWER_NAMES[power]}</text></g> })}
            </g>
          )
        })}
        <g transform="translate(0 796)">
          <rect width="310" height="204" rx="14" fill="#140b0bcc" />
          <Say x={8} y={6} w={294} h={30} size={18} colour="#D3B99A">Supply centres: {b.goal} to win</Say>
          {(() => { let x = 0; return POWERS.map((p) => { const w = (b.count[p] / 34) * 290; const at = x; x += w; return w ? <rect key={p} x={10 + at} y={42} width={w - 1.5} height="24" fill={FLAG[p].hex} stroke="#ffffff55" /> : null }) })()}
          <rect x="10" y="42" width="290" height="24" fill="none" stroke="#ffffff55" />
          <Say x={10} y={72} w={290} h={126} size={news.length > 4 ? 15 : 18} colour={LINEN} weight={600}>{news.length ? news.slice(0, 6).map((n, i) => <span key={i}>{n}</span>) : last ? \`Arrows show the orders of \${last.season === 'spring' ? 'Spring' : 'Fall'} \${last.year}.\` : b.idle.length ? \`\${b.idle.map((p) => POWER_NAMES[p]).join(' and ')} only hold\${b.idle.length === 1 ? 's' : ''}.\${b.closed ? ' Its land is closed until 1915.' : ''}\` : 'All orders are opened at the same time.'}</Say>
        </g>
      </g>
    </svg>
  )
}
`;export{e as default};