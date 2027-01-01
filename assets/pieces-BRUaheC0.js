var e=`import type { ReactNode } from 'react'
import { colourOf, type PlayerView } from '../../../shared/protocol'
import { Mark } from '../../kit/ui'
import type { Spot } from './engine'
import { BUILDINGS, CARDS, NAME, RESOURCES, value, type Gift, type Person, type Resource, type Sign } from './goods'

export const SOOT = '#24140D', ROCK = '#C99E6B', PALE = '#EBD0A2', OCHRE = '#D98A2B', RUST = '#A8431F', BONE = '#FBEFD6', CAVE = '#3A2116', DEEP = '#1C0F0A', MOSS = '#6F7F43'
export const TINT: Record<Resource, string> = { wood: '#8A5A33', clay: '#C4532E', stone: '#8F9196', gold: '#F0BC36' }
const GOODS: Record<Resource | 'food', ReactNode> = {
  wood: <><path d="M-19 -5 H11 V11 H-19Z" fill={TINT.wood} /><ellipse cx="11" cy="3" rx="6" ry="8" fill="#E0B27C" /><path d="M-13 1 H3 M-10 6 H5" strokeWidth="2" /><path d="M-15 -14 H9 V-4 H-15Z" fill="#A06E40" /><ellipse cx="9" cy="-9" rx="4.500" ry="5.500" fill="#E0B27C" /></>,
  clay: <><path d="M-19 11 V0 L-11 -7 H19 V4 L11 11Z" fill={TINT.clay} /><path d="M-19 0 H11 L19 -7 M11 0 V11" fill="none" strokeWidth="2.500" /></>,
  stone: <><path d="M-18 11 L-15 -5 L-3 -13 L12 -9 L19 4 L14 11Z" fill={TINT.stone} /><path d="M-3 -13 L1 0 L19 4 M1 0 L-6 11" fill="none" strokeWidth="2" /></>,
  gold: <><path d="M-15 8 L-12 -6 L1 -13 L14 -7 L16 6 L3 13Z" fill={TINT.gold} /><path d="M-6 -3 L1 -7 M5 3 L10 0" stroke="#FFF3BF" strokeWidth="3.500" /></>,
  food: <><path d="M-4 -12 Q14 -16 16 1 Q12 15 -4 10 Q-15 3 -4 -12Z" fill="#B7552F" /><path d="M-7 6 L-16 13" strokeWidth="8" stroke={SOOT} /><path d="M-7 6 L-16 13" strokeWidth="4" stroke={BONE} /><circle cx="-17" cy="11" r="3" fill={BONE} /><path d="M2 -6 Q9 -5 9 1" fill="none" stroke="#E9A27E" strokeWidth="3" /></>,
}
/** One piece of food, wood, clay, stone or gold. About 38 wide, centred on 0,0. */
export const Goods = ({ of, s = 1 }: { of: Resource | 'food'; s?: number }) => <g transform={\`scale(\${s})\`} stroke={SOOT} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">{GOODS[of]}</g>
/** Tools: an axe with its value on the blade. */
export const Axe = ({ n, used = false, s = 1 }: { n: number | string; used?: boolean; s?: number }) => <g transform={\`scale(\${s})\`} opacity={used ? 0.4 : 1}><path d="M-14 18 L6 -14" stroke={SOOT} strokeWidth="9" strokeLinecap="round" /><path d="M-14 18 L6 -14" stroke="#B07A45" strokeWidth="4.500" strokeLinecap="round" /><path d="M-9 -16 Q8 -26 20 -10 Q16 6 4 7 Q-6 -2 -9 -16Z" fill="#B9BCC1" stroke={SOOT} strokeWidth="3" strokeLinejoin="round" /><text x="6" y="0" textAnchor="middle" fontSize="19" fontWeight="800" fill={SOOT}>{n}</text></g>
/** A painted member of a tribe. */
export const Figure = ({ hex, s = 1 }: { hex: string; s?: number }) => <g transform={\`scale(\${s})\`}><g stroke={SOOT} strokeWidth="6.500" strokeLinecap="round" strokeLinejoin="round" fill="none"><path d="M0 -4 V6 L-7 17 M0 6 L7 17 M-10 4 L0 -3 L10 -8" /><circle cy="-12" r="5" /></g><g stroke={hex} strokeWidth="3.600" strokeLinecap="round" strokeLinejoin="round" fill="none"><path d="M0 -4 V6 L-7 17 M0 6 L7 17 M-10 4 L0 -3 L10 -8" /><circle cy="-12" r="4" fill={hex} /></g></g>
/** The signature: a hand blown onto the rock, in the player's colour. */
export const Hand = ({ fill, s = 1, r = 0 }: { fill: string; s?: number; r?: number }) => <path transform={\`rotate(\${r}) scale(\${s})\`} fill={fill} d="M-17 40 Q-20 22 -22 8 L-40 -8 Q-46 -16 -39 -20 Q-34 -22 -28 -16 L-18 -8 L-22 -38 Q-22 -46 -16 -46 Q-10 -46 -9 -38 L-6 -14 L-3 -46 Q-2 -54 4 -54 Q10 -53 9 -45 L8 -14 L15 -40 Q18 -47 24 -45 Q29 -43 28 -36 L20 -8 L28 -24 Q32 -31 37 -28 Q42 -25 39 -18 Q32 6 20 18 Q16 28 17 40Z" />
/** The places of the valley, painted in soot and ochre. */
const PLACE: Record<string, ReactNode> = {
  food: <><path d="M-52 26 L-46 -4 Q-54 -14 -50 -24 Q-40 -30 -28 -20 H22 Q38 -20 42 -4 L48 26 H40 L30 6 Q0 14 -24 6 L-34 26Z" fill={RUST} /><path d="M-44 -26 Q-60 -36 -54 -54 M-52 -42 L-64 -46 M-36 -26 Q-34 -44 -22 -52 M-32 -40 L-20 -38" fill="none" stroke={RUST} strokeWidth="5" /><path d="M42 -6 Q50 -10 52 -18" fill="none" stroke={RUST} strokeWidth="5" /></>,
  wood: <><path d="M-30 28 V-6 M6 28 V-20 M40 28 V0" stroke={SOOT} strokeWidth="9" /><path d="M-48 2 L-30 -44 L-12 2Z M-16 -8 L6 -60 L28 -8Z M24 6 L40 -34 L56 6Z" fill={MOSS} /><path d="M-40 -8 L-30 -20 L-20 -8 M-6 -20 L6 -36 L18 -20" fill="none" stroke={SOOT} strokeWidth="4" /></>,
  clay: <><path d="M-56 28 Q-44 -30 -8 -30 Q8 -52 30 -26 Q52 -16 56 28Z" fill={TINT.clay} /><path d="M-36 10 Q-22 -14 0 -8 M4 16 Q22 -8 42 8 M-10 -20 Q8 -30 22 -14" fill="none" stroke={SOOT} strokeWidth="4" /></>,
  stone: <><path d="M-56 28 L-48 -14 L-22 -34 L-4 -12 L10 -48 L38 -36 L56 28Z" fill={TINT.stone} /><path d="M-22 -34 L-16 28 M10 -48 L16 -10 L4 28 M16 -10 L50 6" fill="none" stroke={SOOT} strokeWidth="4" /></>,
  gold: <><path d="M-60 -34 Q-20 -46 -10 -16 T60 -6 V22 Q10 34 -8 12 T-60 4Z" fill="#4D7C8A" /><path d="M-46 -18 Q-28 -24 -18 -10 M10 2 Q24 14 48 6" fill="none" stroke={BONE} strokeWidth="4" />{[[-30, 14], [-4, -28], [24, -10], [40, 20], [4, 22]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="6.500" fill={TINT.gold} stroke={SOOT} strokeWidth="2.500" />)}</>,
  tool: <><path d="M-30 30 L14 -34" stroke={SOOT} strokeWidth="14" /><path d="M-30 30 L14 -34" stroke="#B07A45" strokeWidth="7" /><path d="M-12 -40 Q24 -62 48 -26 Q40 8 14 10 Q-6 -10 -12 -40Z" fill="#B9BCC1" stroke={SOOT} strokeWidth="5" /></>,
  hut: <><path d="M-46 30 L-6 -48 H6 L46 30Z" fill={OCHRE} stroke={SOOT} strokeWidth="5" /><path d="M-14 30 Q-14 -8 0 -12 Q14 -8 14 30Z" fill={SOOT} /><path d="M-12 -60 L6 -40 M12 -60 L-6 -40" stroke={SOOT} strokeWidth="5" /></>,
  field: <><path d="M-50 30 H50" stroke={RUST} strokeWidth="8" />{[-34, -12, 12, 34].map((x) => <g key={x} transform={\`translate(\${x} 0)\`}><path d="M0 28 V-24" stroke={SOOT} strokeWidth="4" /><path d="M0 -40 Q9 -30 0 -20 Q-9 -30 0 -40Z M0 -22 Q12 -20 10 -8 Q0 -10 0 -22Z M0 -22 Q-12 -20 -10 -8 Q0 -10 0 -22Z M0 -8 Q12 -6 10 6 Q0 4 0 -8Z M0 -8 Q-12 -6 -10 6 Q0 4 0 -8Z" fill={OCHRE} stroke={SOOT} strokeWidth="2" /></g>)}</>,
}
export const Place = ({ at }: { at: string }) => <g strokeLinejoin="round" strokeLinecap="round">{PLACE[at]}</g>
export const PLACE_NAME: Record<string, string> = { food: 'Hunt', wood: 'Forest', clay: 'Clay mound', stone: 'Quarry', gold: 'River', tool: 'Tool maker', hut: 'Hut', field: 'Field' }
const SIGN: Record<Sign, ReactNode> = {
  painting: <Hand fill={RUST} s={0.42} />, pottery: <><path d="M-13 -14 H13 L10 -8 Q22 4 10 18 H-10 Q-22 4 -10 -8Z" fill={TINT.clay} /><path d="M-15 0 L-8 5 L0 0 L8 5 L15 0" fill="none" strokeWidth="2.500" /></>,
  music: <><path d="M-20 12 L18 -14 L22 -7 L-15 18Z" fill={BONE} /><circle cx="-4" cy="5" r="2" fill={SOOT} /><circle cx="4" cy="0" r="2" fill={SOOT} /><circle cx="12" cy="-6" r="2" fill={SOOT} /></>, healing: <><path d="M0 20 V-6" strokeWidth="4" /><path d="M0 2 Q-22 2 -18 -16 Q0 -16 0 2Z M0 -4 Q20 -4 18 -20 Q2 -20 0 -4Z" fill={MOSS} /></>,
  weaving: <><path d="M-17 -15 H17 V15 H-17Z" fill={BONE} /><path d="M-17 -5 H17 M-17 5 H17 M-6 -15 V15 M6 -15 V15" strokeWidth="3" stroke={RUST} /></>, boats: <><path d="M-22 2 H22 Q16 16 0 16 Q-16 16 -22 2Z" fill="#8A5A33" /><path d="M-2 0 V-20 L16 -4 H-2" fill={BONE} /></>,
  stars: <>{Array.from({ length: 8 }, (_, i) => <path key={i} d="M0 -12 V-21" transform={\`rotate(\${i * 45})\`} strokeWidth="4" />)}<circle r="9" fill={OCHRE} /></>, writing: <><path d="M-17 17 L-12 -18 H17 L13 17Z" fill={BONE} /><path d="M-6 -9 V-1 M0 -9 V-1 M6 -9 V-1 M-8 -9 L8 -1 M-7 6 L7 6 M-7 11 L3 11" strokeWidth="2.500" /></>,
}
const PERSON: Record<Person, ReactNode> = {
  farmer: <g transform="translate(0 2) scale(.42)">{PLACE.field}</g>, toolmaker: <g transform="translate(-4 4) scale(.46)">{PLACE.tool}</g>, builder: <g transform="translate(0 5) scale(.44)">{PLACE.hut}</g>,
  shaman: <><Figure hex={RUST} s={0.95} /><path d="M-3 -17 Q-10 -20 -8 -27 M3 -17 Q10 -20 8 -27" fill="none" strokeWidth="2.500" /></>,
}
export const SIGN_NAME: Record<Sign, string> = { painting: 'Painting', pottery: 'Pottery', music: 'Music', healing: 'Healing', weaving: 'Weaving', boats: 'Boats', stars: 'Stars', writing: 'Writing' }
export const PERSON_NAME: Record<Person, string> = { farmer: 'Farmer', toolmaker: 'Tool maker', builder: 'Hut builder', shaman: 'Shaman' }
export function giftText(g: Gift): string {
  switch (g.kind) { case 'food': return \`\${g.n} food\`; case 'resource': return \`\${g.n} \${NAME[g.of]}\`; case 'roll': return \`roll 2 dice for \${NAME[g.of]}\`; case 'points': return \`\${g.n} points\`; case 'tool': return 'a tool'; case 'field': return 'a step on the Field'; case 'any': return 'any 2 resources'; case 'once': return \`a tool of \${g.n}, to use once\`; case 'card': return 'the next card, unseen'; case 'all': return 'a roll of gifts for everyone' }
}
export const endText = (c: number) => { const e = CARDS[c]!.end; return 'sign' in e ? \`\${SIGN_NAME[e.sign]} sign\` : \`\${e.n} \${PERSON_NAME[e.person]}\${e.n > 1 ? 's' : ''}\` }
export const cardText = (c: number) => \`\${giftText(CARDS[c]!.gift)}; at the end \${endText(c)}\`
const Die = ({ s = 1, children }: { s?: number; children?: ReactNode }) => <g transform={\`scale(\${s})\`}><rect x="-15" y="-15" width="30" height="30" rx="6" fill={BONE} />{children ?? [[-6, -6], [6, 6], [0, 0]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3" fill={SOOT} stroke="none" />)}</g>
function GiftArt({ g }: { g: Gift }) {
  const many = (n: number, of: Resource | 'food') => <><Goods of={of} s={1.15} /><text x="26" y="10" fontSize="25" fontWeight="800" fill={SOOT} stroke="none">{n}</text></>
  switch (g.kind) {
    case 'food': return <g transform="translate(-12 0)">{many(g.n, 'food')}</g>
    case 'resource': return <g transform="translate(-12 0)">{many(g.n, g.of)}</g>
    case 'roll': return <><g transform="translate(-26 0)"><Die s={0.85} /></g><g transform="translate(2 0)"><Die s={0.85} /></g><g transform="translate(34 0)"><Goods of={g.of} s={0.8} /></g></>
    case 'points': return <text y="11" textAnchor="middle" fontSize="32" fontWeight="800" fill={RUST} stroke="none">+3</text>
    case 'tool': return <Axe n="+1" s={1.15} />
    case 'field': return <><g transform="translate(-12 3) scale(.42)">{PLACE.field}</g><text x="27" y="10" fontSize="25" fontWeight="800" fill={SOOT} stroke="none" textAnchor="middle">+1</text></>
    case 'any': return <>{RESOURCES.map((r, i) => <g key={r} transform={\`translate(\${-34 + i * 17} \${i % 2 ? 6 : -6})\`}><Goods of={r} s={0.6} /></g>)}<text x="38" y="10" fontSize="25" fontWeight="800" fill={SOOT} stroke="none" textAnchor="middle">2</text></>
    case 'once': return <><Axe n={g.n} s={1.15} /><text x="36" y="13" fontSize="17" fontWeight="700" fill={SOOT} stroke="none" textAnchor="middle">once</text></>
    case 'card': return <><rect x="-13" y="-19" width="26" height="38" rx="4" fill={RUST} /><Hand fill={BONE} s={0.24} /></>
    case 'all': return <>{RESOURCES.map((r, i) => <g key={r} transform={\`translate(\${-39 + i * 26} 0)\`}><Die s={0.8}><Goods of={r} s={0.55} /></Die></g>)}</>
  }
}
/** A Civilization card, 128 x 196, centred on 0,0: the gift on top, what it is worth at the end below. */
export function Card({ c }: { c: number }) {
  const { gift, end } = CARDS[c]!, sign = 'sign' in end
  return (
    <g stroke={SOOT} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
      <rect x="-64" y="-98" width="128" height="196" rx="11" fill={BONE} /><path d="M-64 4 H64 V87 a11 11 0 0 1 -11 11 H-53 a11 11 0 0 1 -11 -11Z" fill={sign ? '#9DB08A' : '#E6B878'} />
      <g transform="translate(0 -48)"><GiftArt g={gift} /></g>
      {sign ? <><g transform="translate(0 38) scale(1.25)">{SIGN[end.sign]}</g><text y="88" textAnchor="middle" fontSize="19" fontWeight="700" fill={SOOT} stroke="none">{SIGN_NAME[end.sign]}</text></> : <><g transform={\`translate(\${end.n > 1 ? -18 : 0} 40) scale(1.2)\`}>{PERSON[end.person]}</g>{end.n > 1 && <g transform="translate(28 40) scale(1.2)">{PERSON[end.person]}</g>}<text y="88" textAnchor="middle" fontSize="19" fontWeight="700" fill={SOOT} stroke="none">{PERSON_NAME[end.person]}</text></>}
    </g>
  )
}
/** A Building tile, 128 x 128, centred on 0,0. */
export function Building({ b }: { b: number }) {
  const x = BUILDINGS[b]!, list = x.kind === 'fixed' ? x.pay.flatMap((n, i) => Array.from({ length: n }, () => RESOURCES[i]!)) : []
  return (
    <g stroke={SOOT} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
      <path d="M-64 -28 L0 -64 L64 -28 V54 a10 10 0 0 1 -10 10 H-54 a10 10 0 0 1 -10 -10Z" fill="#D9A968" /><path d="M-64 -28 L0 -64 L64 -28" fill="none" stroke={RUST} strokeWidth="8" />
      {x.kind === 'fixed' ? <>{list.map((r, i) => <g key={i} transform={\`translate(\${(i - 1) * 39} 2)\`}><Goods of={r} s={0.95} /></g>)}<text y="52" textAnchor="middle" fontSize="28" fontWeight="800" fill={SOOT} stroke="none">{value(x.pay)}</text></>
        : <text textAnchor="middle" fontWeight="800" fill={SOOT} stroke="none"><tspan x="0" y={x.kind === 'mix' ? 6 : 10} fontSize={x.kind === 'mix' ? 38 : 32}>{x.kind === 'mix' ? x.count : \`1 to \${x.most}\`}</tspan><tspan x="0" y="33" fontSize="19">{x.kind === 'mix' ? \`of \${x.types} kind\${x.types > 1 ? 's' : ''}\` : 'any kinds'}</tspan></text>}
    </g>
  )
}
export const buildingText = (b: number) => { const x = BUILDINGS[b]!; return x.kind === 'fixed' ? \`\${x.pay.flatMap((n, i) => (n ? [\`\${n} \${NAME[RESOURCES[i]!]}\`] : [])).join(', ')}: \${value(x.pay)} points\` : x.kind === 'mix' ? \`\${x.count} resources of exactly \${x.types} kind\${x.types > 1 ? 's' : ''}\` : \`1 to \${x.most} resources of any kind\` }
/** Who stands on a place: a row for every tribe. */
export const Crew = ({ list, who, w = 190 }: { list: { id: string; n: number }[]; who: (id: string) => PlayerView; w?: number }) => <>{list.map(({ id, n }, i) => { const p = who(id), { hex } = colourOf(p.colour), step = Math.min(24, (w - 44) / n); return <g key={id} transform={\`translate(0 \${i * 40})\`}><rect x={-w / 2} y="-19" width={w} height="37" rx="18" fill={DEEP} opacity=".78" /><g transform={\`translate(\${-w / 2 + 19} 0)\`}><circle r="14" fill={hex} stroke={SOOT} strokeWidth="2" /><Mark colour={p.colour} r={8} fill={SOOT} /></g>{Array.from({ length: n }, (_, k) => <g key={k} transform={\`translate(\${-w / 2 + 48 + k * step} 1)\`}><Figure hex={hex} s={0.86} /></g>)}</g> })}</>
export const isCard = (spot: Spot) => spot[0] === 'c' && spot !== 'clay'
/** The rough wall behind everything. */
export const Wall = ({ w, h }: { w: number; h: number }) => (
  <g>
    <path d={\`M12 26 Q\${w * 0.2} -8 \${w * 0.42} 12 T\${w * 0.8} 6 Q\${w - 6} 2 \${w - 8} 40 Q\${w + 8} \${h * 0.4} \${w - 8} \${h * 0.7} T\${w - 26} \${h - 8} Q\${w * 0.6} \${h + 8} \${w * 0.36} \${h - 8} T16 \${h - 22} Q-8 \${h * 0.6} 8 \${h * 0.4}Z\`} fill={ROCK} stroke={SOOT} strokeWidth="5" />
    <g fill={PALE} opacity=".55"><path d={\`M40 60 Q\${w * 0.3} 20 \${w * 0.6} 60 T\${w - 60} 80 Q\${w * 0.7} 170 \${w * 0.4} 130 T40 60Z\`} /><path d={\`M60 \${h * 0.55} Q\${w * 0.25} \${h * 0.45} \${w * 0.5} \${h * 0.58} T\${w - 50} \${h * 0.5} Q\${w * 0.8} \${h * 0.72} \${w * 0.5} \${h * 0.68} T60 \${h * 0.55}Z\`} /></g>
    <g fill="none" stroke={SOOT} strokeWidth="2.500" opacity=".28"><path d={\`M60 \${h * 0.44} Q\${w * 0.3} \${h * 0.4} \${w * 0.45} \${h * 0.47} T\${w - 40} \${h * 0.42} M\${w * 0.7} 20 Q\${w * 0.72} \${h * 0.3} \${w * 0.68} \${h * 0.5} M40 \${h * 0.8} Q\${w * 0.3} \${h * 0.76} \${w * 0.5} \${h * 0.86}\`} /></g>
  </g>
)
`;export{e as default};