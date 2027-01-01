var e=`import { Plate, Say } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import type { Public } from './engine'
import { cardOf } from './powers'
import { Bolt, CREAM, Die, Dots, Heart, INK, Monster, NIGHT, PowerCard, RED, Skyline, Star, TEAL } from './pieces'

const Gain = ({ n }: { n: number }) => (n ? <tspan dx="7" fontSize="21" fill={n > 0 ? '#8FE3B0' : '#FF9C86'}>{n > 0 ? \`+\${n}\` : \`−\${-n}\`}</tspan> : null)
/** Tonight at the drive-in: the city on the big screen, the cast on both sides, and three lobby cards for sale. */
export function Board({ board: b, players }: BoardProps<Public>) {
  const player = (id: string) => findPlayer(players, id)
  const name = (id: string) => player(id).name
  const seat = (id: string) => players.findIndex((p) => p.id === id)
  const over = !!b.over, t = b.task, who = b.waiting
  const title = over ? (b.over!.winners.length ? \`\${name(b.over!.winners[0]!)} wins!\` : 'The end of all monsters') : t?.t === 'hit' ? \`\${name(who)} takes a hit\` : t?.t === 'yield' ? \`Does \${name(who)} yield Tokyo?\` : t?.t === 'buy' || t?.t === 'offer' ? \`\${name(who)} goes shopping\` : \`\${name(who)} \${b.dice.length ? 'rolls' : 'is up'}\`
  const what = over ? b.over!.reason : b.last?.text ?? 'Fight for Tokyo'
  const side = Math.ceil(b.order.length / 2), h = Math.min(322, 966 / side)
  const slots = [b.city, ...(b.bayOpen ? [b.bay] : [])]
  const dice = b.dice.length ? b.dice : Array.from({ length: b.count }, () => undefined)
  const gap = Math.min(106, 640 / Math.max(1, dice.length))
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={\`\${title}. \${b.order.map((id) => \`\${name(id)}: \${b.out.includes(id) ? 'out' : \`\${b.stars[id]} stars, \${b.hearts[id]} hearts, \${b.energy[id]} Energy\`}\`).join('. ')}\`}>
      <Dots k="mmt" />
      <Say x={372} y={2} w={656} h={62} size={50} colour="#FFCB52" font="var(--font-display)" weight={600}>{title}</Say>
      <Say x={372} y={62} w={656} h={40} size={25} colour="#fff" weight={600}>{what}</Say>
      <path d="M430 500 L416 536 M970 500 L984 536" stroke={INK} strokeWidth="16" /><rect x="366" y="106" width="668" height="402" rx="12" fill={INK} /><rect x="378" y="118" width="644" height="378" fill="#F3C766" />
      <svg x="378" y="118" width="644" height="378" viewBox="-322 -300 644 378">
        {Array.from({ length: 18 }, (_, i) => <path key={i} transform={\`rotate(\${i * 20})\`} d="M-34 -460 L0 0 L34 -460Z" fill="#E9A33E" />)}
        <g transform="translate(0 30) scale(1.02)"><Skyline fill={TEAL} lit={CREAM} /></g><rect x="-330" y="28" width="660" height="60" fill={NIGHT} /><path d="M-330 40 q22 -10 44 0 t44 0 t44 0 t44 0 t44 0 t44 0 t44 0 t44 0 t44 0 t44 0 t44 0 t44 0 t44 0 t44 0 t44 0" fill="none" stroke="#5fa3a3" strokeWidth="4" />
        {slots.map((id, i) => { const x = b.bayOpen ? (i ? 158 : -150) : 0, s = i ? 1.12 : 1.5; return <g key={i} transform={\`translate(\${x} 0)\`}>{id ? <g key={id} className="pop" style={{ transformBox: 'fill-box', transformOrigin: 'bottom' }}><g transform={\`translate(0 \${44 - 100 * s}) scale(\${s})\`}><Monster n={seat(id)} /></g></g> : <text y="-110" textAnchor="middle" fontFamily="var(--font-display)" fontWeight="600" fontSize="24" fill={INK}>{i ? 'Bay is free' : 'Tokyo is free'}</text>}<rect x="-128" y="40" width="256" height="34" rx="17" fill={INK} /><text y="65" textAnchor="middle" fontSize="23" fontWeight="700" fill={CREAM}>{\`\${i ? 'Tokyo Bay' : 'Tokyo City'}\${id ? \`: \${name(id).slice(0, 10)}\` : ''}\`}</text></g> })}
        <rect x="-322" y="-300" width="644" height="378" fill="url(#mmt)" />
      </svg>
      <rect x="366" y="532" width="668" height="118" rx="14" fill="#15131cd8" />
      <g transform="translate(700 591)">{dice.map((f, i) => <g key={\`\${i}-\${b.n}\`} transform={\`translate(\${(i - (dice.length - 1) / 2) * gap} 0)\`} opacity={f === undefined ? 0.35 : 1}><Die face={f} s={Math.min(42, gap / 2 - 5)} /></g>)}</g>
      <g transform="translate(366 666)">{b.shop.map((c, i) => <g key={c} className="pop" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}><g transform={\`translate(\${i * 228} 0)\`}><PowerCard card={c} /></g></g>)}{!b.shop.length && <text x="334" y="150" textAnchor="middle" fontSize="27" fill={CREAM}>All cards are gone</text>}</g>
      {b.order.map((id, i) => {
        const right = i >= side, k = right ? b.order.length - 1 - i : i, out = b.out.includes(id), tokyo = id === b.city || id === b.bay, d = b.change[id] ?? { stars: 0, hearts: 0, energy: 0 }
        const cards = b.cards[id]!, small = cards.length > 5
        return (
          <g key={id} transform={\`translate(\${right ? 1048 : 10} \${16 + k * h})\`} opacity={out ? 0.45 : 1}>
            <rect y="28" width="342" height={h - 42} rx="14" fill="#15131cc8" />
            <g transform="translate(171 30)"><Plate p={player(id)} w={342} h={56} round={12} active={!over && id === who} fill="#1B1922f2" ink="#fff" accent="#FFCB52" value={out ? 'Out' : tokyo ? 'Tokyo' : undefined} /></g>
            <g transform="translate(74 136) scale(.66)" opacity={tokyo ? 0.35 : 1}><Monster n={seat(id)} /></g>
            <g fontSize="30" fontWeight="800" fill="#fff"><g transform="translate(168 86)"><Star r={17} /><text x="28" y="10">{b.stars[id]}<Gain n={d.stars} /></text></g><g transform="translate(168 126)"><Heart r={16} /><text x="28" y="10">{b.hearts[id]}<tspan fontSize="20" fill="#B9D5D3">{\` / \${b.most[id]}\`}</tspan><Gain n={d.hearts} /></text></g><g transform="translate(168 168)"><Bolt r={17} /><text x="28" y="10">{b.energy[id]}<Gain n={d.energy} /></text></g></g>
            <foreignObject x="12" y="206" width="320" height={h - 224}><div style={{ font: \`600 \${small ? 17 : 22}px/1.18 var(--font-body)\`, color: '#FBEFD3', textAlign: 'center' }}>{cards.map((c) => \`\${cardOf(c).name}\${c.startsWith('smoke') && b.smoke[id] ? \` (\${b.smoke[id]})\` : c.startsWith('battery') && b.battery[id] ? \` (\${b.battery[id]})\` : c.startsWith('mimic') && b.copies[id] ? \` (\${cardOf(b.copies[id]!).name})\` : ''}\`).join(' · ')}{(b.poison[id]! > 0 || b.shrink[id]! > 0) && <span style={{ color: '#FF9C86' }}>{cards.length ? ' · ' : ''}{[b.poison[id] ? \`Poison ×\${b.poison[id]}\` : '', b.shrink[id] ? \`Shrink ×\${b.shrink[id]}\` : ''].filter(Boolean).join(', ')}</span>}</div></foreignObject>
          </g>
        )
      })}
      {over && <rect x="378" y="118" width="644" height="378" fill={RED} opacity=".12" />}
    </svg>
  )
}
`;export{e as default};