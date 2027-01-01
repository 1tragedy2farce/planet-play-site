var e=`import { colourOf } from '../../../shared/protocol'
import { Avatar } from '../../../ui/avatars'
import { mix } from '../../../ui/colour'
import { Counter, Glide, Mark as Sign, Say, Spots } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import { CHANCE, CHEST, groupOf, GROUPS, JAIL, mortgageOf, SPACES, type Space } from './city'
import type { Public } from './engine'
import { BRASS, Buildings, CREAM, DEEP, Fan, INK, inkFor, Line, lines, Mark, NIGHT, rents, tintOf } from './pieces'

const D = 130
const W = (1400 - 2 * D) / 9
const H = (1000 - 2 * D) / 9
/** Where a space is. GO sits bottom right and play runs clockwise. */
function box(i: number) {
  const side = Math.floor(i / 10)
  const k = i % 10
  if (k === 0) return { side, corner: true, x: side === 0 || side === 3 ? 1400 - D : 0, y: side < 2 ? 1000 - D : 0, w: D, h: D }
  if (side === 0) return { side, corner: false, x: 1400 - D - k * W, y: 1000 - D, w: W, h: D }
  if (side === 1) return { side, corner: false, x: 0, y: 1000 - D - k * H, w: D, h: H }
  if (side === 2) return { side, corner: false, x: D + (k - 1) * W, y: 0, w: W, h: D }
  return { side, corner: false, x: 1400 - D, y: D + (k - 1) * H, w: D, h: H }
}
/** Pieces stand on the promenade just inside the space, so names and houses stay in view. */
function spot(i: number, nth: number, of: number, jailed: boolean) {
  const b = box(i)
  const o = (nth - (of - 1) / 2) * Math.min(38, (b.side % 2 ? 150 : 200) / of)
  if (jailed) return { x: 82 + (nth % 2 ? 22 : -10), y: 912 + (nth % 3) * 12 }
  if (b.corner) { const [x, y] = [b.x ? 1240 : 160, b.y ? 840 : 160]; return { x: x + (b.x ? -1 : 1) * nth * 34, y } }
  if (b.side === 0) return { x: b.x + b.w / 2 + o, y: 1000 - D - 30 }
  if (b.side === 2) return { x: b.x + b.w / 2 + o, y: D + 30 }
  return { x: (b.side === 1 ? D + 30 : 1400 - D - 30) + (nth % 2 ? (b.side === 1 ? 24 : -24) : 0), y: b.y + b.h / 2 + o / 2 }
}

const Corner = ({ i }: { i: number }) => {
  const s = SPACES[i] as Space
  if (s.kind === 'go') return <g><rect width={D} height={D} fill={BRASS} /><text x="65" y="66" textAnchor="middle" fontWeight="600" fontSize="45" fill={INK} style={{ fontFamily: 'var(--font-display)' }}>GO</text><Line x={65} y={92} w={114} size={24}>Collect $200</Line><path d="M104 112 H36 M52 100 L34 112 L52 124" stroke="#a5322c" strokeWidth="8" fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>
  if (s.kind === 'jail') return <g><rect width={D} height={D} fill={CREAM} /><rect x="34" width="96" height="96" fill="#e2873a" /><rect x="42" y="8" width="80" height="80" fill={DEEP} />{[0, 1, 2, 3].map((k) => <path key={k} d={\`M\${54 + k * 19} 8 V88\`} stroke="#9fb0b3" strokeWidth="5" />)}<rect x="50" y="34" width="64" height="30" fill="#e2873a" /><Line x={82} y={58} w={56} size={24}>Jail</Line><Line x={65} y={120} w={118} size={24}>Just visiting</Line></g>
  if (s.kind === 'parking') return <g><rect width={D} height={D} fill={CREAM} /><Line x={65} y={34} w={110} size={26}>Free</Line><Line x={65} y={120} w={110} size={26}>Parking</Line><path d="M22 84 V70 L36 66 L46 50 H80 L94 66 L108 70 V84Z" fill="#1e6b6a" /><path d="M50 64 L56 55 H64 V64Z M69 55 H77 L84 64 H69Z" fill="#cfe9e4" /><circle cx="42" cy="86" r="9" fill={INK} /><circle cx="90" cy="86" r="9" fill={INK} /></g>
  return <g><rect width={D} height={D} fill={CREAM} /><Line x={65} y={34} w={110} size={26}>Go to</Line><Line x={65} y={120} w={110} size={26}>Jail</Line><circle cx="48" cy="72" r="17" fill="none" stroke={INK} strokeWidth="8" /><circle cx="84" cy="72" r="17" fill="none" stroke={INK} strokeWidth="8" /><path d="M61 72 H71" stroke={BRASS} strokeWidth="7" /></g>
}

/** An art deco city by night: the 40 spaces run round the edge and the deal of the moment stands in the middle. */
export function Board({ board: b, players }: BoardProps<Public>) {
  const top = b.config.length === 'short' ? 3 : 4
  const who = (id: string) => findPlayer(players, id)
  const hex = (id: string) => colourOf(who(id).colour).hex
  const now = b.players[b.turn]
  const spaceShown = b.auction ? b.auction.space : now && 'price' in SPACES[now.at]! ? now.at : null
  const at = b.order.filter((id) => !b.players[id]!.out)
  const card = b.card && (b.card.deck === 'chance' ? CHANCE : CHEST)[b.card.index]
  const deed = (i: number, x: number, y: number, w: number) => {
    const s = SPACES[i]!
    const own = b.deeds[i]
    const list = rents(i, top)
    const level = b.built[i] ?? 0
    // Which line of the deed counts right now: buildings on a street, or how many of a kind the owner has.
    const have = own ? GROUPS[groupOf(i)]!.filter((d) => b.deeds[d] === own).length : 0
    const doubled = s.kind === 'street' && !level && have === GROUPS[groupOf(i)]!.length
    const live = !own || b.mortgaged.includes(i) ? -1 : s.kind !== 'street' ? have - 1 : level === 5 ? list.length - 1 : level
    return (
      <g transform={\`translate(\${x} \${y})\`}>
        <rect x="7" y="9" width={w} height="318" rx="6" fill="#000" opacity=".4" /><rect width={w} height="318" rx="6" fill={CREAM} /><rect x="9" y="9" width={w - 18} height="62" fill={tintOf(i)} /><rect x="9" y="9" width={w - 18} height="300" fill="none" stroke={INK} strokeWidth="2.500" />
        <Line x={w / 2} y={51} w={w - 40} size={34} fill={inkFor(i)}>{b.mortgaged.includes(i) ? \`\${s.name}, mortgaged\` : s.name}</Line>
        {list.map(([l, v], k) => { const y0 = 106 + k * (list.length > 5 ? 32 : 36); const on = k === live; return <g key={l} fontSize="26" fontWeight={on ? 800 : 600} fill={INK}>{on && <rect x="16" y={y0 - 24} width={w * 0.58 - 14} height="31" rx="6" fill={BRASS} opacity=".55" />}<text x="26" y={y0}>{on && doubled ? 'Rent, doubled' : l}</text><text x={w * 0.58 - 8} y={y0} textAnchor="end">{on && doubled && s.kind === 'street' ? \`$\${s.rent[0] * 2}\` : v}</text></g> })}
        <path d={\`M\${w * 0.62} 84 V296\`} stroke={INK} strokeWidth="2" opacity=".35" />
        <g fontSize="26" fontWeight="700" fill={INK} textAnchor="middle">{([['Price', (s as { price: number }).price], ...(s.kind === 'street' ? [['House', s.house]] : []), ['Mortgage', mortgageOf(i)]] as [string, number][]).map(([l, v], k) => <g key={l} transform={\`translate(\${w * 0.81} \${106 + k * 66})\`}><text fontSize="24" fontWeight="600" opacity=".75">{l}</text><text y="30" fontSize="30">\${v}</text></g>)}</g>
      </g>
    )
  }
  const side = (id: string, cash: number, deeds: number[], passes: number, x: number, title: string) => (
    <g transform={\`translate(\${x} 262)\`}><rect width="390" height="306" rx="8" fill={CREAM} /><rect width="390" height="58" rx="8" fill={hex(id)} /><Line x={195} y={40} w={360} size={28} fill="#0a1418">{title}</Line>
      <Say x={14} y={64} w={362} h={236} size={deeds.length > 5 ? 24 : 27} colour={INK}><div>{[...(cash ? [\`$\${cash.toLocaleString('en-US')}\`] : []), ...(passes ? [passes > 1 ? '2 Get Out of Jail Free cards' : 'Get Out of Jail Free card'] : [])].map((t) => <div key={t}>{t}</div>)}{deeds.slice(0, deeds.length > 7 ? 6 : 7).map((d) => <div key={d}><span style={{ display: 'inline-block', width: 20, height: 20, background: tintOf(d), marginRight: 9, border: \`2px solid \${INK}\`, verticalAlign: '-2px' }} />{SPACES[d]!.name}</div>)}{deeds.length > 7 && <div>and {deeds.length - 6} more</div>}</div></Say></g>
  )
  const many = b.order.length > 4
  const cols = many ? 4 : b.order.length
  const pw = Math.min(320, 1012 / cols - 14)
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={b.note}>
      <rect width="1400" height="1000" rx="8" fill={DEEP} />
      <clipPath id="gb-mid"><rect x={D} y={D} width={1400 - 2 * D} height={1000 - 2 * D} /></clipPath>
      <clipPath id="gb-flat"><rect width={W} height={D} /></clipPath><clipPath id="gb-side"><rect width={D} height={H} /></clipPath>
      <g clipPath="url(#gb-mid)"><rect x={D} y={D} width={1400 - 2 * D} height={1000 - 2 * D} fill={NIGHT} /><g transform={\`translate(700 \${1000 - D})\`} opacity=".16"><Fan r={940} n={25} sw={5} /><Fan r={600} n={25} sw={5} /></g></g>
      {SPACES.map((s, i) => {
        const c = box(i)
        if (c.corner) return <g key={i} transform={\`translate(\${c.x} \${c.y})\`}><Corner i={i} /><rect width={D} height={D} fill="none" stroke={DEEP} strokeWidth="4" /></g>
        const own = b.deeds[i]
        const deedy = 'price' in s
        const street = s.kind === 'street'
        const flat = c.side % 2 === 0
        const pawned = b.mortgaged.includes(i)
        const band = street ? 26 : 0
        const tag = 30
        // Streets carry their colour on the side that faces the middle; the owner's strip is on the outside edge.
        const inner = c.side === 0 ? { x: 0, y: 0, w: W, h: band } : c.side === 2 ? { x: 0, y: D - band, w: W, h: band } : c.side === 1 ? { x: D - band, y: 0, w: band, h: H } : { x: 0, y: 0, w: band, h: H }
        const tx = c.side === 1 ? 0 : c.side === 3 ? band : 0
        const tw = flat ? W : D - band
        const ty = flat ? (c.side === 0 ? band : tag) : 0
        const th = flat ? D - band - tag : H - (deedy ? tag - 4 : 0)
        const strip = flat ? { x: 0, y: c.side === 0 ? D - tag : 0, w: W, h: tag } : { x: tx, y: H - tag + 4, w: tw, h: tag - 4 }
        const words = lines(s.name)
        const icon = !street && !deedy
        return (
          <g key={i} transform={\`translate(\${c.x} \${c.y})\`}>
            <rect width={c.w} height={c.h} fill={own ? mix(CREAM, hex(own), 0.24) : CREAM} />
            {street && <><rect x={inner.x} y={inner.y} width={inner.w} height={inner.h} fill={tintOf(i)} stroke={INK} strokeWidth="2" /><g transform={\`translate(\${inner.x + inner.w / 2} \${inner.y + inner.h / 2})\`}><Buildings n={b.built[i] ?? 0} down={!flat} /></g></>}
            {icon && !flat ? <><g transform="translate(27 41) scale(.95)"><Mark i={i} /></g>{words.map((t, k) => <Line key={k} x={88} y={H / 2 + 9 + (k - (words.length - 1) / 2) * 27} w={76} size={24}>{t}</Line>)}</> : (
              words.map((t, k) => <Line key={k} x={tx + tw / 2} y={(icon ? (c.side === 0 ? 8 : 8) : ty) + (icon ? 26 : th / 2 + (flat ? 8 : 9) + (k - (words.length - 1) / 2) * 25) + (icon ? k * 26 : 0)} w={tw - 8} size={24}>{t}</Line>)
            )}
            {icon && flat && <g transform={\`translate(\${W / 2} 96) scale(1.15)\`}><Mark i={i} /></g>}
            {deedy && (own ? <g><rect x={strip.x} y={strip.y} width={strip.w} height={strip.h} fill={pawned ? '#5b666b' : hex(own)} /><g transform={\`translate(\${strip.x + strip.w / 2} \${strip.y + strip.h / 2})\`}><Sign colour={who(own).colour} r={12} fill={pawned ? '#fff' : '#0a1418'} /></g></g>
              : <text x={strip.x + strip.w / 2} y={strip.y + strip.h / 2 + 8} textAnchor="middle" fontSize="24" fontWeight="600" fill={INK} opacity=".8">\${s.price}</text>)}
            {pawned && <path d={Array.from({ length: 15 }, (_, k) => \`M\${k * 18 - 10} 0 l-\${c.h} \${c.h}\`).join('')} stroke={INK} strokeWidth="3" opacity=".32" clipPath={\`url(#gb-\${flat ? 'flat' : 'side'})\`} />}
            <rect width={c.w} height={c.h} fill="none" stroke={DEEP} strokeWidth="3" />
            {i === spaceShown && <rect className="glow" x="3" y="3" width={c.w - 6} height={c.h - 6} fill="none" stroke="#a5322c" strokeWidth="6" />}
          </g>
        )
      })}

      <text x="700" y="238" textAnchor="middle" fontWeight="600" fontSize="50" fill={BRASS} style={{ fontFamily: 'var(--font-display)' }}>Grand Boulevard</text>
      {b.offer ? <>{side(b.offer.from, b.offer.giveCash, b.offer.giveDeeds, b.offer.givePasses, 290, \`\${who(b.offer.from).name} gives\`)}{side(b.offer.to, b.offer.wantCash, b.offer.wantDeeds, b.offer.wantPasses, 720, \`\${who(b.offer.to).name} gives\`)}</> : <>
        {b.dice && <g transform="translate(362 338)">{b.dice.values.map((v, k) => <g key={\`\${b.dice!.n}-\${k}\`} transform={\`translate(\${k * 124 - 62} 0)\`}><g className="tumble"><rect x="-50" y="-50" width="100" height="100" rx="12" fill={CREAM} stroke={BRASS} strokeWidth="6" /><Spots face={v} fill={INK} /></g></g>)}</g>}
        <Say x={206} y={404} w={312} h={170} size={30} colour={CREAM}>{b.note}</Say>
        {b.auction ? <>{deed(b.auction.space, 536, 256, 420)}<g transform="translate(1088 256)"><text y="30" textAnchor="middle" fontWeight="600" fontSize="25" fill={BRASS} style={{ fontFamily: 'var(--font-display)' }}>Auction</text><text y="112" textAnchor="middle" fontSize="64" fontWeight="800" fill={CREAM}>{b.auction.high ? \`$\${b.auction.high.bid}\` : 'No bid'}</text>{b.auction.high && <g key={b.auction.high.bid} className="pop"><g transform="translate(0 176)"><Counter p={who(b.auction.high.playerId)} r={36} fill={CREAM} /></g></g>}<text y="250" textAnchor="middle" fontSize="24" fill={CREAM}>Still in</text>{at.filter((id) => !b.auction!.passed.includes(id)).map((id, k, all) => <g key={id} transform={\`translate(\${(k - (all.length - 1) / 2) * Math.min(48, 210 / all.length)} 284)\`}><Counter p={who(id)} r={20} fill={CREAM} /></g>)}</g></>
          : card ? <g key={b.card!.n} className="land" transform="translate(556 262)"><rect x="8" y="10" width="600" height="306" rx="14" fill="#000" opacity=".4" /><rect width="600" height="306" rx="14" fill={b.card!.deck === 'chance' ? '#e2873a' : '#1e6b6a'} /><rect x="16" y="16" width="568" height="274" rx="6" fill={CREAM} /><g transform="translate(300 60) scale(1.5)"><g><Mark i={b.card!.deck === 'chance' ? 7 : 2} /></g></g><text x="300" y="124" textAnchor="middle" fontWeight="600" fontSize="29" fill={INK} style={{ fontFamily: 'var(--font-display)' }}>{b.card!.deck === 'chance' ? 'Chance' : 'Community Chest'}</text><Say x={36} y={134} w={528} h={150} size={29} colour={INK}>{card.text}</Say></g>
          : spaceShown !== null ? deed(spaceShown, 570, 256, 570) : <g transform="translate(860 540)" opacity=".8"><Fan r={270} n={17} /></g>}
      </>}
      <text x="700" y="620" textAnchor="middle" fontSize="24" fill={CREAM} opacity=".85">The Bank has {b.bank.houses} houses and {b.bank.hotels} hotels left{b.mortgaged.length > 0 && '. Striped property is mortgaged.'}</text>
      {b.order.map((id, i) => {
        const h = b.players[id]!
        return (
          <g key={id} transform={\`translate(\${700 + ((i % cols) - (cols - 1) / 2) * (pw + 14)} \${many ? 680 + Math.floor(i / cols) * 90 : 724})\`} opacity={h.out ? 0.5 : 1}>
            {b.turn === id && b.phase !== 'done' && <rect className="glow" x={-pw / 2 - 7} y="-46" width={pw + 14} height="92" rx="14" fill="none" stroke={hex(id)} strokeWidth="7" />}
            <rect x={-pw / 2} y="-39" width={pw} height="78" rx="8" fill={DEEP} stroke={hex(id)} strokeWidth="4" />
            <foreignObject x={-pw / 2 + 7} y="-32" width="64" height="64"><Avatar avatar={who(id).avatar} colour={who(id).colour} className="block h-full w-full" /></foreignObject>
            <foreignObject x={-pw / 2 + 78} y="-35" width={pw - 86} height="70"><div style={{ height: '100%', display: 'grid', alignContent: 'center', font: '700 24px/1.2 var(--font-body)', color: '#fff' }}><span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{who(id).name}</span><span style={{ fontSize: 30, lineHeight: 1.1, color: BRASS }}>{h.out ? 'Bankrupt' : \`$\${h.cash.toLocaleString('en-US')}\`}</span></div></foreignObject>
          </g>
        )
      })}
      {at.map((id) => { const h = b.players[id]!; const jailed = h.jail !== null; const mates = at.filter((o) => b.players[o]!.at === h.at && (b.players[o]!.jail !== null) === jailed); return <Glide key={id} {...spot(h.at, mates.indexOf(id), mates.length, h.at === JAIL && jailed)} ms={900}><g className={id === b.turn ? 'pop' : undefined}>{id === b.turn && b.phase !== 'done' && <circle r="31" fill="none" stroke="#fff" strokeWidth="5" className="glow" />}<Counter p={who(id)} r={24} fill={CREAM} /></g></Glide> })}
    </svg>
  )
}
`;export{e as default};