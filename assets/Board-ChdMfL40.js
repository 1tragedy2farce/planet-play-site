var e=`import { Avatar } from '../../../ui/avatars'
import { colourOf } from '../../../shared/protocol'
import { Say, Spots } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import type { Public } from './engine'
import { ESTATES, GOODS, LANDS } from './land'
import { CLARET, CREAM, Estate, GOLD, GOOD, Hex, Icon, INK, LAND, PAPER, Silver, Star, Vine, Ware, Worker } from './pieces'

const Die = ({ n, s = 40, used, fill = CREAM }: { n: number; s?: number; used?: boolean; fill?: string }) => <g opacity={used ? 0.35 : 1}><rect x={-s / 2} y={-s / 2} width={s} height={s} rx={s * 0.2} fill={fill} stroke={INK} strokeWidth="2" /><g transform={\`scale(\${s / 100})\`}><Spots face={n} fill={fill === CREAM ? CLARET : INK} /></g></g>
export function Board({ board: b, players }: BoardProps<Public>) {
  const n = b.order.length, two = n <= 2
  const place = (i: number) => (two ? [i ? 960 : 10, 0] : [i % 2 ? 960 : 10, i < 2 ? 0 : 502])
  const H = two ? 1000 : 496, s = 34.5
  const rank = b.track.flat().reverse()
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label="The depots and the estates">
      <g transform="translate(456 0)">
        <rect width="488" height="1000" rx="16" fill={CREAM} /><rect x="7" y="7" width="474" height="986" rx="11" fill="none" stroke={GOLD} strokeWidth="2.5" /><rect x="12" y="12" width="464" height="976" rx="8" fill="none" stroke={GOLD} strokeWidth="1" />
        <g transform="translate(22 48) scale(.72)"><Vine /></g><g transform="translate(466 48) scale(.72)"><Vine flip /></g>
        <Say x={100} y={14} w={288} h={44} size={32} colour={CLARET} weight={800} font="var(--font-display)">{b.phase === 'done' ? 'The end' : \`Phase \${'ABCDE'[b.letter]}\`}</Say>
        <Say x={100} y={54} w={288} h={26} size={18} colour={INK}>{b.phase === 'estate' ? 'Choose your estates' : \`Round \${b.round} of 5\`}</Say>
        <g transform="translate(56 108)"><Die n={b.white} s={44} /><text x="32" y="6" fontSize="17" fontWeight="700" fill={INK} fontFamily="var(--font-body)">goods here</text></g>
        <g transform="translate(270 108)" opacity={b.coming.length ? 1 : 0}><text x="-8" y="6" textAnchor="end" fontSize="17" fontWeight="700" fill={INK} fontFamily="var(--font-body)">next</text>{b.coming.map((g, i) => <g key={i} transform={\`translate(\${18 + i * 44} 0)\`}><Ware good={g} s={19} /></g>)}</g>
        {b.depots.map((d, i) => (
          <g key={i} transform={\`translate(\${20 + (i % 2) * 227} \${140 + Math.floor(i / 2) * 178})\`}>
            <rect width="221" height="170" rx="12" fill={PAPER} stroke={i + 1 === b.white ? CLARET : GOLD} strokeWidth={i + 1 === b.white ? 4 : 2} />
            <g transform="translate(26 27)"><Die n={i + 1} s={36} fill="#fff" /></g>
            <g transform="translate(66 27)">{d.goods.flatMap((k, g) => (k ? [{ g, k }] : [])).map(({ g, k }, j, all) => <g key={g} transform={\`translate(\${j * Math.min(38, 140 / Math.max(1, all.length - 1))} 0)\`}><Ware good={g} s={16} n={k} /></g>)}</g>
            {d.tiles.map((t, j) => { const many = d.tiles.length > 2, x = many ? 62 + (j % 2) * 96 : 62 + j * 96; return t && <g key={j} transform={\`translate(\${many && d.tiles.length === 3 && j === 2 ? 110 : x} \${many ? 76 + Math.floor(j / 2) * 57 : 106})\`}><Hex tile={t} s={many ? 31 : 45} /></g> })}
          </g>
        ))}
        <g transform="translate(20 680)"><rect width="448" height="152" rx="12" fill="#2b2326" stroke={GOLD} strokeWidth="2" /><Say x={8} y={6} w={432} h={24} size={17} colour="#E9D9B7">Black depot: 2 Silverlings a tile</Say>{b.market.map((t, i) => { const w = Math.min(100, 420 / Math.min(4, b.market.length)); const rows = b.market.length > 4 ? 2 : 1; return <g key={i} transform={\`translate(\${224 + ((i % 4) - (Math.min(4, b.market.length - Math.floor(i / 4) * 4) - 1) / 2) * w} \${rows === 1 ? 90 : 62 + Math.floor(i / 4) * 56})\`}><Hex tile={t} s={rows === 1 ? 46 : 30} /></g> })}</g>
        <g transform="translate(20 842)">
          <text x="444" textAnchor="end" y="20" fontSize="17" fontWeight="700" fill={INK} fontFamily="var(--font-body)">Turn order, by ships</text>
          <path d="M8 54 H440" stroke={LAND.r.fill} strokeWidth="26" strokeLinecap="round" opacity=".5" />
          {b.track.map((ids, at) => ids.map((id, k) => { const p = findPlayer(players, id); const w = Math.min(62, 400 / Math.max(6, b.track.length - 1)); return <g key={id} style={{ transform: \`translate(\${26 + at * w + k * 7}px, \${54 - k * 11}px)\`, transition: 'transform .6s' }}><circle r="19" fill={CREAM} stroke={colourOf(p.colour).hex} strokeWidth="4" /><foreignObject x="-17" y="-17" width="34" height="34"><Avatar avatar={p.avatar} colour={p.colour} badge={false} className="block h-full w-full" /></foreignObject></g> }).reverse())}
        </g>
        <g transform="translate(20 926)">{LANDS.map((l, i) => <g key={l} transform={\`translate(\${i * 75} 0)\`}><rect width="71" height="54" rx="8" fill={LAND[l].fill} stroke={LAND[l].dark} /><g transform="translate(20 27)"><g transform="scale(.44)" fill={CREAM} stroke={LAND[l].dark} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round"><Icon tile={l === 'b' ? 'b0' : l === 'g' ? 'g2' : l} /></g></g>{[0, 1].map((k) => { const id = b.claims[l][k]; const v = Math.min(4, Math.max(2, n)) + (k ? 0 : 3); return id ? <foreignObject key={k} x="42" y={2 + k * 26} width="24" height="24"><Avatar avatar={findPlayer(players, id).avatar} colour={findPlayer(players, id).colour} className="block h-full w-full" /></foreignObject> : <text key={k} x="54" y={21 + k * 26} textAnchor="middle" fontSize="18" fontWeight="800" fill="#fff" fontFamily="var(--font-body)">{v}</text> })}</g>)}</g>
      </g>
      {b.order.map((id, i) => {
        const p = findPlayer(players, id), f = b.farms[id]!, [x, y] = place(i), on = b.active.includes(id), end = b.final?.[id], big = two ? 1.02 : 1
        const chip = (icon: React.ReactNode, v: number, k: string, cx: number) => <g key={k} transform={\`translate(\${cx} 0)\`}>{icon}<text x="18" y="8" fontSize="23" fontWeight="800" fill={CREAM} fontFamily="var(--font-body)">{v}</text></g>
        return (
          <g key={id} transform={\`translate(\${x} \${y})\`}>
            <rect width="438" height={H} rx="16" fill="#1f0a12a8" stroke={on ? colourOf(p.colour).hex : '#ffffff24'} strokeWidth={on ? 5 : 2} />
            <foreignObject x="8" y="5" width="260" height="42"><div style={{ display: 'flex', alignItems: 'center', gap: 8, height: '100%', color: CREAM, font: '700 24px/1 var(--font-body)' }}><span style={{ width: 40, height: 40, flexShrink: 0 }}><Avatar avatar={p.avatar} colour={p.colour} className="block h-full w-full" /></span><span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', paddingBlock: 4 }}>{p.name}</span></div></foreignObject>
            <g transform="translate(284 27)"><Star /><text x="17" y="10" fontSize="27" fontWeight="800" fill="#E9C46A" fontFamily="var(--font-body)">{end ? end.total : f.points}</text></g>
            {b.phase === 'turn' && b.dice[id] && <g transform="translate(366 27)">{b.dice[id]!.map((d, k) => <g key={k} transform={\`translate(\${k * 40} 0)\`}><Die n={d.value} s={34} used={d.used || b.row.indexOf(id) < b.row.indexOf(b.turn)} /></g>)}</g>}
            <g transform={two ? 'translate(219 330)' : 'translate(219 236)'}>{b.offers && !f.land.some(Boolean) ? <Say x={-190} y={-60} w={380} h={120} size={26} colour={CREAM}>choosing an estate</Say> : <Estate estate={f.estate} land={f.land} s={s * big} fresh={b.last?.id === id ? b.last.space : null} />}</g>
            <g transform={\`translate(0 \${two ? 640 : 458})\`}>
              <g transform={\`translate(\${two ? 40 : 24} 2) \${two ? 'scale(1.25)' : ''}\`}>{chip(<Worker />, f.workers, 'w', 0)}{chip(<Silver />, f.silver, 's', 62)}</g>
              <g transform={two ? 'translate(230 4)' : 'translate(158 2)'}>{f.goods.flatMap((k, g) => (k ? [<g key={g} transform={\`translate(\${two ? g * 0 : 0} 0)\`}><Ware good={g} s={two ? 22 : 16} n={k} /></g>] : [])).map((e, k) => <g key={k} transform={\`translate(\${k * (two ? 58 : 42)} 0)\`}>{e}</g>)}</g>
              <g transform={two ? 'translate(120 96)' : 'translate(302 2)'}>{f.store.map((t, k) => <g key={k} transform={\`translate(\${k * (two ? 100 : 48)} 0)\`}><Hex tile={t} s={two ? 46 : 26} /></g>)}{Array.from({ length: 3 - f.store.length }, (_, k) => <rect key={k} x={(f.store.length + k) * (two ? 100 : 48) - (two ? 34 : 18)} y={two ? -34 : -18} width={two ? 68 : 36} height={two ? 68 : 36} rx="8" fill="none" stroke="#ffffff33" strokeWidth="2" strokeDasharray="5 5" />)}</g>
            </g>
            {two && <Say x={14} y={810} w={410} h={176} size={21} colour="#F0DFC0" weight={600}>{end ? <><span>{end.before} while playing</span><span>goods {end.goods}, silver {end.silver}, workers {end.workers}</span><span>knowledge {end.knowledge}</span></> : <><span>{f.sold.some(Boolean) ? \`Sold: \${f.sold.flatMap((k, g) => (k ? [\`\${k} \${GOODS[g]}\`] : [])).join(', ')}\` : 'Nothing sold yet'}</span><span style={{ color: '#DDB9A6' }}>{rank.indexOf(id) === 0 ? 'First' : 'Second'} in turn order. Estate {f.estate + 1} of {ESTATES.length}.</span></>}</Say>}
          </g>
        )
      })}
      {n === 3 && <Say x={972} y={560} w={410} h={380} size={24} colour="#F0DFC0" weight={600}>{b.last ? <><span>{findPlayer(players, b.last.id).name} added</span><b style={{ color: '#E9C46A', fontSize: 34 }}>{b.last.text}</b></> : <span>Two dice a round decide what you may take and where it goes.</span>}<span style={{ display: 'flex', gap: 10, marginTop: 26 }}>{GOOD.map((c, i) => <span key={c} style={{ background: c, color: '#fff', borderRadius: 8, padding: '6px 9px', fontSize: 17 }}>{i + 1} {GOODS[i]}</span>).slice(0, 3)}</span><span style={{ display: 'flex', gap: 10, marginTop: 8 }}>{GOOD.map((c, i) => <span key={c} style={{ background: c, color: '#fff', borderRadius: 8, padding: '6px 9px', fontSize: 17 }}>{i + 1} {GOODS[i]}</span>).slice(3)}</span></Say>}
    </svg>
  )
}
`;export{e as default};