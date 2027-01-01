var e=`import { Avatar } from '../../../ui/avatars'
import { colourOf } from '../../../shared/protocol'
import { Counter, Glide, Say, Spots, useSeconds } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import { money, PAINTINGS, TRACK, type Public, type Space } from './engine'
import { Damask, DARK, Framed, GILT, GREEN, INK, PALE, RED, Sign, Value } from './pieces'

const CX = 700, CY = 500, R = 428
const at = (i: number, r = R) => { const a = (i / 24) * Math.PI * 2 - Math.PI / 2; return [CX + r * Math.cos(a), CY + r * Math.sin(a)] as const }
const WORDS: Record<Space['kind'], string> = { bank: 'Bank Auction', private: 'Private Auction', collect: '$3M or a card', sell: 'May sell to bank', raid: 'Buy from a player', inherit: 'Inherit one', must: 'Must sell, $3.5M', offer: '' }
const TINT: Record<Space['kind'], string> = { bank: '#E7C9A4', private: '#D8A7A0', collect: '#F0DC9C', sell: '#B9D3C0', raid: '#C9BEDD', inherit: '#F6F0E0', must: '#D6CFC2', offer: '#AFCBD8' }

export function Board({ board: b, players }: BoardProps<Public>) {
  const a = b.auction, left = useSeconds(a?.left ?? 0, \`\${b.turns}-\${a?.bids}\`)
  const show = a?.painting ?? (b.phase === 'offer' ? b.next : b.last.painting)
  const n = b.order.length
  const side = (i: number) => (i < Math.ceil(n / 2) ? 0 : 1)
  const rows = [Math.ceil(n / 2), Math.floor(n / 2)]
  const name = (id: string) => findPlayer(players, id).name
  const title = a ? (a.high ? \`\${name(a.high.id)} bids\` : \`Bids from $1M\`) : b.phase === 'place' ? 'Take your places' : b.phase === 'done' ? 'The hammer rests' : b.phase === 'pick' ? 'Which one goes up?' : b.phase === 'raid' ? \`\${name(b.turn)} may buy from anybody\` : b.phase === 'offer' ? \`\${name(b.turn)}, do you want it?\` : b.phase === 'collect' ? 'Money or a card?' : b.phase === 'assign' ? \`\${name(b.turn)} looks at a value card\` : b.phase === 'sell' ? \`\${name(b.turn)} may sell\` : b.phase === 'must' ? \`\${name(b.turn)} must sell\` : \`\${name(b.turn)} to roll\`
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label="The auction room">
      <defs><Damask id="gt-wall" /><radialGradient id="gt-lamp"><stop offset="0" stopColor="#FFE9B5" stopOpacity=".5" /><stop offset="1" stopColor="#FFE9B5" stopOpacity="0" /></radialGradient></defs>
      <circle cx={CX} cy={CY} r="492" fill="#3a2418" stroke={GILT} strokeWidth="7" /><circle cx={CX} cy={CY} r="352" fill="url(#gt-wall)" stroke={GILT} strokeWidth="7" /><circle cx={CX} cy={CY - 90} r="330" fill="url(#gt-lamp)" />
      {TRACK.map((s, i) => {
        const [x, y] = at(i, 422), here = b.order.some((id) => b.at[id] === i)
        const a0 = ((i - 0.48) / 24) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 0.48) / 24) * Math.PI * 2 - Math.PI / 2
        const p = (r: number, t: number) => \`\${CX + r * Math.cos(t)} \${CY + r * Math.sin(t)}\`
        return <g key={i}><path d={\`M\${p(360, a0)} L\${p(484, a0)} A484 484 0 0 1 \${p(484, a1)} L\${p(360, a1)} A360 360 0 0 0 \${p(360, a0)}Z\`} fill={TINT[s.kind]} stroke={here ? RED : '#8A6420'} strokeWidth={here ? 5 : 1.5} /><g transform={\`translate(\${x} \${y - 17}) scale(.92)\`}><Sign kind={s.kind} /></g><Say x={x - 43} y={y + 4} w={86} h={40} size={15} weight={800} colour={INK}>{s.kind === 'offer' ? \`Buy for \${money(s.price)}\` : WORDS[s.kind]}</Say></g>
      })}
      {b.order.map((id) => { const i = b.at[id]; if (i === null || i === undefined) return null; const same = b.order.filter((o) => b.at[o] === i), k = same.indexOf(id); const [x, y] = at(i, 336); const t = (i / 24) * Math.PI * 2; const off = (k - (same.length - 1) / 2) * 40; return <Glide key={id} x={x + Math.cos(t) * off} y={y + Math.sin(t) * off}><Counter p={findPlayer(players, id)} r={23} /></Glide> })}
      <Say x={440} y={206} w={520} h={52} size={27} colour={PALE} weight={800} font="var(--font-display)">{title}</Say>
      <path d="M700 300 L586 716 M700 300 L814 716 M560 612 H840" stroke="#6B4429" strokeWidth="12" strokeLinecap="round" />
      {show !== null ? <g key={show} className="pop" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}><g transform="translate(700 432)"><Framed of={show} w={300} /></g></g> : <rect x="560" y="320" width="280" height="220" rx="4" fill="#00000033" stroke={GILT} strokeWidth="3" strokeDasharray="10 9" />}
      {show !== null && <Say x={500} y={578} w={400} h={34} size={21} colour={PALE} weight={700}>{PAINTINGS[show]}</Say>}
      {a ? <g>
        <rect x="560" y="622" width="280" height="72" rx="12" fill={DARK} stroke={GILT} strokeWidth="3" /><Say x={565} y={624} w={270} h={68} size={42} colour="#EBC46C" weight={800} font="var(--font-display)">{a.high ? money(a.high.amount) : '$1M'}</Say>
        {b.config.clock > 0 && <><rect x="560" y="702" width="280" height="12" rx="6" fill="#00000066" /><rect x="560" y="702" width={280 * Math.min(1, left / b.config.clock)} height="12" rx="6" fill={left <= 5 ? '#E2563F' : GILT} /></>}
        <Say x={510} y={716} w={380} h={34} size={20} colour={PALE}>{b.config.clock > 0 && a.high ? (left <= b.config.clock / 4 ? 'Going twice…' : left <= b.config.clock / 2 ? 'Going once…' : \`\${left} seconds\`) : a.owner ? \`Sold by \${name(a.owner)}\` : 'From the bank'}</Say>
      </g> : <Say x={550} y={606} w={300} h={104} size={21} colour={PALE} weight={600}>{b.last.text}</Say>}
      {!a && b.last.cards && b.last.kind === 'sold' && <g transform="translate(700 722)">{b.last.cards.map((c, i, all) => <g key={i} transform={\`translate(\${(i - (all.length - 1) / 2) * 44} 0)\`}><Value v={c} h={54} /></g>)}</g>}
      {b.die !== null && !(b.last.cards && b.last.kind === 'sold' && !a) && <g key={b.turns} className="pop" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}><g transform={\`translate(700 \${a ? 776 : 740}) scale(.5)\`}><rect x="-50" y="-50" width="100" height="100" rx="20" fill={PALE} /><Spots face={b.die} fill={RED} /></g></g>}
      <g transform="translate(474 622)">{b.pile > 0 && [0, 1, 2].map((i) => <rect key={i} x={-34 + i * 4} y={-26 - i * 4} width="64" height="50" rx="3" fill={GILT} stroke="#8A6420" />)}<text x="4" y="4" textAnchor="middle" fontSize="28" fontWeight="800" fill={b.pile ? INK : PALE} fontFamily="var(--font-body)">{b.pile}</text><Say x={-66} y={24} w={136} h={26} size={17} colour={PALE}>at the bank</Say></g>
      <g transform="translate(926 618)"><Value h={56} /><Say x={-70} y={28} w={140} h={26} size={17} colour={PALE}>{b.values} cards</Say></g>
      {b.order.map((id, i) => {
        const c = side(i), k = c ? i - rows[0]! : i, h = 1000 / rows[0]! - 10, w = 212
        const p = findPlayer(players, id), own = b.worth?.[id] ?? b.owned[id]!, on = b.active.includes(id), out = a?.out.includes(id)
        const cols = own.length > 6 ? 3 : 2, tw = cols === 3 ? 49 : 72, th = tw * 1.13
        const max = Math.floor((h - 100) / th) * cols
        return (
          <g key={id} transform={\`translate(\${c ? 1400 - w : 0} \${k * (h + 10)})\`} opacity={out ? 0.6 : 1}>
            <rect width={w} height={h} rx="14" fill="#0a1a15c8" stroke={on ? colourOf(p.colour).hex : a?.high?.id === id ? GILT : '#ffffff22'} strokeWidth={on || a?.high?.id === id ? 5 : 2} />
            <foreignObject x="8" y="6" width={w - 14} height="44"><div style={{ display: 'flex', alignItems: 'center', gap: 7, height: '100%', color: PALE, font: '700 21px/1 var(--font-body)' }}><span style={{ width: 40, height: 40, flexShrink: 0 }}><Avatar avatar={p.avatar} colour={p.colour} className="block h-full w-full" /></span><span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', paddingBlock: 4 }}>{p.name}</span></div></foreignObject>
            <Say x={6} y={50} w={w - 12} h={42} size={29} colour="#EBC46C" weight={800}>{money(b.cash[id]!)}</Say>
            {own.slice(0, max).map((o, j) => <g key={o.painting} transform={\`translate(\${w / 2 + ((j % cols) - (cols - 1) / 2) * (tw * 1.33)} \${100 + th * 0.46 + Math.floor(j / cols) * th})\`}><Framed of={o.painting} w={tw} /><g transform={\`translate(\${tw * 0.5} \${tw * 0.36})\`}>{'value' in o ? <><rect x={-tw * 0.62} y="-13" width={tw * 0.72} height="24" rx="5" fill={o.value ? PALE : '#2b2b2b'} stroke={GILT} /><text x={-tw * 0.26} y="5" textAnchor="middle" fontSize="15" fontWeight="800" fill={o.value ? RED : '#F08A7A'} fontFamily="var(--font-body)">{o.value ? money(o.value) : 'fake'}</text></> : <><circle r="12" fill={RED} stroke={GILT} strokeWidth="2" /><text y="5" textAnchor="middle" fontSize="15" fontWeight="800" fill={PALE} fontFamily="var(--font-body)">{o.cards}</text></>}</g></g>)}
            {out && <Say x={6} y={h - 40} w={w - 12} h={34} size={22} colour={PALE}>out</Say>}
          </g>
        )
      })}
      <circle cx={CX} cy={CY} r="352" fill="none" stroke={GREEN} strokeWidth="1" />
    </svg>
  )
}
`;export{e as default};